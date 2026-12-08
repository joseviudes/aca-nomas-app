import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OwnerBusinessService } from '../../../src/modules/businesses/services/owner-business.service.js';
import {
  createBusinessBodySchema,
  ownerBusinessListResponseSchema,
  ownerBusinessSchema,
  updateBusinessBodySchema,
  type CreateBusinessBody,
  type UpdateBusinessBody,
} from '../../../src/modules/businesses/schemas/owner-business.schema.js';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../../src/shared/errors/http-errors.js';
import { InMemoryBusinessStore } from '../../support/in-memory-business.store.js';
import { InMemoryEmailService } from '../../support/in-memory-email.service.js';
import { InMemoryStorageService } from '../../support/in-memory-storage.service.js';

const storage = new InMemoryStorageService();

// Los cuerpos pasan por el esquema, como en la ruta: el servicio recibe lo ya validado y limpio.
const create = (body: unknown): CreateBusinessBody => createBusinessBodySchema.parse(body);
const edit = (body: unknown): UpdateBusinessBody => updateBusinessBodySchema.parse(body);

const OWNER = 'user-1';
const bakery = { name: 'Panadería La Espiga', categorySlug: 'panaderia' };

describe('OwnerBusinessService.create', () => {
  let store: InMemoryBusinessStore;
  let emailService: InMemoryEmailService;
  let service: OwnerBusinessService;

  beforeEach(() => {
    store = new InMemoryBusinessStore();
    emailService = new InMemoryEmailService();
    service = new OwnerBusinessService(store, storage, {
      emailService,
      adminNotificationEmail: 'admin@example.com',
      panelUrl: 'http://localhost:3002',
    });
  });

  it('guarda el negocio del dueño y lo devuelve como lo ve el panel', async () => {
    const business = await service.create(
      OWNER,
      create({
        ...bakery,
        description: 'Pan casero y facturas.',
        channels: {
          whatsapp: { value: '+54 9 379 412-3456', isPublic: true },
          instagram: { value: '@laespiga', isPublic: false },
        },
        paymentMethods: ['cash', 'mercado_pago'],
        offersDelivery: true,
      }),
    );

    expect(business).toEqual({
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      description: 'Pan casero y facturas.',
      category: { slug: 'panaderia', name: 'Panadería' },
      locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
      photoUrl: null,
      channels: {
        whatsapp: { value: '+5493794123456', isPublic: true },
        instagram: { value: 'laespiga', isPublic: false },
      },
      paymentMethods: ['cash', 'mercado_pago'],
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
    expect(ownerBusinessSchema.safeParse(business).success).toBe(true);
    expect(emailService.sent).toHaveLength(1);
    expect(emailService.sent[0]).toMatchObject({
      to: 'admin@example.com',
      subject: expect.stringContaining('Panadería La Espiga'),
    });
    expect(emailService.sent[0]?.text).toContain('http://localhost:3002/admin/solicitudes');
    expect(emailService.sent[0]?.html).toContain('http://localhost:3002/admin/solicitudes');
  });

  it('still creates the business when the notification email fails (best-effort)', async () => {
    emailService.failure = new Error('SMTP down');
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const business = await service.create(OWNER, create(bakery));

    expect(business.approvalStatus).toBe('pending');
    expect(store.businesses).toHaveLength(1);
    expect(errorSpy).toHaveBeenCalledOnce();
    errorSpy.mockRestore();
  });

  it('skips admin email when adminNotificationEmail is not configured', async () => {
    const quietService = new OwnerBusinessService(store, storage, {
      emailService,
      adminNotificationEmail: undefined,
      panelUrl: 'http://localhost:3002',
    });

    await quietService.create(OWNER, create(bakery));

    expect(emailService.sent).toHaveLength(0);
  });

  it('creates a business in the requested localitySlug and rejects unknown localitySlug', async () => {
    const business = await service.create(OWNER, create({ ...bakery, localitySlug: 'goya' }));

    expect(business.locality).toEqual({ slug: 'goya', name: 'Goya', province: 'Corrientes' });

    const invalid = service.create(
      'user-2',
      create({ ...bakery, localitySlug: 'localidad-inexistente' }),
    );
    await expect(invalid).rejects.toBeInstanceOf(ValidationError);
    await expect(invalid).rejects.toMatchObject({
      details: [{ path: 'body.localitySlug', message: 'No existe esa localidad' }],
    });
  });

  it('updates localitySlug and rejects unknown localitySlug on update', async () => {
    store.seed({ ownerId: OWNER, slug: 'panaderia-la-espiga', ratingAverage: 4.5, ratingCount: 2 });

    const updated = await service.update('panaderia-la-espiga', edit({ localitySlug: 'goya' }));

    expect(updated.locality).toEqual({ slug: 'goya', name: 'Goya', province: 'Corrientes' });
    expect(updated.ratingAverage).toBe(4.5);
    expect(updated.ratingCount).toBe(2);

    const invalid = service.update('panaderia-la-espiga', edit({ localitySlug: 'no-existe' }));
    await expect(invalid).rejects.toBeInstanceOf(ValidationError);
    await expect(invalid).rejects.toMatchObject({
      details: [{ path: 'body.localitySlug', message: 'No existe esa localidad' }],
    });
  });

  it('lo asigna al dueño de la sesión y a la localidad del MVP, no a lo que mande el cliente', async () => {
    await service.create(OWNER, create({ ...bakery, ownerId: 'user-2', localityId: 'otra' }));

    expect(store.bySlug('panaderia-la-espiga')).toMatchObject({
      ownerId: OWNER,
      localityId: 'loc-mantilla',
      categoryId: 'cat-panaderia',
    });
  });

  it('con lo mínimo, deja sin canales, sin pagos y sin entregas', async () => {
    const business = await service.create(OWNER, create(bakery));

    expect(business).toMatchObject({
      description: null,
      channels: { whatsapp: null, instagram: null },
      paymentMethods: [],
      offersDelivery: false,
    });
  });

  it('un canal en null no se guarda', async () => {
    await service.create(OWNER, create({ ...bakery, channels: { whatsapp: null } }));

    expect(store.bySlug('panaderia-la-espiga')?.channels).toEqual([]);
  });

  describe('slug (RN-05)', () => {
    it('sale del nombre, sin tildes ni mayúsculas', async () => {
      const business = await service.create(OWNER, create({ ...bakery, name: 'Ñandú Café' }));

      expect(business.slug).toBe('nandu-cafe');
    });

    it('si ya existe, suma un número', async () => {
      store.seed({ ownerId: 'user-2', slug: 'panaderia-la-espiga' });
      store.seed({ ownerId: 'user-3', slug: 'panaderia-la-espiga-2' });

      const business = await service.create(OWNER, create(bakery));

      expect(business.slug).toBe('panaderia-la-espiga-3');
    });

    it('un slug parecido pero distinto no cuenta como repetido', async () => {
      store.seed({ ownerId: 'user-2', slug: 'panaderia-la-espiga-norte' });

      const business = await service.create(OWNER, create(bakery));

      expect(business.slug).toBe('panaderia-la-espiga');
    });
  });

  describe('un negocio por dueño (D-65)', () => {
    it('responde 409 BUSINESS_ALREADY_EXISTS si el dueño ya tiene uno', async () => {
      store.seed({ ownerId: OWNER, slug: 'mi-negocio' });

      const error: unknown = await service.create(OWNER, create(bakery)).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(ConflictError);
      expect(error).toMatchObject({ statusCode: 409, code: 'BUSINESS_ALREADY_EXISTS' });
      expect(store.businesses).toHaveLength(1);
    });

    it('el negocio de otro dueño no lo impide', async () => {
      store.seed({ ownerId: 'user-2', slug: 'otro-negocio' });

      await expect(service.create(OWNER, create(bakery))).resolves.toBeDefined();
    });
  });

  it('un rubro que no existe es un VALIDATION_ERROR sobre categorySlug y no guarda nada', async () => {
    const error: unknown = await service
      .create(OWNER, create({ ...bakery, categorySlug: 'astrologia' }))
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ValidationError);
    expect(error).toMatchObject({
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      details: [{ path: 'body.categorySlug', message: 'No existe ese rubro' }],
    });
    expect(store.businesses).toHaveLength(0);
  });

  it('sin ninguna localidad cargada falla como error del servidor, no del cliente', async () => {
    store.localityId = null;

    const error: unknown = await service.create(OWNER, create(bakery)).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toMatchObject({ statusCode: expect.any(Number) as unknown });
    expect(store.businesses).toHaveLength(0);
  });

  it('deja pasar el error del repositorio', async () => {
    const failure = new Error('Se cortó la conexión con la base');
    store.create = () => Promise.reject(failure);

    await expect(service.create(OWNER, create(bakery))).rejects.toBe(failure);
  });

  it('persists optional lat and lng coordinates on create', async () => {
    const business = await service.create(
      OWNER,
      create({ ...bakery, lat: -28.7506, lng: -58.6537 }),
    );

    expect(business).toMatchObject({ lat: -28.7506, lng: -58.6537 });
    expect(store.bySlug('panaderia-la-espiga')).toMatchObject({
      latitude: -28.7506,
      longitude: -58.6537,
    });
  });
});

describe('OwnerBusinessService.update', () => {
  let store: InMemoryBusinessStore;
  let service: OwnerBusinessService;

  beforeEach(() => {
    store = new InMemoryBusinessStore();
    service = new OwnerBusinessService(store, storage);
    store.seed({
      ownerId: OWNER,
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      description: 'Pan casero.',
      channels: [
        { type: 'whatsapp', value: '+5493794123456', isPublic: true },
        { type: 'instagram', value: 'laespiga', isPublic: true },
      ],
      paymentMethods: ['cash'],
      offersDelivery: false,
    });
  });

  const update = (body: unknown) => service.update('panaderia-la-espiga', edit(body));

  it('cambia solo lo que se manda', async () => {
    const business = await update({ name: 'La Espiga Dorada' });

    expect(business).toMatchObject({
      name: 'La Espiga Dorada',
      description: 'Pan casero.',
      paymentMethods: ['cash'],
      offersDelivery: false,
      channels: {
        whatsapp: { value: '+5493794123456', isPublic: true },
        instagram: { value: 'laespiga', isPublic: true },
      },
    });
    expect(ownerBusinessSchema.safeParse(business).success).toBe(true);
  });

  it('el slug no cambia aunque se edite el nombre (RN-05)', async () => {
    const business = await update({ name: 'Otro nombre completamente distinto', slug: 'nuevo' });

    expect(business.slug).toBe('panaderia-la-espiga');
    expect(store.bySlug('panaderia-la-espiga')?.name).toBe('Otro nombre completamente distinto');
    expect(store.bySlug('nuevo')).toBeUndefined();
  });

  it('cambia el rubro', async () => {
    const business = await update({ categorySlug: 'kiosco' });

    expect(business.category).toEqual({ slug: 'kiosco', name: 'Kiosco' });
  });

  it('un rubro que no existe es un VALIDATION_ERROR y no cambia nada', async () => {
    const error: unknown = await update({ name: 'Nuevo', categorySlug: 'astrologia' }).catch(
      (e: unknown) => e,
    );

    expect(error).toMatchObject({ statusCode: 400, code: 'VALIDATION_ERROR' });
    expect(store.bySlug('panaderia-la-espiga')?.name).toBe('Panadería La Espiga');
  });

  it('description en null borra la descripción', async () => {
    const business = await update({ description: null });

    expect(business.description).toBeNull();
  });

  describe('ubicación (US-18)', () => {
    it('guarda las dos coordenadas y las devuelve como lat y lng', async () => {
      const business = await update({ lat: -28.7506, lng: -58.6537 });

      expect(business).toMatchObject({ lat: -28.7506, lng: -58.6537 });
      expect(store.bySlug('panaderia-la-espiga')).toMatchObject({
        latitude: -28.7506,
        longitude: -58.6537,
      });
      expect(ownerBusinessSchema.safeParse(business).success).toBe(true);
    });

    it('guarda el punto (0, 0): cero es una coordenada, no "sin ubicación"', async () => {
      const business = await update({ lat: 0, lng: 0 });

      expect(business).toMatchObject({ lat: 0, lng: 0 });
    });

    it('reemplaza la ubicación anterior', async () => {
      await update({ lat: -28.7506, lng: -58.6537 });
      const business = await update({ lat: -28.76, lng: -58.66 });

      expect(business).toMatchObject({ lat: -28.76, lng: -58.66 });
    });

    it('con las dos en null borra la ubicación', async () => {
      await update({ lat: -28.7506, lng: -58.6537 });
      const business = await update({ lat: null, lng: null });

      expect(business).toMatchObject({ lat: null, lng: null });
      expect(store.bySlug('panaderia-la-espiga')).toMatchObject({
        latitude: null,
        longitude: null,
      });
    });

    it('editar otro dato no toca la ubicación', async () => {
      await update({ lat: -28.7506, lng: -58.6537 });
      const business = await update({ name: 'La Espiga Dorada' });

      expect(business).toMatchObject({ lat: -28.7506, lng: -58.6537 });
    });

    it('un negocio sin ubicación la devuelve en null', async () => {
      const business = await update({ name: 'La Espiga Dorada' });

      expect(business).toMatchObject({ lat: null, lng: null });
    });
  });

  describe('canales (US-16)', () => {
    it('cambia el interruptor de un canal sin tocar el otro', async () => {
      const business = await update({
        channels: { whatsapp: { value: '+5493794123456', isPublic: false } },
      });

      expect(business.channels).toEqual({
        whatsapp: { value: '+5493794123456', isPublic: false },
        instagram: { value: 'laespiga', isPublic: true },
      });
    });

    it('reemplaza el valor de un canal', async () => {
      const business = await update({
        channels: { instagram: { value: '@nueva', isPublic: true } },
      });

      expect(business.channels.instagram).toEqual({ value: 'nueva', isPublic: true });
    });

    it('con null borra el canal', async () => {
      const business = await update({ channels: { instagram: null } });

      expect(business.channels).toEqual({
        whatsapp: { value: '+5493794123456', isPublic: true },
        instagram: null,
      });
    });

    it('crea un canal que no estaba cargado', async () => {
      await update({ channels: { instagram: null } });

      const business = await update({
        channels: { instagram: { value: 'vuelve', isPublic: false } },
      });

      expect(business.channels.instagram).toEqual({ value: 'vuelve', isPublic: false });
    });

    it('sin la clave channels no toca ningún canal', async () => {
      const business = await update({ offersDelivery: true });

      expect(business.channels.whatsapp).not.toBeNull();
      expect(business.channels.instagram).not.toBeNull();
    });
  });

  describe('medios de pago y entregas (US-17)', () => {
    it('reemplaza la lista de medios de pago', async () => {
      const business = await update({ paymentMethods: ['transfer', 'card'] });

      expect(business.paymentMethods).toEqual(['transfer', 'card']);
    });

    it('una lista vacía quita todos los medios de pago', async () => {
      const business = await update({ paymentMethods: [] });

      expect(business.paymentMethods).toEqual([]);
    });

    it('guarda si hace entregas y lo puede apagar', async () => {
      expect((await update({ offersDelivery: true })).offersDelivery).toBe(true);
      expect((await update({ offersDelivery: false })).offersDelivery).toBe(false);
    });
  });

  it('deja pasar el error del repositorio', async () => {
    const failure = new Error('Se cortó la conexión con la base');
    store.update = () => Promise.reject(failure);

    await expect(update({ offersDelivery: true })).rejects.toBe(failure);
  });

  it('resets rejected business to pending, clears rejectionReason and notifies admin on update', async () => {
    const emailService = new InMemoryEmailService();
    const moderatedService = new OwnerBusinessService(store, storage, {
      emailService,
      adminNotificationEmail: 'admin@example.com',
      panelUrl: 'http://localhost:3002',
    });
    store.seed({
      ownerId: 'user-rejected',
      slug: 'kiosco-rechazado',
      name: 'Kiosco Rechazado',
      approvalStatus: 'rejected',
      rejectionReason: 'Falta descripción',
    });

    const updated = await moderatedService.update(
      'kiosco-rechazado',
      edit({ description: 'Kiosco abierto todo el día.' }),
    );

    expect(updated.approvalStatus).toBe('pending');
    expect(updated.rejectionReason).toBeNull();
    expect(emailService.sent).toHaveLength(1);
    expect(emailService.sent[0]?.subject).toContain('reenviada');
    expect(emailService.sent[0]?.text).toContain('http://localhost:3002/admin/solicitudes');
  });

  it('keeps approved business approved and does not email admin on normal update', async () => {
    const emailService = new InMemoryEmailService();
    const moderatedService = new OwnerBusinessService(store, storage, {
      emailService,
      adminNotificationEmail: 'admin@example.com',
      panelUrl: 'http://localhost:3002',
    });

    const updated = await moderatedService.update(
      'panaderia-la-espiga',
      edit({ name: 'La Espiga Renovada' }),
    );

    expect(updated.approvalStatus).toBe('approved');
    expect(emailService.sent).toHaveLength(0);
  });
});

describe('OwnerBusinessService.listOwn', () => {
  const query = { page: 1, limit: 20 };

  it('trae el negocio del dueño con los canales ocultos y su interruptor', async () => {
    const store = new InMemoryBusinessStore();
    store.seed({
      ownerId: OWNER,
      slug: 'panaderia-la-espiga',
      channels: [{ type: 'instagram', value: 'laespiga', isPublic: false }],
    });
    const service = new OwnerBusinessService(store, storage);

    const result = await service.listOwn(OWNER, query);

    expect(result).toMatchObject({ page: 1, limit: 20, total: 1 });
    expect(result.data[0]?.channels.instagram).toEqual({ value: 'laespiga', isPublic: false });
    expect(ownerBusinessListResponseSchema.safeParse(result).success).toBe(true);
  });

  it('no trae los negocios de otros dueños', async () => {
    const store = new InMemoryBusinessStore();
    store.seed({ ownerId: 'user-2', slug: 'ajeno' });

    const result = await new OwnerBusinessService(store, storage).listOwn(OWNER, query);

    expect(result).toEqual({ data: [], page: 1, limit: 20, total: 0 });
  });

  it('pagina como el resto de las listas: una página fuera de rango queda vacía', async () => {
    const store = new InMemoryBusinessStore();
    store.seed({ ownerId: OWNER, slug: 'mio' });

    const result = await new OwnerBusinessService(store, storage).listOwn(OWNER, {
      page: 2,
      limit: 20,
    });

    expect(result).toEqual({ data: [], page: 2, limit: 20, total: 1 });
  });
});

describe('OwnerBusinessService.delete', () => {
  it('soft-deletes the business and allows the owner to create a new one afterward', async () => {
    const store = new InMemoryBusinessStore();
    store.seed({ ownerId: OWNER, slug: 'panaderia-la-espiga', name: 'Panadería La Espiga' });
    const service = new OwnerBusinessService(store, storage);

    await service.delete('panaderia-la-espiga');

    expect(store.bySlug('panaderia-la-espiga')?.deletedAt).toBeInstanceOf(Date);
    expect(await service.listOwn(OWNER, { page: 1, limit: 20 })).toEqual({
      data: [],
      page: 1,
      limit: 20,
      total: 0,
    });

    const recreated = await service.create(OWNER, create(bakery));
    expect(recreated.slug).toBe('panaderia-la-espiga-2');
  });

  it('throws NotFoundError when deleting a missing or already soft-deleted business', async () => {
    const store = new InMemoryBusinessStore();
    store.seed({ ownerId: OWNER, slug: 'panaderia-la-espiga' });
    const service = new OwnerBusinessService(store, storage);

    await service.delete('panaderia-la-espiga');

    const error: unknown = await service.delete('panaderia-la-espiga').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(NotFoundError);
    expect(error).toMatchObject({ statusCode: 404, code: 'BUSINESS_NOT_FOUND' });
  });
});
