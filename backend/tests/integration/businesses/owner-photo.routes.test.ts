import { mkdtemp, readFile, rm } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../../src/app.js';
import { JwtTokenService } from '../../../src/infrastructure/auth/jwt-token.service.js';
import { LocalStorageService } from '../../../src/infrastructure/storage/local-storage.service.js';
import { BusinessController } from '../../../src/modules/businesses/controllers/business.controller.js';
import { OwnerBusinessController } from '../../../src/modules/businesses/controllers/owner-business.controller.js';
import { OwnerPhotoController } from '../../../src/modules/businesses/controllers/owner-photo.controller.js';
import { BusinessService } from '../../../src/modules/businesses/services/business.service.js';
import { OwnerBusinessService } from '../../../src/modules/businesses/services/owner-business.service.js';
import { OwnerPhotoService } from '../../../src/modules/businesses/services/owner-photo.service.js';
import { OpeningHoursService } from '../../../src/modules/opening-hours/services/opening-hours.service.js';
import { MAX_PHOTO_SIZE_BYTES } from '../../../src/shared/contract/constants.js';
import type { StorageService } from '../../../src/shared/ports/storage.service.js';
import { SessionCookie } from '../../../src/shared/http/session-cookie.js';
import { createRequireAuth } from '../../../src/shared/middlewares/require-auth.js';
import { createRequireBusinessOwner } from '../../../src/shared/middlewares/require-business-owner.js';
import { InMemoryBusinessStore } from '../../support/in-memory-business.store.js';
import { InMemoryStorageService } from '../../support/in-memory-storage.service.js';
import { EXE, GIF, JPEG, PNG, WEBP } from '../../support/photo-fixtures.js';

// Levanta la API real con una base en memoria compartida entre el panel y la ficha pública, y con
// el almacenamiento que se le pase (en memoria, o el de disco para ver cómo se sirve el archivo).
const SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';

interface ErrorBody {
  error: { code: string; message: string };
}

async function startApi(options: { storage?: StorageService; uploadsDir?: string } = {}) {
  const store = new InMemoryBusinessStore();
  store.seed({ ownerId: 'user-1', slug: 'panaderia' });
  store.seed({ ownerId: 'user-2', slug: 'kiosco' });

  const memory = new InMemoryStorageService();
  const storage = options.storage ?? memory;
  const tokens = new JwtTokenService(SECRET, 60);
  const sessionCookie = new SessionCookie({ secure: false, sameSite: 'lax', maxAgeMs: 60_000 });
  const businessService = new BusinessService(store, new OpeningHoursService(), storage);
  const server: Server = createApp({
    businessController: new BusinessController(businessService),
    ownerBusinessController: new OwnerBusinessController(new OwnerBusinessService(store, storage)),
    ownerPhotoController: new OwnerPhotoController(new OwnerPhotoService(store, storage)),
    localUploads: options.uploadsDir ? { directory: options.uploadsDir } : undefined,
    requireAuth: createRequireAuth(sessionCookie, tokens),
    requireBusinessOwner: createRequireBusinessOwner(businessService),
  }).listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const owner = `session=${tokens.sign({ id: 'user-1', role: 'owner' })}`;
  const send = (method: string, path: string, init: { cookie?: string; body?: FormData } = {}) =>
    fetch(`${origin}/api${path}`, {
      method,
      headers: init.cookie ? { Cookie: init.cookie } : {},
      body: init.body,
    });

  return {
    store,
    storage: memory,
    origin,
    owner,
    send,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

// El archivo va en el campo `photo`, como cualquier navegador o curl. `type` es lo que declara el
// cliente, que no tiene por qué coincidir con lo que el archivo es de verdad.
function photoForm(file: Buffer, { type = 'image/jpeg', name = 'foto.jpg', field = 'photo' } = {}) {
  const form = new FormData();
  form.append(field, new Blob([new Uint8Array(file)], { type }), name);
  return form;
}

type Api = Awaited<ReturnType<typeof startApi>>;

let api: Api;

beforeEach(async () => {
  api = await startApi();
});

afterEach(() => api.close());

// `cookie: null` es sin sesión (un `undefined` tomaría la del dueño por defecto).
const upload = (file: Buffer, cookie: string | null = api.owner) =>
  api.send('PUT', '/businesses/panaderia/photo', {
    cookie: cookie ?? undefined,
    body: photoForm(file),
  });

describe('control de acceso', () => {
  it('responde 401 UNAUTHORIZED sin sesión', async () => {
    const response = await upload(JPEG, null);

    expect(response.status).toBe(401);
    expect(((await response.json()) as ErrorBody).error.code).toBe('UNAUTHORIZED');
    expect(api.storage.files.size).toBe(0);
  });

  it('responde 403 FORBIDDEN sobre el negocio de otro dueño, sin guardar nada', async () => {
    const response = await api.send('PUT', '/businesses/kiosco/photo', {
      cookie: api.owner,
      body: photoForm(JPEG),
    });

    expect(response.status).toBe(403);
    expect(((await response.json()) as ErrorBody).error.code).toBe('FORBIDDEN');
    expect(api.storage.files.size).toBe(0);
    expect(api.store.bySlug('kiosco')?.photoKey).toBeNull();
  });

  it('responde 404 BUSINESS_NOT_FOUND si el negocio no existe', async () => {
    const response = await api.send('PUT', '/businesses/no-existe/photo', {
      cookie: api.owner,
      body: photoForm(JPEG),
    });

    expect(response.status).toBe(404);
    expect(((await response.json()) as ErrorBody).error.code).toBe('BUSINESS_NOT_FOUND');
  });
});

describe('PUT /api/businesses/:slug/photo (US-19)', () => {
  it.each([
    ['JPG', JPEG, 'image/jpeg'],
    ['PNG', PNG, 'image/png'],
    ['WebP', WEBP, 'image/webp'],
  ])('guarda una foto %s y responde 200 con su URL', async (_name, file, type) => {
    const response = await api.send('PUT', '/businesses/panaderia/photo', {
      cookie: api.owner,
      body: photoForm(file, { type }),
    });

    expect(response.status).toBe(200);
    const { photoUrl } = (await response.json()) as { photoUrl: string };
    expect(photoUrl).toMatch(/^http:\/\/storage\.test\/businesses\/panaderia\/[0-9a-f-]{36}\./);
    expect(api.storage.files.get(api.store.bySlug('panaderia')?.photoKey ?? '')).toMatchObject({
      body: file,
      contentType: type,
    });
  });

  it('acepta un archivo de exactamente 5 MB', async () => {
    const file = Buffer.concat([PNG, Buffer.alloc(MAX_PHOTO_SIZE_BYTES - PNG.length)]);

    expect((await upload(file)).status).toBe(200);
  });

  it('la foto guardada sale como photoUrl en la ficha pública y en el panel', async () => {
    const { photoUrl } = (await (await upload(JPEG)).json()) as { photoUrl: string };

    const detail = (await (await api.send('GET', '/businesses/panaderia')).json()) as {
      photoUrl: string;
    };
    const mine = (await (
      await api.send('GET', '/me/businesses', { cookie: api.owner })
    ).json()) as {
      data: { photoUrl: string }[];
    };

    expect(detail.photoUrl).toBe(photoUrl);
    expect(mine.data[0]?.photoUrl).toBe(photoUrl);
  });

  it('un negocio sin foto sigue con photoUrl null', async () => {
    const detail = (await (await api.send('GET', '/businesses/kiosco')).json()) as {
      photoUrl: string | null;
    };

    expect(detail.photoUrl).toBeNull();
  });

  it('al subir otra foto reemplaza la anterior y la borra del almacenamiento', async () => {
    await upload(JPEG);
    const firstKey = api.store.bySlug('panaderia')?.photoKey ?? '';

    const second = (await (await upload(PNG)).json()) as { photoUrl: string };

    expect(second.photoUrl).not.toContain(firstKey);
    expect(api.storage.files.has(firstKey)).toBe(false);
    expect(api.storage.files.size).toBe(1);
  });

  describe('400', () => {
    it('sin archivo: PHOTO_REQUIRED', async () => {
      const response = await api.send('PUT', '/businesses/panaderia/photo', {
        cookie: api.owner,
        body: new FormData(),
      });

      expect(response.status).toBe(400);
      expect(((await response.json()) as ErrorBody).error.code).toBe('PHOTO_REQUIRED');
    });

    it('con el archivo en otro campo: PHOTO_REQUIRED', async () => {
      const response = await api.send('PUT', '/businesses/panaderia/photo', {
        cookie: api.owner,
        body: photoForm(JPEG, { field: 'imagen' }),
      });

      expect(response.status).toBe(400);
      expect(((await response.json()) as ErrorBody).error.code).toBe('PHOTO_REQUIRED');
    });

    it('si el cuerpo no es multipart (un JSON): PHOTO_REQUIRED', async () => {
      const response = await fetch(`${api.origin}/api/businesses/panaderia/photo`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: api.owner },
        body: JSON.stringify({ photo: 'hola' }),
      });

      expect(response.status).toBe(400);
      expect(((await response.json()) as ErrorBody).error.code).toBe('PHOTO_REQUIRED');
    });

    it('con un multipart mal armado: INVALID_MULTIPART', async () => {
      const response = await fetch(`${api.origin}/api/businesses/panaderia/photo`, {
        method: 'PUT',
        headers: { 'Content-Type': 'multipart/form-data', Cookie: api.owner },
        body: 'esto no tiene boundary',
      });

      expect(response.status).toBe(400);
      expect(((await response.json()) as ErrorBody).error.code).toBe('INVALID_MULTIPART');
    });
  });

  it('413 FILE_TOO_LARGE si pesa más de 5 MB, y no guarda nada', async () => {
    const file = Buffer.concat([JPEG, Buffer.alloc(MAX_PHOTO_SIZE_BYTES)]);

    const response = await upload(file);

    expect(response.status).toBe(413);
    expect(((await response.json()) as ErrorBody).error.code).toBe('FILE_TOO_LARGE');
    expect(api.storage.files.size).toBe(0);
    expect(api.store.bySlug('panaderia')?.photoKey).toBeNull();
  });

  describe('415 UNSUPPORTED_MEDIA_TYPE', () => {
    it('un GIF', async () => {
      const response = await api.send('PUT', '/businesses/panaderia/photo', {
        cookie: api.owner,
        body: photoForm(GIF, { type: 'image/gif', name: 'foto.gif' }),
      });

      expect(response.status).toBe(415);
      expect(((await response.json()) as ErrorBody).error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
    });

    it('un ejecutable que se hace pasar por JPG (nombre y Content-Type falsos)', async () => {
      const response = await upload(EXE);

      expect(response.status).toBe(415);
      expect(api.storage.files.size).toBe(0);
      expect(api.store.bySlug('panaderia')?.photoKey).toBeNull();
    });

    it('si falla, la foto que ya tenía queda como estaba', async () => {
      await upload(JPEG);
      const key = api.store.bySlug('panaderia')?.photoKey;

      await upload(EXE);

      expect(api.store.bySlug('panaderia')?.photoKey).toBe(key);
      expect(api.storage.files.size).toBe(1);
    });
  });
});

describe('con el almacenamiento local (desarrollo)', () => {
  let directory: string;
  let local: Api;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'aca-nomas-uploads-'));
    local = await startApi({
      uploadsDir: directory,
      storage: new LocalStorageService({ directory, publicUrl: 'http://placeholder/uploads' }),
    });
  });

  afterEach(async () => {
    await local.close();
    await rm(directory, { recursive: true, force: true });
  });

  it('la API sirve el archivo guardado en /uploads, y se puede mostrar desde la web y el panel', async () => {
    const response = await local.send('PUT', '/businesses/panaderia/photo', {
      cookie: local.owner,
      body: photoForm(PNG, { type: 'image/png', name: 'foto.png' }),
    });
    const { photoUrl } = (await response.json()) as { photoUrl: string };
    const key = local.store.bySlug('panaderia')?.photoKey ?? '';

    expect(await readFile(join(directory, key))).toEqual(PNG);

    const served = await fetch(`${local.origin}/uploads/${key}`);
    expect(photoUrl).toBe(`http://placeholder/uploads/${key}`);
    expect(served.status).toBe(200);
    expect(served.headers.get('content-type')).toBe('image/png');
    expect(Buffer.from(await served.arrayBuffer())).toEqual(PNG);
    // helmet manda same-origin y el navegador bloquearía la imagen en otro puerto.
    expect(served.headers.get('cross-origin-resource-policy')).toBe('cross-origin');
  });

  it('no lista la carpeta', async () => {
    expect((await fetch(`${local.origin}/uploads/`)).status).toBe(404);
  });
});
