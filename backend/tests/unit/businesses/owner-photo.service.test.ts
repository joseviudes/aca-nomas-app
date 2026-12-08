import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OwnerPhotoService } from '../../../src/modules/businesses/services/owner-photo.service.js';
import { MAX_PHOTO_SIZE_BYTES } from '../../../src/shared/contract/constants.js';
import {
  BadRequestError,
  PayloadTooLargeError,
  UnsupportedMediaTypeError,
} from '../../../src/shared/errors/http-errors.js';
import { InMemoryBusinessStore } from '../../support/in-memory-business.store.js';
import { InMemoryStorageService } from '../../support/in-memory-storage.service.js';
import { EXE, GIF, JPEG, PNG, WEBP } from '../../support/photo-fixtures.js';

describe('OwnerPhotoService.upload', () => {
  let store: InMemoryBusinessStore;
  let storage: InMemoryStorageService;
  let service: OwnerPhotoService;

  beforeEach(() => {
    store = new InMemoryBusinessStore();
    store.seed({ ownerId: 'user-1', slug: 'panaderia' });
    storage = new InMemoryStorageService();
    service = new OwnerPhotoService(store, storage);
  });

  it.each([
    ['JPG', JPEG, 'image/jpeg', '.jpg'],
    ['PNG', PNG, 'image/png', '.png'],
    ['WebP', WEBP, 'image/webp', '.webp'],
  ])('guarda una foto %s, anota su clave y devuelve su URL', async (_n, file, type, extension) => {
    const { photoUrl } = await service.upload('panaderia', file);

    const key = store.bySlug('panaderia')?.photoKey;
    expect(key).toMatch(new RegExp(`^businesses/panaderia/[0-9a-f-]{36}\\${extension}$`));
    expect(photoUrl).toBe(`http://storage.test/${key}`);
    expect(storage.files.get(key ?? '')).toEqual({ key, body: file, contentType: type });
  });

  it('acepta un archivo de exactamente 5 MB', async () => {
    const file = Buffer.concat([JPEG, Buffer.alloc(MAX_PHOTO_SIZE_BYTES - JPEG.length)]);

    await expect(service.upload('panaderia', file)).resolves.toHaveProperty('photoUrl');
  });

  it('rechaza lo que pesa más de 5 MB con 413', async () => {
    const file = Buffer.concat([JPEG, Buffer.alloc(MAX_PHOTO_SIZE_BYTES)]);

    await expect(service.upload('panaderia', file)).rejects.toBeInstanceOf(PayloadTooLargeError);
    expect(storage.files.size).toBe(0);
    expect(store.bySlug('panaderia')?.photoKey).toBeNull();
  });

  it.each([
    ['un ejecutable renombrado', EXE],
    ['un GIF', GIF],
  ])('rechaza %s con 415, sin tocar el almacenamiento ni la base', async (_name, file) => {
    await expect(service.upload('panaderia', file)).rejects.toBeInstanceOf(
      UnsupportedMediaTypeError,
    );
    expect(storage.files.size).toBe(0);
    expect(store.bySlug('panaderia')?.photoKey).toBeNull();
  });

  it.each([undefined, Buffer.alloc(0)])(
    'sin archivo (%j) responde 400 PHOTO_REQUIRED',
    async (file) => {
      await expect(service.upload('panaderia', file)).rejects.toMatchObject({
        statusCode: 400,
        code: 'PHOTO_REQUIRED',
      });
      await expect(service.upload('panaderia', file)).rejects.toBeInstanceOf(BadRequestError);
    },
  );

  it('al reemplazar la foto, borra la anterior y la URL cambia', async () => {
    const first = await service.upload('panaderia', JPEG);
    const firstKey = store.bySlug('panaderia')?.photoKey ?? '';

    const second = await service.upload('panaderia', PNG);

    expect(second.photoUrl).not.toBe(first.photoUrl);
    expect(storage.files.has(firstKey)).toBe(false);
    expect([...storage.files.keys()]).toEqual([store.bySlug('panaderia')?.photoKey]);
  });

  it('no mezcla las fotos de dos negocios', async () => {
    store.seed({ ownerId: 'user-2', slug: 'kiosco' });

    await service.upload('panaderia', JPEG);
    await service.upload('kiosco', PNG);

    expect(storage.files.size).toBe(2);
    expect(store.bySlug('panaderia')?.photoKey).toContain('businesses/panaderia/');
    expect(store.bySlug('kiosco')?.photoKey).toContain('businesses/kiosco/');
  });

  it('si no se puede borrar la foto vieja, igual guarda la nueva', async () => {
    await service.upload('panaderia', JPEG);
    storage.failOnDelete = true;
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const { photoUrl } = await service.upload('panaderia', PNG);

    expect(photoUrl).toBe(`http://storage.test/${store.bySlug('panaderia')?.photoKey}`);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it('si la base falla, no deja el archivo huérfano y propaga el error', async () => {
    const failure = new Error('la base no responde');
    vi.spyOn(store, 'setPhotoKey').mockRejectedValueOnce(failure);

    await expect(service.upload('panaderia', JPEG)).rejects.toBe(failure);
    expect(storage.files.size).toBe(0);
  });

  it('si falla el almacenamiento, no toca la foto actual', async () => {
    await service.upload('panaderia', JPEG);
    const currentKey = store.bySlug('panaderia')?.photoKey;
    const failure = new Error('sin espacio');
    vi.spyOn(storage, 'upload').mockRejectedValueOnce(failure);

    await expect(service.upload('panaderia', PNG)).rejects.toBe(failure);
    expect(store.bySlug('panaderia')?.photoKey).toBe(currentKey);
    expect(storage.files.has(currentKey ?? '')).toBe(true);
  });

  it('resets a rejected business back to pending and clears rejectionReason on upload', async () => {
    store.seed({
      ownerId: 'user-2',
      slug: 'rotiseria',
      approvalStatus: 'rejected',
      rejectionReason: 'La foto se ve borrosa',
    });

    await service.upload('rotiseria', JPEG);

    expect(store.bySlug('rotiseria')?.approvalStatus).toBe('pending');
    expect(store.bySlug('rotiseria')?.rejectionReason).toBeNull();
  });

  it('keeps an approved business as approved when uploading a new photo', async () => {
    await service.upload('panaderia', JPEG);

    expect(store.bySlug('panaderia')?.approvalStatus).toBe('approved');
  });
});
