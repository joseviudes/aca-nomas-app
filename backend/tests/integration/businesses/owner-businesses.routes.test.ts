import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../../src/app.js';
import { JwtTokenService } from '../../../src/infrastructure/auth/jwt-token.service.js';
import { AdminBusinessController } from '../../../src/modules/businesses/controllers/admin-business.controller.js';
import { BusinessController } from '../../../src/modules/businesses/controllers/business.controller.js';
import { OwnerBusinessController } from '../../../src/modules/businesses/controllers/owner-business.controller.js';
import { AdminBusinessService } from '../../../src/modules/businesses/services/admin-business.service.js';
import { BusinessService } from '../../../src/modules/businesses/services/business.service.js';
import { OwnerBusinessService } from '../../../src/modules/businesses/services/owner-business.service.js';
import { OpeningHoursService } from '../../../src/modules/opening-hours/services/opening-hours.service.js';
import { SessionCookie } from '../../../src/shared/http/session-cookie.js';
import { createRequireAuth } from '../../../src/shared/middlewares/require-auth.js';
import { createRequireBusinessOwner } from '../../../src/shared/middlewares/require-business-owner.js';
import { InMemoryBusinessStore } from '../../support/in-memory-business.store.js';
import { InMemoryEmailService } from '../../support/in-memory-email.service.js';
import { InMemoryStorageService } from '../../support/in-memory-storage.service.js';

const storage = new InMemoryStorageService();

// Levanta la API real (rutas, validación, sesión, control de acceso y errores) con una base en
// memoria compartida entre el panel y la ficha pública, así las pruebas no necesitan PostgreSQL.
const SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';

interface ErrorBody {
  error: { code: string; message: string; details: { path: string; message: string }[] };
}

async function startApi() {
  const store = new InMemoryBusinessStore();
  const tokens = new JwtTokenService(SECRET, 60);
  const sessionCookie = new SessionCookie({ secure: false, sameSite: 'lax', maxAgeMs: 60_000 });
  const businessService = new BusinessService(store, new OpeningHoursService(), storage);
  const adminBusinessService = new AdminBusinessService(
    store,
    storage,
    new InMemoryEmailService(),
    { panelUrl: 'http://localhost:3002' },
  );
  const server: Server = createApp({
    adminBusinessController: new AdminBusinessController(adminBusinessService),
    businessController: new BusinessController(businessService),
    ownerBusinessController: new OwnerBusinessController(new OwnerBusinessService(store, storage)),
    requireAuth: createRequireAuth(sessionCookie, tokens),
    requireBusinessOwner: createRequireBusinessOwner(businessService),
  }).listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;

  const asUser = (id: string, role: 'owner' | 'admin' | 'customer' = 'owner') =>
    `session=${tokens.sign({ id, role })}`;
  const send = (method: string, path: string, options: { cookie?: string; body?: unknown } = {}) =>
    fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(options.cookie ? { Cookie: options.cookie } : {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });

  return {
    store,
    baseUrl,
    asUser,
    send,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

type Api = Awaited<ReturnType<typeof startApi>>;

const bakery = { name: 'Panadería La Espiga', categorySlug: 'panaderia' };

describe('POST /api/businesses', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi();
  });

  afterEach(() => api.close());

  it('responde 401 UNAUTHORIZED sin sesión y no guarda nada', async () => {
    const response = await api.send('POST', '/businesses', { body: bakery });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('UNAUTHORIZED');
    expect(api.store.businesses).toHaveLength(0);
  });

  it('crea la ficha (201), con el slug del nombre y el dueño de la sesión', async () => {
    const response = await api.send('POST', '/businesses', {
      cookie: api.asUser('user-1'),
      body: {
        ...bakery,
        description: 'Pan casero y facturas.',
        channels: { whatsapp: { value: '+54 379 412-3456', isPublic: true } },
        paymentMethods: ['cash', 'transfer'],
        offersDelivery: true,
      },
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      description: 'Pan casero y facturas.',
      category: { slug: 'panaderia', name: 'Panadería' },
      locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
      photoUrl: null,
      channels: { whatsapp: { value: '+543794123456', isPublic: true }, instagram: null },
      paymentMethods: ['cash', 'transfer'],
      offersDelivery: true,
      isPaused: false,
      approvalStatus: 'pending',
      rejectionReason: null,
      // La ubicación se marca después, al editar (US-18).
      lat: null,
      lng: null,
      ratingAverage: null,
      ratingCount: 0,
    });
    expect(api.store.bySlug('panaderia-la-espiga')?.ownerId).toBe('user-1');
  });

  it('nace pendiente (oculta al público) y se ve en la ficha pública recién al aprobarse', async () => {
    await api.send('POST', '/businesses', {
      cookie: api.asUser('user-1'),
      body: { ...bakery, paymentMethods: ['card'], offersDelivery: true },
    });

    const beforeApproval = await api.send('GET', '/businesses/panaderia-la-espiga');
    expect(beforeApproval.status).toBe(404);

    await api.store.approve('panaderia-la-espiga');

    const response = await api.send('GET', '/businesses/panaderia-la-espiga');
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      name: 'Panadería La Espiga',
      category: { slug: 'panaderia', name: 'Panadería' },
      paymentMethods: ['card'],
      offersDelivery: true,
      channels: [],
    });
  });

  it('responde 400 VALIDATION_ERROR si falta el nombre', async () => {
    const response = await api.send('POST', '/businesses', {
      cookie: api.asUser('user-1'),
      body: { categorySlug: 'panaderia' },
    });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details.map((detail) => detail.path)).toEqual(['body.name']);
  });

  it('responde 400 si la descripción pasa los 80 caracteres', async () => {
    const response = await api.send('POST', '/businesses', {
      cookie: api.asUser('user-1'),
      body: { ...bakery, description: 'a'.repeat(81) },
    });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(body.error.details.map((detail) => detail.path)).toEqual(['body.description']);
    expect(api.store.businesses).toHaveLength(0);
  });

  it.each([
    ['un WhatsApp sin código de país', { whatsapp: { value: '3794123456', isPublic: true } }],
    ['un Instagram con espacios', { instagram: { value: 'la espiga', isPublic: true } }],
    ['un canal sin el interruptor', { whatsapp: { value: '+5493794123456' } }],
  ])('responde 400 con %s', async (_name, channels) => {
    const response = await api.send('POST', '/businesses', {
      cookie: api.asUser('user-1'),
      body: { ...bakery, channels },
    });

    expect(response.status).toBe(400);
    expect(((await response.json()) as ErrorBody).error.code).toBe('VALIDATION_ERROR');
  });

  it('responde 400 con un medio de pago que no existe', async () => {
    const response = await api.send('POST', '/businesses', {
      cookie: api.asUser('user-1'),
      body: { ...bakery, paymentMethods: ['bitcoin'] },
    });

    expect(response.status).toBe(400);
  });

  it('responde 400 con un rubro que no existe', async () => {
    const response = await api.send('POST', '/businesses', {
      cookie: api.asUser('user-1'),
      body: { ...bakery, categorySlug: 'astrologia' },
    });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(body.error.details).toEqual([
      { path: 'body.categorySlug', message: 'No existe ese rubro' },
    ]);
  });

  it('responde 409 BUSINESS_ALREADY_EXISTS si el dueño ya tiene un negocio', async () => {
    const cookie = api.asUser('user-1');
    await api.send('POST', '/businesses', { cookie, body: bakery });

    const response = await api.send('POST', '/businesses', {
      cookie,
      body: { name: 'Kiosco', categorySlug: 'kiosco' },
    });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(409);
    expect(body.error.code).toBe('BUSINESS_ALREADY_EXISTS');
    expect(api.store.businesses).toHaveLength(1);
  });

  it('dos dueños con el mismo nombre reciben slugs distintos', async () => {
    await api.send('POST', '/businesses', { cookie: api.asUser('user-1'), body: bakery });

    const response = await api.send('POST', '/businesses', {
      cookie: api.asUser('user-2'),
      body: bakery,
    });

    expect(((await response.json()) as { slug: string }).slug).toBe('panaderia-la-espiga-2');
  });

  it('responde 400 INVALID_JSON con un cuerpo que no es JSON', async () => {
    const response = await fetch(`${api.baseUrl}/businesses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: api.asUser('user-1') },
      body: '{"name": ',
    });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('INVALID_JSON');
  });

  it('responde 403 FORBIDDEN si la sesión pertenece a un customer', async () => {
    const response = await api.send('POST', '/businesses', {
      cookie: api.asUser('customer-1', 'customer'),
      body: bakery,
    });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(403);
    expect(body.error.code).toBe('FORBIDDEN');
    expect(api.store.businesses).toHaveLength(0);
  });

  it('creates a business with optional lat and lng coordinates and returns them in 201', async () => {
    const response = await api.send('POST', '/businesses', {
      cookie: api.asUser('user-1'),
      body: { ...bakery, lat: -28.7506, lng: -58.6537 },
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      slug: 'panaderia-la-espiga',
      lat: -28.7506,
      lng: -58.6537,
    });
    expect(api.store.bySlug('panaderia-la-espiga')).toMatchObject({
      latitude: -28.7506,
      longitude: -58.6537,
    });
  });

  it('rejects 400 VALIDATION_ERROR when only lat is provided without lng on create', async () => {
    const response = await api.send('POST', '/businesses', {
      cookie: api.asUser('user-1'),
      body: { ...bakery, lat: -28.7506 },
    });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details.map((detail) => detail.path)).toContain('body.lng');
    expect(api.store.businesses).toHaveLength(0);
  });
});

describe('PATCH /api/businesses/:slug', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi();
    api.store.seed({
      ownerId: 'user-1',
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      channels: [
        { type: 'whatsapp', value: '+5493794123456', isPublic: true },
        { type: 'instagram', value: 'laespiga', isPublic: true },
      ],
    });
    api.store.seed({ ownerId: 'user-2', slug: 'kiosco-la-esquina', name: 'Kiosco La Esquina' });
  });

  afterEach(() => api.close());

  const patch = (slug: string, body: unknown, cookie?: string) =>
    api.send('PATCH', `/businesses/${slug}`, { body, ...(cookie ? { cookie } : {}) });

  it('responde 401 UNAUTHORIZED sin sesión', async () => {
    const response = await patch('panaderia-la-espiga', { name: 'Nuevo' });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('UNAUTHORIZED');
    expect(api.store.bySlug('panaderia-la-espiga')?.name).toBe('Panadería La Espiga');
  });

  it('responde 403 FORBIDDEN sobre el negocio de otro dueño y no lo modifica', async () => {
    const response = await patch('kiosco-la-esquina', { name: 'Robado' }, api.asUser('user-1'));
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(403);
    expect(body.error.code).toBe('FORBIDDEN');
    expect(api.store.bySlug('kiosco-la-esquina')?.name).toBe('Kiosco La Esquina');
  });

  it('responde 403 antes que 400: un cuerpo inválido sobre un negocio ajeno no revela validaciones', async () => {
    const response = await patch('kiosco-la-esquina', {}, api.asUser('user-1'));

    expect(response.status).toBe(403);
  });

  it('responde 404 BUSINESS_NOT_FOUND si el negocio no existe', async () => {
    const response = await patch('no-existe', { name: 'Nuevo' }, api.asUser('user-1'));
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(404);
    expect(body.error.code).toBe('BUSINESS_NOT_FOUND');
  });

  it('edita la ficha (200) y el cambio se ve en la ficha pública', async () => {
    const response = await patch(
      'panaderia-la-espiga',
      {
        description: 'Ahora también tortas.',
        paymentMethods: ['mercado_pago'],
        offersDelivery: true,
      },
      api.asUser('user-1'),
    );
    const publicResponse = await api.send('GET', '/businesses/panaderia-la-espiga');

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      slug: 'panaderia-la-espiga',
      description: 'Ahora también tortas.',
      paymentMethods: ['mercado_pago'],
      offersDelivery: true,
    });
    expect(await publicResponse.json()).toMatchObject({
      description: 'Ahora también tortas.',
      paymentMethods: ['mercado_pago'],
      offersDelivery: true,
    });
  });

  it('el slug no cambia aunque se edite el nombre: la ficha sigue en la misma dirección', async () => {
    const response = await patch(
      'panaderia-la-espiga',
      { name: 'La Espiga de Oro' },
      api.asUser('user-1'),
    );
    const oldUrl = await api.send('GET', '/businesses/panaderia-la-espiga');
    const newUrl = await api.send('GET', '/businesses/la-espiga-de-oro');

    expect(((await response.json()) as { slug: string }).slug).toBe('panaderia-la-espiga');
    expect(((await oldUrl.json()) as { name: string }).name).toBe('La Espiga de Oro');
    expect(newUrl.status).toBe(404);
  });

  describe('visibilidad de los canales (US-16)', () => {
    it('un canal oculto no aparece en la API pública, aunque el dueño lo siga viendo', async () => {
      const cookie = api.asUser('user-1');

      const edited = await patch(
        'panaderia-la-espiga',
        { channels: { whatsapp: { value: '+5493794123456', isPublic: false } } },
        cookie,
      );
      const publicResponse = await api.send('GET', '/businesses/panaderia-la-espiga');
      const publicText = await publicResponse.text();
      const mine = await api.send('GET', '/me/businesses', { cookie });

      expect(edited.status).toBe(200);
      expect(JSON.parse(publicText)).toMatchObject({
        channels: [{ type: 'instagram', value: 'laespiga' }],
      });
      // Ni el valor ni el tipo del canal oculto salen en ninguna parte de la respuesta pública.
      expect(publicText).not.toContain('5493794123456');
      expect(publicText).not.toContain('whatsapp');
      expect(publicText).not.toContain('isPublic');
      expect(await mine.json()).toMatchObject({
        data: [{ channels: { whatsapp: { value: '+5493794123456', isPublic: false } } }],
      });
    });

    it('volver a mostrar un canal lo devuelve a la API pública', async () => {
      const cookie = api.asUser('user-1');
      await patch(
        'panaderia-la-espiga',
        { channels: { instagram: { value: 'laespiga', isPublic: false } } },
        cookie,
      );

      await patch(
        'panaderia-la-espiga',
        { channels: { instagram: { value: 'laespiga', isPublic: true } } },
        cookie,
      );
      const publicResponse = await api.send('GET', '/businesses/panaderia-la-espiga');

      expect(await publicResponse.json()).toMatchObject({
        channels: [
          { type: 'whatsapp', value: '+5493794123456' },
          { type: 'instagram', value: 'laespiga' },
        ],
      });
    });

    // US-10 (D-67): el enlace de cada botón sale del servidor, y "Cómo llegar" de las coordenadas.
    it('la ficha pública trae el enlace de cada canal visible y el de "Cómo llegar"', async () => {
      const business = api.store.bySlug('panaderia-la-espiga');
      if (!business) throw new Error('Falta el negocio de la prueba');
      business.latitude = -28.7506;
      business.longitude = -58.6537;

      const response = await api.send('GET', '/businesses/panaderia-la-espiga');
      const body = (await response.json()) as {
        channels: { type: string; url: string }[];
        directionsUrl: string | null;
      };

      expect(body.channels.map((channel) => channel.url)).toEqual([
        expect.stringMatching(/^https:\/\/wa\.me\/5493794123456\?text=/) as unknown,
        'https://www.instagram.com/laespiga',
      ]);
      expect(body.directionsUrl).toBe(
        'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
      );
    });

    it('sin ubicación cargada, "Cómo llegar" viene en null', async () => {
      const response = await api.send('GET', '/businesses/panaderia-la-espiga');

      expect(await response.json()).toMatchObject({ directionsUrl: null });
    });

    it('con null borra un canal: ni el dueño ni los vecinos lo ven', async () => {
      const cookie = api.asUser('user-1');

      const edited = await patch('panaderia-la-espiga', { channels: { whatsapp: null } }, cookie);
      const publicResponse = await api.send('GET', '/businesses/panaderia-la-espiga');

      expect(((await edited.json()) as { channels: unknown }).channels).toEqual({
        whatsapp: null,
        instagram: { value: 'laespiga', isPublic: true },
      });
      expect(await publicResponse.json()).toMatchObject({
        channels: [{ type: 'instagram', value: 'laespiga' }],
      });
    });

    it('responde 400 y no guarda nada si un canal no cumple el formato', async () => {
      const response = await patch(
        'panaderia-la-espiga',
        { name: 'Cambio', channels: { whatsapp: { value: '12345', isPublic: true } } },
        api.asUser('user-1'),
      );
      const body = (await response.json()) as ErrorBody;

      expect(response.status).toBe(400);
      expect(body.error.details.map((detail) => detail.path)).toEqual([
        'body.channels.whatsapp.value',
      ]);
      expect(api.store.bySlug('panaderia-la-espiga')?.name).toBe('Panadería La Espiga');
    });
  });

  // US-18 (D-69): el dueño marca el pin y el mapa público lo muestra.
  describe('ubicación (US-18)', () => {
    const location = { lat: -28.7506, lng: -58.6537 };

    it('guarda la ubicación (200) y el dueño la ve en su ficha', async () => {
      const cookie = api.asUser('user-1');

      const response = await patch('panaderia-la-espiga', location, cookie);

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject(location);
      const own = await api.send('GET', '/me/businesses', { cookie });
      expect(await own.json()).toMatchObject({ data: [location] });
    });

    it('lo guardado se ve en el listado público (US-07) y en "Cómo llegar"', async () => {
      await patch('panaderia-la-espiga', location, api.asUser('user-1'));

      const list = await api.send('GET', '/businesses');
      const detail = await api.send('GET', '/businesses/panaderia-la-espiga');

      const { data } = (await list.json()) as { data: { slug: string }[] };
      expect(data.find(({ slug }) => slug === 'panaderia-la-espiga')).toMatchObject(location);
      expect(data.find(({ slug }) => slug === 'kiosco-la-esquina')).toMatchObject({
        lat: null,
        lng: null,
      });
      expect(await detail.json()).toMatchObject({
        directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
      });
    });

    it('con las dos en null borra la ubicación: el listado y "Cómo llegar" vuelven a null', async () => {
      const cookie = api.asUser('user-1');
      await patch('panaderia-la-espiga', location, cookie);

      const response = await patch('panaderia-la-espiga', { lat: null, lng: null }, cookie);

      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({ lat: null, lng: null });
      const detail = await api.send('GET', '/businesses/panaderia-la-espiga');
      expect(await detail.json()).toMatchObject({ directionsUrl: null });
    });

    it('editar otro dato no toca la ubicación', async () => {
      const cookie = api.asUser('user-1');
      await patch('panaderia-la-espiga', location, cookie);

      const response = await patch('panaderia-la-espiga', { offersDelivery: true }, cookie);

      expect(await response.json()).toMatchObject(location);
    });

    it.each([
      [{ lat: 91, lng: 0 }, 'body.lat'],
      [{ lat: 0, lng: -181 }, 'body.lng'],
      [{ lat: '-28.75', lng: '-58.65' }, 'body.lat'],
      [{ lat: -28.75 }, 'body.lng'],
      [{ lng: -58.65 }, 'body.lat'],
      [{ lat: null, lng: -58.65 }, 'body.lat'],
    ])('responde 400 con %o y no guarda nada', async (body, path) => {
      const response = await patch('panaderia-la-espiga', body, api.asUser('user-1'));
      const error = (await response.json()) as ErrorBody;

      expect(response.status).toBe(400);
      expect(error.error.code).toBe('VALIDATION_ERROR');
      expect(error.error.details.map((detail) => detail.path)).toContain(path);
      expect(api.store.bySlug('panaderia-la-espiga')).toMatchObject({
        latitude: null,
        longitude: null,
      });
    });

    it('responde 403 sobre el negocio de otro dueño y no cambia su ubicación', async () => {
      const response = await patch('kiosco-la-esquina', location, api.asUser('user-1'));

      expect(response.status).toBe(403);
      expect(api.store.bySlug('kiosco-la-esquina')).toMatchObject({
        latitude: null,
        longitude: null,
      });
    });
  });

  it('responde 400 con un cuerpo sin ningún dato para editar', async () => {
    const response = await patch('panaderia-la-espiga', {}, api.asUser('user-1'));
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });

  it('responde 400 si la descripción pasa los 80 caracteres', async () => {
    const response = await patch(
      'panaderia-la-espiga',
      { description: 'a'.repeat(81) },
      api.asUser('user-1'),
    );

    expect(response.status).toBe(400);
  });
});

describe('GET /api/me/businesses', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi();
  });

  afterEach(() => api.close());

  it('responde 401 UNAUTHORIZED sin sesión', async () => {
    const response = await api.send('GET', '/me/businesses');
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('UNAUTHORIZED');
  });

  it('devuelve una lista vacía a un dueño sin negocio', async () => {
    const response = await api.send('GET', '/me/businesses', { cookie: api.asUser('user-1') });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [], page: 1, limit: 20, total: 0 });
  });

  it('devuelve solo el negocio del dueño de la sesión, con todos sus datos', async () => {
    api.store.seed({
      ownerId: 'user-1',
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      description: 'Pan casero.',
      channels: [{ type: 'instagram', value: 'laespiga', isPublic: false }],
      paymentMethods: ['cash'],
      offersDelivery: true,
    });
    api.store.seed({ ownerId: 'user-2', slug: 'kiosco-la-esquina' });

    const response = await api.send('GET', '/me/businesses', { cookie: api.asUser('user-1') });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: [
        {
          slug: 'panaderia-la-espiga',
          name: 'Panadería La Espiga',
          description: 'Pan casero.',
          category: { slug: 'panaderia', name: 'Panadería' },
          locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
          photoUrl: null,
          channels: { whatsapp: null, instagram: { value: 'laespiga', isPublic: false } },
          paymentMethods: ['cash'],
          offersDelivery: true,
          isPaused: false,
          approvalStatus: 'approved',
          rejectionReason: null,
          lat: null,
          lng: null,
          ratingAverage: null,
          ratingCount: 0,
        },
      ],
      page: 1,
      limit: 20,
      total: 1,
    });
  });

  it('creates and updates localitySlug and returns 400 when localitySlug does not exist', async () => {
    const cookie = api.asUser('user-1');

    const created = await api.send('POST', '/businesses', {
      cookie,
      body: { ...bakery, localitySlug: 'goya' },
    });
    expect(created.status).toBe(201);
    expect(await created.json()).toMatchObject({
      slug: 'panaderia-la-espiga',
      locality: { slug: 'goya', name: 'Goya', province: 'Corrientes' },
      ratingAverage: null,
      ratingCount: 0,
    });

    const updated = await api.send('PATCH', '/businesses/panaderia-la-espiga', {
      cookie,
      body: { localitySlug: 'mantilla' },
    });
    expect(updated.status).toBe(200);
    expect(await updated.json()).toMatchObject({
      locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
    });

    const invalid = await api.send('PATCH', '/businesses/panaderia-la-espiga', {
      cookie,
      body: { localitySlug: 'no-existe' },
    });
    const error = (await invalid.json()) as ErrorBody;
    expect(invalid.status).toBe(400);
    expect(error.error.code).toBe('VALIDATION_ERROR');
    expect(error.error.details).toEqual([
      { path: 'body.localitySlug', message: 'No existe esa localidad' },
    ]);
  });

  it('responde 400 con un limit fuera de rango', async () => {
    const response = await api.send('GET', '/me/businesses?limit=500', {
      cookie: api.asUser('user-1'),
    });

    expect(response.status).toBe(400);
  });

  it('responde 403 FORBIDDEN si la sesión pertenece a un customer', async () => {
    const response = await api.send('GET', '/me/businesses', {
      cookie: api.asUser('customer-1', 'customer'),
    });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(403);
    expect(body.error.code).toBe('FORBIDDEN');
  });
});

describe('control de rol en rutas de dueño', () => {
  it('bloquea con 403 a un customer en PATCH, horarios y foto', async () => {
    const api = await startApi();
    try {
      api.store.seed({ ownerId: 'user-1', slug: 'panaderia-la-espiga' });
      const customerCookie = api.asUser('customer-1', 'customer');

      const patch = await api.send('PATCH', '/businesses/panaderia-la-espiga', {
        cookie: customerCookie,
        body: { name: 'Otro' },
      });
      const hours = await api.send('GET', '/businesses/panaderia-la-espiga/status', {
        cookie: customerCookie,
      });
      const photo = await api.send('PUT', '/businesses/panaderia-la-espiga/photo', {
        cookie: customerCookie,
      });

      expect(patch.status).toBe(403);
      expect(hours.status).toBe(403);
      expect(photo.status).toBe(403);
    } finally {
      await api.close();
    }
  });
});

describe('rutas públicas de negocios', () => {
  it('siguen sin pedir sesión', async () => {
    const api = await startApi();
    api.store.seed({ ownerId: 'user-1', slug: 'panaderia-la-espiga' });

    const list = await api.send('GET', '/businesses');
    const detail = await api.send('GET', '/businesses/panaderia-la-espiga');
    await api.close();

    expect(list.status).toBe(200);
    expect(detail.status).toBe(200);
  });
});

describe('DELETE /api/businesses/:slug', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi();
    api.store.seed({
      ownerId: 'user-1',
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      approvalStatus: 'approved',
    });
    api.store.seed({
      ownerId: 'user-2',
      slug: 'kiosco-la-esquina',
      name: 'Kiosco La Esquina',
      approvalStatus: 'approved',
    });
  });

  afterEach(() => api.close());

  it('returns 401 UNAUTHORIZED when unauthenticated', async () => {
    const response = await api.send('DELETE', '/businesses/panaderia-la-espiga');
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('UNAUTHORIZED');
    expect(api.store.bySlug('panaderia-la-espiga')?.deletedAt).toBeNull();
  });

  it('returns 403 FORBIDDEN for another owner or a customer', async () => {
    const otherOwner = await api.send('DELETE', '/businesses/kiosco-la-esquina', {
      cookie: api.asUser('user-1'),
    });
    const customer = await api.send('DELETE', '/businesses/panaderia-la-espiga', {
      cookie: api.asUser('customer-1', 'customer'),
    });

    expect(otherOwner.status).toBe(403);
    expect(customer.status).toBe(403);
    expect(api.store.bySlug('kiosco-la-esquina')?.deletedAt).toBeNull();
    expect(api.store.bySlug('panaderia-la-espiga')?.deletedAt).toBeNull();
  });

  it('soft-deletes the business (204), hides it everywhere, and allows creating a new one', async () => {
    const ownerCookie = api.asUser('user-1');
    const adminCookie = api.asUser('admin-1', 'admin');

    const deleted = await api.send('DELETE', '/businesses/panaderia-la-espiga', {
      cookie: ownerCookie,
    });
    expect(deleted.status).toBe(204);
    expect(api.store.bySlug('panaderia-la-espiga')?.deletedAt).toBeInstanceOf(Date);

    // Repeating DELETE returns 404.
    const secondDelete = await api.send('DELETE', '/businesses/panaderia-la-espiga', {
      cookie: ownerCookie,
    });
    expect(secondDelete.status).toBe(404);

    // Disappears from GET /api/businesses, GET /api/businesses/:slug, GET /api/me/businesses, and GET /api/admin/businesses.
    const publicList = await api.send('GET', '/businesses');
    const publicListBody = (await publicList.json()) as { data: { slug: string }[] };
    expect(publicListBody.data.map((item) => item.slug)).toEqual(['kiosco-la-esquina']);

    const publicDetail = await api.send('GET', '/businesses/panaderia-la-espiga');
    expect(publicDetail.status).toBe(404);

    const ownList = await api.send('GET', '/me/businesses', { cookie: ownerCookie });
    expect(await ownList.json()).toEqual({ data: [], page: 1, limit: 20, total: 0 });

    const adminList = await api.send('GET', '/admin/businesses?status=approved', {
      cookie: adminCookie,
    });
    const adminListBody = (await adminList.json()) as { data: { slug: string }[] };
    expect(adminListBody.data.map((item) => item.slug)).toEqual(['kiosco-la-esquina']);

    // Owner can create a fresh business afterward.
    const recreated = await api.send('POST', '/businesses', {
      cookie: ownerCookie,
      body: { ...bakery, lat: -28.75, lng: -58.65 },
    });
    expect(recreated.status).toBe(201);
    expect(await recreated.json()).toMatchObject({
      slug: 'panaderia-la-espiga-2',
      lat: -28.75,
      lng: -58.65,
    });
  });
});
