import { describe, expect, it } from 'vitest';
import {
  businessDetailSchema,
  businessListQuerySchema,
  businessListResponseSchema,
} from '../../../src/modules/businesses/schemas/business.schema.js';
import { BusinessService } from '../../../src/modules/businesses/services/business.service.js';
import { whatsappUrl } from '../../../src/modules/businesses/domain/contact-links.js';
import type { OpeningHours } from '../../../src/modules/opening-hours/domain/opening-hours.types.js';
import { OpeningHoursService } from '../../../src/modules/opening-hours/services/opening-hours.service.js';
import { ForbiddenError, NotFoundError } from '../../../src/shared/errors/http-errors.js';
import type {
  BusinessDetailEntry,
  BusinessListEntry,
  BusinessListFilters,
  BusinessRepository,
} from '../../../src/shared/ports/business.repository.js';
import { InMemoryBusinessStore } from '../../support/in-memory-business.store.js';
import { InMemoryStorageService } from '../../support/in-memory-storage.service.js';

const storage = new InMemoryStorageService();

// Repositorio falso en memoria: filtra por texto y por rubro, devuelve los negocios en el orden en
// que los recibió (como la base, sin un orden en particular) y guarda con qué filtros lo llamaron.
// Las fichas van aparte porque llevan datos que el listado no trae, como la descripción.
class InMemoryBusinessRepository implements BusinessRepository {
  lastFilters: BusinessListFilters | undefined;
  findAllCalls = 0;

  constructor(
    private readonly entries: BusinessListEntry[],
    private readonly details: BusinessDetailEntry[] = [],
    private readonly owners: ReadonlyMap<string, string> = new Map(),
  ) {}

  findBySlug(slug: string): Promise<BusinessDetailEntry | null> {
    return Promise.resolve(this.details.find((detail) => detail.slug === slug) ?? null);
  }

  findOwnerIdBySlug(slug: string): Promise<string | null> {
    return Promise.resolve(this.owners.get(slug) ?? null);
  }

  private matching(filters: BusinessListFilters): BusinessListEntry[] {
    return this.entries.filter(
      (entry) =>
        (!filters.category || entry.category.slug === filters.category) &&
        (!filters.locality || entry.locality.slug === filters.locality) &&
        (!filters.q || entry.name.toLowerCase().includes(filters.q.toLowerCase())),
    );
  }

  findAll(filters: BusinessListFilters): Promise<BusinessListEntry[]> {
    this.findAllCalls += 1;
    this.lastFilters = filters;
    return Promise.resolve(this.matching(filters));
  }
}

const TIMEZONE = 'America/Argentina/Buenos_Aires';

// Martes 17/11/2026 a las 10:00 de Mantilla (UTC-3).
const TUESDAY_10_AM = new Date('2026-11-17T13:00:00Z');

// El reloj queda fijo: el estado de cada negocio depende de la hora de la consulta.
function serviceWith(entries: BusinessListEntry[], now = TUESDAY_10_AM) {
  const repository = new InMemoryBusinessRepository(entries);
  const service = new BusinessService(repository, new OpeningHoursService(() => now), storage);
  return { repository, service };
}

function hours(overrides: Partial<OpeningHours> = {}): OpeningHours {
  return { isPaused: false, closedTodayDate: null, shifts: [], ...overrides };
}

// Abre de 07:00 a 13:00 el martes (2) y el miércoles (3).
const MORNING_SHIFTS = hours({
  shifts: [
    { dayOfWeek: 2, opensAt: '07:00', closesAt: '13:00' },
    { dayOfWeek: 3, opensAt: '07:00', closesAt: '13:00' },
  ],
});

const MANTILLA = { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' };

const bakery: BusinessListEntry = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  photoKey: null,
  category: { slug: 'panaderia', name: 'Panadería' },
  locality: MANTILLA,
  openingHours: MORNING_SHIFTS,
  timezone: TIMEZONE,
  latitude: null,
  longitude: null,
  offersDelivery: false,
  ratingAverage: 4.5,
  ratingCount: 2,
};

const hardware: BusinessListEntry = {
  slug: 'ferreteria-el-tornillo',
  name: 'Ferretería El Tornillo',
  photoKey: 'businesses/el-tornillo.webp',
  category: { slug: 'ferreteria', name: 'Ferretería' },
  locality: MANTILLA,
  openingHours: { ...MORNING_SHIFTS, isPaused: true },
  timezone: TIMEZONE,
  latitude: null,
  longitude: null,
  offersDelivery: true,
  ratingAverage: null,
  ratingCount: 0,
};

// El nombre lleva el número con dos cifras para que el orden por nombre sea el de la numeración.
function entriesNamed(count: number): BusinessListEntry[] {
  return Array.from({ length: count }, (_, index) => ({
    ...bakery,
    slug: `negocio-${index + 1}`,
    name: `Negocio ${String(index + 1).padStart(2, '0')}`,
  }));
}

describe('BusinessService.list', () => {
  it('arma la tarjeta de cada negocio con nombre, rubro, foto y estado', async () => {
    const { service } = serviceWith([bakery]);

    const result = await service.list({ page: 1, limit: 20 });

    expect(result.data).toEqual([
      {
        slug: 'panaderia-la-espiga',
        name: 'Panadería La Espiga',
        category: { slug: 'panaderia', name: 'Panadería' },
        locality: MANTILLA,
        photoUrl: null,
        // Abierta hasta las 13:00 de Mantilla, en UTC.
        status: { state: 'open', closesAt: '2026-11-17T16:00:00.000Z', nextOpeningAt: null },
        // Sin ubicación cargada por el dueño, el pin no se dibuja (US-07, US-18).
        lat: null,
        lng: null,
        // Sin lat y lng del visitante no hay distancia (US-06).
        distanceMeters: null,
        distanceFormatted: null,
        offersDelivery: false,
        ratingAverage: 4.5,
        ratingCount: 2,
      },
    ]);
  });

  // US-07: el pin del mapa sale de la ubicación del negocio, con o sin la del visitante.
  it('suma lat y lng de cada negocio, aunque el visitante no mande su ubicación', async () => {
    const located = { ...bakery, latitude: -28.7506, longitude: -58.6537 };
    const { service } = serviceWith([located, hardware]);

    const result = await service.list({ page: 1, limit: 20 });

    expect(result.data.find(({ slug }) => slug === located.slug)).toMatchObject({
      lat: -28.7506,
      lng: -58.6537,
      distanceMeters: null,
    });
    expect(result.data.find(({ slug }) => slug === hardware.slug)).toMatchObject({
      lat: null,
      lng: null,
    });
  });

  it('devuelve una respuesta que cumple el contrato del endpoint', async () => {
    const { service } = serviceWith([bakery, hardware]);

    const result = await service.list({ page: 1, limit: 20 });

    expect(businessListResponseSchema.safeParse(result).success).toBe(true);
  });

  // Los cuatro estados de RN-01, a la misma hora, con su hora de cierre o su próxima apertura.
  it('calcula el estado de cada negocio con su horario a la hora de la consulta', async () => {
    const entry = (slug: string, openingHours: OpeningHours): BusinessListEntry => ({
      ...bakery,
      slug,
      openingHours,
    });
    const { service } = serviceWith([
      entry('abierto', MORNING_SHIFTS),
      entry('cerrado', hours({ shifts: [{ dayOfWeek: 2, opensAt: '16:00', closesAt: '20:00' }] })),
      entry('hoy-no-abre', { ...MORNING_SHIFTS, closedTodayDate: '2026-11-17' }),
      entry('pausado', { ...MORNING_SHIFTS, isPaused: true }),
      entry('sin-turnos', hours()),
    ]);

    const result = await service.list({ page: 1, limit: 20 });

    expect(result.data.map(({ slug, status }) => [slug, status])).toEqual([
      ['abierto', { state: 'open', closesAt: '2026-11-17T16:00:00.000Z', nextOpeningAt: null }],
      ['cerrado', { state: 'closed', closesAt: null, nextOpeningAt: '2026-11-17T19:00:00.000Z' }],
      // Vuelve a abrir el miércoles a las 07:00, no en un turno de hoy.
      [
        'hoy-no-abre',
        { state: 'closed_today', closesAt: null, nextOpeningAt: '2026-11-18T10:00:00.000Z' },
      ],
      ['pausado', { state: 'paused', closesAt: null, nextOpeningAt: null }],
      ['sin-turnos', { state: 'closed', closesAt: null, nextOpeningAt: null }],
    ]);
  });

  it('usa la zona horaria de la localidad del negocio, no la del servidor', async () => {
    // A las 13:00 UTC, el turno de 07:00 a 13:00 ya cerró en UTC, pero sigue abierto en Mantilla.
    const { service } = serviceWith([bakery, { ...bakery, slug: 'en-utc', timezone: 'UTC' }]);

    const result = await service.list({ page: 1, limit: 20 });

    expect(result.data.map(({ slug, status }) => [slug, status.state])).toEqual([
      ['panaderia-la-espiga', 'open'],
      ['en-utc', 'closed'],
    ]);
  });

  it('convierte la clave de la foto en su URL y no expone la clave', async () => {
    const { service } = serviceWith([hardware, bakery]);

    const { data } = await service.list({ page: 1, limit: 20 });
    const business = data.find((item) => item.slug === hardware.slug);

    expect(business?.photoUrl).toBe('http://storage.test/businesses/el-tornillo.webp');
    // Sin foto cargada no hay URL.
    expect(data.find((item) => item.slug === bakery.slug)?.photoUrl).toBeNull();
    expect(business).not.toHaveProperty('photoKey');
  });

  it('pide al repositorio todos los negocios y pagina el resultado ordenado, no en la base', async () => {
    const { repository, service } = serviceWith(entriesNamed(5));

    const result = await service.list({ page: 2, limit: 2 });

    expect(repository.findAllCalls).toBe(1);
    expect(result.data.map(({ slug }) => slug)).toEqual(['negocio-3', 'negocio-4']);
  });

  describe('filtro por rubro (US-03)', () => {
    const bakery2 = { ...bakery, slug: 'panaderia-don-jose', name: 'Panadería Don José' };

    it('pide al repositorio el rubro de la consulta', async () => {
      const { repository, service } = serviceWith([bakery]);

      await service.list({ page: 1, limit: 20, category: 'panaderia' });

      expect(repository.lastFilters).toEqual({ category: 'panaderia' });
    });

    it('lista solo los negocios del rubro y cuenta solo esos en el total', async () => {
      const { service } = serviceWith([bakery, hardware, bakery2]);

      const result = await service.list({ page: 1, limit: 20, category: 'panaderia' });

      // Los dos abiertos, por nombre: Don José antes que La Espiga.
      expect(result.data.map((business) => business.slug)).toEqual([
        'panaderia-don-jose',
        'panaderia-la-espiga',
      ]);
      expect(result.total).toBe(2);
    });

    it('pagina dentro del rubro elegido', async () => {
      const { service } = serviceWith([bakery, hardware, bakery2]);

      const result = await service.list({ page: 2, limit: 1, category: 'panaderia' });

      expect(result.data.map((business) => business.slug)).toEqual(['panaderia-la-espiga']);
      expect(result).toMatchObject({ page: 2, limit: 1, total: 2 });
    });

    it('sin rubro lista todos los negocios', async () => {
      const { service } = serviceWith([bakery, hardware, bakery2]);

      const result = await service.list({ page: 1, limit: 20 });

      expect(result.total).toBe(3);
    });

    it('devuelve una lista vacía, no un error, si el rubro no existe', async () => {
      const { service } = serviceWith([bakery, hardware]);

      const result = await service.list({ page: 1, limit: 20, category: 'astrologia' });

      expect(result).toEqual({ data: [], page: 1, limit: 20, total: 0 });
    });
  });

  describe('filtro por localidad', () => {
    const goya = { slug: 'goya', name: 'Goya', province: 'Corrientes' };
    const goyaBakery: BusinessListEntry = {
      ...bakery,
      slug: 'panaderia-trigo-dorado',
      name: 'Panadería Trigo Dorado',
      locality: goya,
    };

    it('pasa la localidad al repositorio', async () => {
      const { repository, service } = serviceWith([bakery, goyaBakery]);

      await service.list({ page: 1, limit: 20, locality: 'goya' });

      expect(repository.lastFilters).toEqual({ locality: 'goya' });
    });

    it('lista solo los negocios de la localidad y cuenta solo esos en el total', async () => {
      const { service } = serviceWith([bakery, hardware, goyaBakery]);

      const result = await service.list({ page: 1, limit: 20, locality: 'goya' });

      expect(result.data.map(({ slug }) => slug)).toEqual(['panaderia-trigo-dorado']);
      expect(result.data[0]?.locality).toEqual(goya);
      expect(result.total).toBe(1);
    });

    it('se combina con q y category', async () => {
      const { repository, service } = serviceWith([bakery, hardware, goyaBakery]);

      const result = await service.list({
        page: 1,
        limit: 20,
        locality: 'mantilla',
        category: 'panaderia',
        q: 'espiga',
      });

      expect(repository.lastFilters).toEqual({
        locality: 'mantilla',
        category: 'panaderia',
        q: 'espiga',
      });
      expect(result.data.map(({ slug }) => slug)).toEqual(['panaderia-la-espiga']);
    });

    it('valida el parámetro locality en businessListQuerySchema', () => {
      expect(businessListQuerySchema.parse({ locality: 'Corrientes-Capital' }).locality).toBe(
        'corrientes-capital',
      );
      expect(businessListQuerySchema.parse({ locality: '   ' }).locality).toBeUndefined();

      const invalid = businessListQuerySchema.safeParse({ locality: 'no valido!' });
      expect(invalid.success).toBe(false);
    });
  });

  // El repositorio falso solo busca el texto en el nombre, sin mayúsculas. Las tildes y la
  // descripción las resuelve la base (D-55), así que se prueban contra la base con el seed.
  describe('búsqueda por texto (US-02)', () => {
    const hardware2 = { ...hardware, slug: 'ferreteria-don-jose', name: 'Ferretería Don José' };
    const bakery2 = { ...bakery, slug: 'panaderia-don-jose', name: 'Panadería Don José' };

    it('pide al repositorio el texto de la consulta', async () => {
      const { repository, service } = serviceWith([bakery]);

      await service.list({ page: 1, limit: 20, q: 'espiga' });

      expect(repository.lastFilters).toEqual({ q: 'espiga' });
    });

    it('lista solo los negocios encontrados y cuenta solo esos en el total', async () => {
      const { service } = serviceWith([bakery, hardware, bakery2]);

      const result = await service.list({ page: 1, limit: 20, q: 'don josé' });

      expect(result.data.map((business) => business.slug)).toEqual(['panaderia-don-jose']);
      expect(result.total).toBe(1);
    });

    it('se combina con el rubro: el negocio tiene que cumplir los dos', async () => {
      const { repository, service } = serviceWith([bakery, bakery2, hardware2]);

      const result = await service.list({ page: 1, limit: 20, q: 'don', category: 'ferreteria' });

      expect(repository.lastFilters).toEqual({ q: 'don', category: 'ferreteria' });
      expect(result.data.map((business) => business.slug)).toEqual(['ferreteria-don-jose']);
      expect(result.total).toBe(1);
    });

    it('pagina dentro de lo encontrado', async () => {
      const { service } = serviceWith([bakery, bakery2, hardware2]);

      const result = await service.list({ page: 2, limit: 1, q: 'don josé' });

      expect(result.data.map((business) => business.slug)).toEqual(['ferreteria-don-jose']);
      expect(result).toMatchObject({ page: 2, limit: 1, total: 2 });
    });

    it('devuelve una lista vacía, no un error, si nada coincide', async () => {
      const { service } = serviceWith([bakery, hardware]);

      const result = await service.list({ page: 1, limit: 20, q: 'astrologia' });

      expect(result).toEqual({ data: [], page: 1, limit: 20, total: 0 });
    });

    it('coincide por nombre del rubro sin distinguir tildes ni mayúsculas aunque no figure en nombre ni descripción', async () => {
      const store = new InMemoryBusinessStore();
      store.seed({
        ownerId: 'owner-1',
        slug: 'la-espiga',
        name: 'La Espiga',
        description: 'Facturas y bizcochos recién horneados.',
        categoryId: 'cat-panaderia',
      });
      store.seed({
        ownerId: 'owner-2',
        slug: 'el-paso',
        name: 'El Paso',
        description: 'Golosinas y bebidas frías.',
        categoryId: 'cat-kiosco',
      });
      const service = new BusinessService(
        store,
        new OpeningHoursService(() => TUESDAY_10_AM),
        storage,
      );

      const result = await service.list({ page: 1, limit: 20, q: 'PANADERIA' });

      expect(result.data.map((business) => business.slug)).toEqual(['la-espiga']);
      expect(result.total).toBe(1);
    });
  });

  describe('filtro "abierto ahora" (US-04)', () => {
    const entry = (slug: string, openingHours: OpeningHours): BusinessListEntry => ({
      ...bakery,
      slug,
      name: slug,
      openingHours,
    });
    // A las 10:00 del martes: dos abiertos y, entre los otros, uno de cada estado que no cuenta.
    const mixed = [
      entry('a-abierto', MORNING_SHIFTS),
      entry(
        'b-cerrado',
        hours({ shifts: [{ dayOfWeek: 2, opensAt: '16:00', closesAt: '20:00' }] }),
      ),
      entry('c-hoy-no-abre', { ...MORNING_SHIFTS, closedTodayDate: '2026-11-17' }),
      entry('d-pausado', { ...MORNING_SHIFTS, isPaused: true }),
      entry('e-sin-turnos', hours()),
      entry('f-abierto', MORNING_SHIFTS),
    ];
    const slugs = (result: { data: { slug: string }[] }) => result.data.map(({ slug }) => slug);

    it('lista solo los negocios abiertos', async () => {
      const { service } = serviceWith(mixed);

      const result = await service.list({ page: 1, limit: 20, openNow: true });

      expect(slugs(result)).toEqual(['a-abierto', 'f-abierto']);
      expect(result.data.every(({ status }) => status.state === 'open')).toBe(true);
    });

    it('un negocio pausado o con "hoy no abro" nunca aparece, aunque esté dentro de su horario', async () => {
      const { service } = serviceWith([
        entry('hoy-no-abre', { ...MORNING_SHIFTS, closedTodayDate: '2026-11-17' }),
        entry('pausado', { ...MORNING_SHIFTS, isPaused: true }),
      ]);

      const result = await service.list({ page: 1, limit: 20, openNow: true });

      expect(result).toEqual({ data: [], page: 1, limit: 20, total: 0 });
    });

    it('el total cuenta solo los abiertos, no los de la localidad', async () => {
      const { service } = serviceWith(mixed);

      const result = await service.list({ page: 1, limit: 1, openNow: true });

      expect(result.total).toBe(2);
    });

    it('pagina sobre los abiertos: las páginas no tienen huecos ni repiten negocios', async () => {
      const { service } = serviceWith(mixed);

      const first = await service.list({ page: 1, limit: 1, openNow: true });
      const second = await service.list({ page: 2, limit: 1, openNow: true });

      expect(slugs(first)).toEqual(['a-abierto']);
      expect(slugs(second)).toEqual(['f-abierto']);
      expect(second).toMatchObject({ page: 2, limit: 1, total: 2 });
    });

    it('devuelve una página vacía, no un error, si la página está fuera de rango', async () => {
      const { service } = serviceWith(mixed);

      const result = await service.list({ page: 3, limit: 1, openNow: true });

      expect(result).toEqual({ data: [], page: 3, limit: 1, total: 2 });
    });

    it('devuelve una lista vacía si nada está abierto', async () => {
      // 00:00 de Mantilla: ningún turno de la mañana ni de la tarde está en curso.
      const { service } = serviceWith(mixed, new Date('2026-11-17T03:00:00Z'));

      const result = await service.list({ page: 1, limit: 20, openNow: true });

      expect(result).toEqual({ data: [], page: 1, limit: 20, total: 0 });
    });

    it('usa la hora de la consulta: a otra hora, otros negocios abiertos', async () => {
      // 17:00 de Mantilla: solo está abierto el turno de la tarde.
      const { service } = serviceWith(mixed, new Date('2026-11-17T20:00:00Z'));

      const result = await service.list({ page: 1, limit: 20, openNow: true });

      expect(slugs(result)).toEqual(['b-cerrado']);
    });

    it('usa la zona horaria de la localidad del negocio, no la del servidor', async () => {
      const { service } = serviceWith([bakery, { ...bakery, slug: 'en-utc', timezone: 'UTC' }]);

      const result = await service.list({ page: 1, limit: 20, openNow: true });

      expect(slugs(result)).toEqual(['panaderia-la-espiga']);
    });

    it('se combina con q y category: el negocio tiene que cumplir todo', async () => {
      const closedBakery = {
        ...bakery,
        slug: 'panaderia-cerrada',
        name: 'Panadería cerrada',
        openingHours: hours(),
      };
      const { repository, service } = serviceWith([bakery, closedBakery, hardware]);

      const result = await service.list({
        page: 1,
        limit: 20,
        openNow: true,
        q: 'panadería',
        category: 'panaderia',
      });

      expect(repository.lastFilters).toEqual({ q: 'panadería', category: 'panaderia' });
      expect(slugs(result)).toEqual(['panaderia-la-espiga']);
      expect(result.total).toBe(1);
    });

    it('devuelve una respuesta que cumple el contrato del endpoint', async () => {
      const { service } = serviceWith(mixed);

      const result = await service.list({ page: 1, limit: 20, openNow: true });

      expect(businessListResponseSchema.safeParse(result).success).toBe(true);
    });

    it.each([undefined, false])(
      'con openNow %s no filtra: lista todos los negocios',
      async (openNow) => {
        const { service } = serviceWith(mixed);

        const result = await service.list({ page: 1, limit: 20, openNow });

        expect(result.total).toBe(6);
      },
    );

    it('deja pasar el error del repositorio en vez de devolver una lista vacía', async () => {
      const repository = new InMemoryBusinessRepository([]);
      repository.findAll = () => Promise.reject(new Error('base caída'));
      const service = new BusinessService(
        repository,
        new OpeningHoursService(() => TUESDAY_10_AM),
        storage,
      );

      await expect(service.list({ page: 1, limit: 20, openNow: true })).rejects.toThrow(
        'base caída',
      );
    });
  });

  // US-05 y US-06. Los negocios están en el ecuador, sobre el meridiano de 0°: a 0,01° de longitud
  // hay 1112 m, a 0,003° hay 334 m y a 0,0005° hay 56 m. El visitante está en (0, 0).
  describe('orden y distancia (US-05 y US-06)', () => {
    const visitor = { lat: 0, lng: 0 };
    const at = (lng: number, overrides: Partial<BusinessListEntry>): BusinessListEntry => ({
      ...bakery,
      latitude: 0,
      longitude: lng,
      ...overrides,
    });
    const closedHours = hours({ shifts: [{ dayOfWeek: 2, opensAt: '16:00', closesAt: '20:00' }] });
    const slugs = (result: { data: { slug: string }[] }) => result.data.map(({ slug }) => slug);

    const farOpen = at(0.01, { slug: 'lejos-abierto', name: 'Lejos abierto' });
    const midOpen = at(0.003, { slug: 'medio-abierto', name: 'Medio abierto' });
    const nearClosed = at(0.0005, {
      slug: 'cerca-cerrado',
      name: 'Cerca cerrado',
      openingHours: closedHours,
    });
    const nearPaused = at(0.0004, {
      slug: 'cerca-pausado',
      name: 'Cerca pausado',
      openingHours: { ...MORNING_SHIFTS, isPaused: true },
    });

    it('con ubicación, los abiertos van primero y, dentro de cada grupo, los más cercanos', async () => {
      const { service } = serviceWith([nearClosed, farOpen, nearPaused, midOpen]);

      const result = await service.list({ page: 1, limit: 20, ...visitor });

      expect(slugs(result)).toEqual([
        'medio-abierto',
        'lejos-abierto',
        // Cerrados: el más cercano primero, aunque estén más cerca que los abiertos.
        'cerca-pausado',
        'cerca-cerrado',
      ]);
    });

    it('trae la distancia en metros y lista para mostrar', async () => {
      const { service } = serviceWith([farOpen, midOpen, nearClosed]);

      const result = await service.list({ page: 1, limit: 20, ...visitor });

      expect(
        result.data.map(({ distanceMeters, distanceFormatted }) => [
          distanceMeters,
          distanceFormatted,
        ]),
      ).toEqual([
        [334, '334 m'],
        [1112, '1,1 km'],
        [56, '56 m'],
      ]);
    });

    it('sin ubicación, los abiertos van primero y el resto por nombre, sin distancia', async () => {
      const { service } = serviceWith([nearClosed, farOpen, nearPaused, midOpen]);

      const result = await service.list({ page: 1, limit: 20 });

      expect(slugs(result)).toEqual([
        'lejos-abierto',
        'medio-abierto',
        'cerca-cerrado',
        'cerca-pausado',
      ]);
      expect(result.data.every(({ distanceMeters }) => distanceMeters === null)).toBe(true);
      expect(result.data.every(({ distanceFormatted }) => distanceFormatted === null)).toBe(true);
    });

    it('without location, orders open businesses by weighted rating score before name', async () => {
      const { service } = serviceWith([
        { ...bakery, slug: 'a-low', name: 'A Low', ratingAverage: 2, ratingCount: 5 },
        { ...bakery, slug: 'b-unrated', name: 'B Unrated', ratingAverage: null, ratingCount: 0 },
        { ...bakery, slug: 'c-one-five', name: 'C One Five', ratingAverage: 5, ratingCount: 1 },
        {
          ...bakery,
          slug: 'd-many-high',
          name: 'D Many High',
          ratingAverage: 4.8,
          ratingCount: 20,
        },
      ]);

      const result = await service.list({ page: 1, limit: 20 });

      expect(slugs(result)).toEqual(['d-many-high', 'c-one-five', 'b-unrated', 'a-low']);
    });

    it('un negocio sin coordenadas no tiene distancia y va después de los que sí, en su grupo', async () => {
      const noCoordinates = { ...midOpen, slug: 'a-sin-coordenadas', name: 'A sin coordenadas' };
      noCoordinates.latitude = null;
      noCoordinates.longitude = null;
      const { service } = serviceWith([noCoordinates, farOpen, midOpen]);

      const result = await service.list({ page: 1, limit: 20, ...visitor });

      expect(slugs(result)).toEqual(['medio-abierto', 'lejos-abierto', 'a-sin-coordenadas']);
      expect(result.data[2]).toMatchObject({ distanceMeters: null, distanceFormatted: null });
    });

    it('con la misma distancia, desempata por nombre', async () => {
      const { service } = serviceWith([
        { ...midOpen, slug: 'b', name: 'Beta' },
        { ...midOpen, slug: 'a', name: 'Alfa' },
      ]);

      const result = await service.list({ page: 1, limit: 20, ...visitor });

      expect(slugs(result)).toEqual(['a', 'b']);
    });

    it('con openNow y ubicación, lista solo los abiertos, del más cercano al más lejano', async () => {
      const { service } = serviceWith([nearClosed, farOpen, midOpen]);

      const result = await service.list({ page: 1, limit: 20, openNow: true, ...visitor });

      expect(slugs(result)).toEqual(['medio-abierto', 'lejos-abierto']);
      expect(result.total).toBe(2);
    });

    it('pagina sobre el orden completo: las páginas son consecutivas, sin huecos ni repetidos', async () => {
      const { service } = serviceWith([nearClosed, farOpen, nearPaused, midOpen]);

      const pages = await Promise.all(
        [1, 2, 3, 4].map((page) => service.list({ page, limit: 1, ...visitor })),
      );

      expect(pages.flatMap(slugs)).toEqual([
        'medio-abierto',
        'lejos-abierto',
        'cerca-pausado',
        'cerca-cerrado',
      ]);
      expect(pages.every(({ total }) => total === 4)).toBe(true);
    });

    it('con ubicación en el mismo lugar del negocio, la distancia es 0 m', async () => {
      const { service } = serviceWith([at(0, { slug: 'aca', name: 'Acá' })]);

      const [business] = (await service.list({ page: 1, limit: 20, ...visitor })).data;

      expect(business).toMatchObject({ distanceMeters: 0, distanceFormatted: '0 m' });
    });

    it('devuelve una respuesta que cumple el contrato del endpoint, con y sin ubicación', async () => {
      const { service } = serviceWith([nearClosed, farOpen, midOpen]);

      const withLocation = await service.list({ page: 1, limit: 20, ...visitor });
      const withoutLocation = await service.list({ page: 1, limit: 20 });

      expect(businessListResponseSchema.safeParse(withLocation).success).toBe(true);
      expect(businessListResponseSchema.safeParse(withoutLocation).success).toBe(true);
    });

    it('no pasa la ubicación del visitante al repositorio: la distancia no se calcula en la base', async () => {
      const { repository, service } = serviceWith([midOpen]);

      await service.list({ page: 1, limit: 20, ...visitor });

      expect(repository.lastFilters).toEqual({});
    });
  });

  it('devuelve page, limit y el total de negocios, no solo los de la página', async () => {
    const { service } = serviceWith(entriesNamed(45));

    const result = await service.list({ page: 3, limit: 20 });

    expect(result).toMatchObject({ page: 3, limit: 20, total: 45 });
    expect(result.data.map((business) => business.slug)).toEqual([
      'negocio-41',
      'negocio-42',
      'negocio-43',
      'negocio-44',
      'negocio-45',
    ]);
  });

  it('devuelve una página vacía, no un error, si la página está fuera de rango', async () => {
    const { service } = serviceWith(entriesNamed(3));

    const result = await service.list({ page: 5, limit: 20 });

    expect(result).toEqual({ data: [], page: 5, limit: 20, total: 3 });
  });

  it('devuelve una lista vacía si no hay negocios cargados', async () => {
    const { service } = serviceWith([]);

    const result = await service.list({ page: 1, limit: 20 });

    expect(result).toEqual({ data: [], page: 1, limit: 20, total: 0 });
  });

  // El servicio no tiene errores propios: el único que puede pasar es que falle la base. Tiene que
  // llegar al middleware de errores (500), no convertirse en una lista vacía que diga "no hay negocios".
  it('deja pasar el error del repositorio en vez de devolver una lista vacía', async () => {
    const failure = new Error('Se cortó la conexión con la base');
    const failingRepository: BusinessRepository = {
      findAll: () => Promise.reject(failure),
      findBySlug: () => Promise.reject(failure),
      findOwnerIdBySlug: () => Promise.reject(failure),
    };
    const service = new BusinessService(failingRepository, new OpeningHoursService(), storage);

    await expect(service.list({ page: 1, limit: 20 })).rejects.toBe(failure);
  });
});

describe('BusinessService.getBySlug', () => {
  const bakeryDetail: BusinessDetailEntry = {
    slug: 'panaderia-la-espiga',
    name: 'Panadería La Espiga',
    description: 'Pan casero, facturas y tortas por encargo.',
    photoKey: 'businesses/la-espiga.webp',
    category: { slug: 'panaderia', name: 'Panadería' },
    locality: MANTILLA,
    openingHours: MORNING_SHIFTS,
    timezone: TIMEZONE,
    latitude: null,
    longitude: null,
    channels: [],
    paymentMethods: [],
    offersDelivery: false,
    ratingAverage: 4.5,
    ratingCount: 2,
  };

  function serviceWithDetails(details: BusinessDetailEntry[]) {
    return new BusinessService(
      new InMemoryBusinessRepository([], details),
      new OpeningHoursService(() => TUESDAY_10_AM),
      storage,
    );
  }

  it('devuelve la ficha del negocio con ese slug', async () => {
    const service = serviceWithDetails([bakeryDetail]);

    const detail = await service.getBySlug('panaderia-la-espiga');

    expect(detail).toEqual({
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      description: 'Pan casero, facturas y tortas por encargo.',
      category: { slug: 'panaderia', name: 'Panadería' },
      locality: MANTILLA,
      photoUrl: 'http://storage.test/businesses/la-espiga.webp',
      status: { state: 'open', closesAt: '2026-11-17T16:00:00.000Z', nextOpeningAt: null },
      schedule: expect.objectContaining({ timezone: TIMEZONE, today: 2 }) as unknown,
      channels: [],
      directionsUrl: null,
      paymentMethods: [],
      offersDelivery: false,
      ratingAverage: 4.5,
      ratingCount: 2,
    });
    expect(businessDetailSchema.safeParse(detail).success).toBe(true);
  });

  // US-16 y RN-06: el dueño decide qué canales se ven. Uno oculto no sale de la API pública.
  describe('canales de contacto (US-16)', () => {
    const whatsapp = { type: 'whatsapp', value: '+5493794123456', isPublic: true } as const;
    const instagram = { type: 'instagram', value: 'laespiga', isPublic: true } as const;

    it('devuelve los canales visibles sin el interruptor y con su enlace (US-10)', async () => {
      const service = serviceWithDetails([{ ...bakeryDetail, channels: [whatsapp, instagram] }]);

      const detail = await service.getBySlug('panaderia-la-espiga');

      expect(detail.channels).toEqual([
        { type: 'whatsapp', value: '+5493794123456', url: whatsappUrl('+5493794123456') },
        { type: 'instagram', value: 'laespiga', url: 'https://www.instagram.com/laespiga' },
      ]);
      expect(businessDetailSchema.safeParse(detail).success).toBe(true);
    });

    it('no devuelve un canal oculto', async () => {
      const hidden = { ...whatsapp, isPublic: false };
      const service = serviceWithDetails([{ ...bakeryDetail, channels: [hidden, instagram] }]);

      const detail = await service.getBySlug('panaderia-la-espiga');

      expect(detail.channels).toEqual([
        { type: 'instagram', value: 'laespiga', url: 'https://www.instagram.com/laespiga' },
      ]);
      // Ni el número ni su enlace de wa.me salen: el enlace lleva el número sin el +.
      expect(JSON.stringify(detail)).not.toContain('5493794123456');
    });

    it('devuelve una lista vacía si todos los canales están ocultos o no hay ninguno', async () => {
      const allHidden = [
        { ...whatsapp, isPublic: false },
        { ...instagram, isPublic: false },
      ];
      const service = serviceWithDetails([
        { ...bakeryDetail, channels: allHidden },
        { ...bakeryDetail, slug: 'sin-canales' },
      ]);

      expect((await service.getBySlug('panaderia-la-espiga')).channels).toEqual([]);
      expect((await service.getBySlug('sin-canales')).channels).toEqual([]);
    });
  });

  // US-10: "Cómo llegar" sale de las coordenadas del negocio, no de un canal.
  describe('Cómo llegar (US-10)', () => {
    it('arma el enlace al mapa con las coordenadas del negocio', async () => {
      const service = serviceWithDetails([
        { ...bakeryDetail, latitude: -28.7506, longitude: -58.6537 },
      ]);

      const detail = await service.getBySlug('panaderia-la-espiga');

      expect(detail.directionsUrl).toBe(
        'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
      );
      expect(businessDetailSchema.safeParse(detail).success).toBe(true);
    });

    it('es null si el negocio no tiene ubicación', async () => {
      const detail = await serviceWithDetails([bakeryDetail]).getBySlug('panaderia-la-espiga');

      expect(detail.directionsUrl).toBeNull();
    });

    it('sale aunque el dueño haya ocultado todos sus canales', async () => {
      const hidden = { type: 'whatsapp', value: '+5493794123456', isPublic: false } as const;
      const service = serviceWithDetails([
        { ...bakeryDetail, channels: [hidden], latitude: -28.7506, longitude: -58.6537 },
      ]);

      const detail = await service.getBySlug('panaderia-la-espiga');

      expect(detail.channels).toEqual([]);
      expect(detail.directionsUrl).not.toBeNull();
    });
  });

  describe('medios de pago y entregas (US-17)', () => {
    it('devuelve los medios de pago y si hace entregas', async () => {
      const service = serviceWithDetails([
        { ...bakeryDetail, paymentMethods: ['cash', 'mercado_pago'], offersDelivery: true },
      ]);

      const detail = await service.getBySlug('panaderia-la-espiga');

      expect(detail).toMatchObject({
        paymentMethods: ['cash', 'mercado_pago'],
        offersDelivery: true,
      });
      expect(businessDetailSchema.safeParse(detail).success).toBe(true);
    });
  });

  describe('estado', () => {
    it('está abierto con la hora de cierre dentro del turno', async () => {
      const detail = await serviceWithDetails([bakeryDetail]).getBySlug('panaderia-la-espiga');

      expect(detail.status).toEqual({
        state: 'open',
        closesAt: '2026-11-17T16:00:00.000Z',
        nextOpeningAt: null,
      });
    });

    it('está cerrado con la próxima apertura fuera del turno', async () => {
      const afternoon = new Date('2026-11-17T20:00:00Z');
      const service = new BusinessService(
        new InMemoryBusinessRepository([], [bakeryDetail]),
        new OpeningHoursService(() => afternoon),
        storage,
      );

      const detail = await service.getBySlug('panaderia-la-espiga');

      expect(detail.status).toEqual({
        state: 'closed',
        closesAt: null,
        nextOpeningAt: '2026-11-18T10:00:00.000Z',
      });
    });

    it('un negocio en pausa figura pausado aunque esté dentro del horario', async () => {
      const paused = { ...bakeryDetail, openingHours: { ...MORNING_SHIFTS, isPaused: true } };

      const detail = await serviceWithDetails([paused]).getBySlug('panaderia-la-espiga');

      expect(detail.status).toEqual({ state: 'paused', closesAt: null, nextOpeningAt: null });
    });

    it('si el dueño avisó que hoy no abre, figura "hoy no abre"', async () => {
      const closedToday = {
        ...bakeryDetail,
        openingHours: { ...MORNING_SHIFTS, closedTodayDate: '2026-11-17' },
      };

      const detail = await serviceWithDetails([closedToday]).getBySlug('panaderia-la-espiga');

      expect(detail.status).toMatchObject({ state: 'closed_today', closesAt: null });
    });

    it('un negocio sin turnos cargados está cerrado y sin próxima apertura', async () => {
      const empty = { ...bakeryDetail, openingHours: hours() };

      const detail = await serviceWithDetails([empty]).getBySlug('panaderia-la-espiga');

      expect(detail.status).toEqual({ state: 'closed', closesAt: null, nextOpeningAt: null });
    });
  });

  describe('horario semanal', () => {
    it('trae los 7 días con los turnos en hora local de la localidad', async () => {
      const detail = await serviceWithDetails([bakeryDetail]).getBySlug('panaderia-la-espiga');

      expect(detail.schedule.days).toHaveLength(7);
      expect(detail.schedule.days[1]).toEqual({
        dayOfWeek: 2,
        shifts: [{ opensAt: '07:00', closesAt: '13:00' }],
      });
      expect(detail.schedule.days[0]?.shifts).toEqual([]);
    });

    it('marca como hoy el día de la localidad, no el del servidor', async () => {
      // 01:00 UTC del miércoles es todavía martes 22:00 en Mantilla.
      const service = new BusinessService(
        new InMemoryBusinessRepository([], [bakeryDetail]),
        new OpeningHoursService(() => new Date('2026-11-18T01:00:00Z')),
        storage,
      );

      const detail = await service.getBySlug('panaderia-la-espiga');

      expect(detail.schedule.today).toBe(2);
    });

    it('un negocio en pausa conserva su horario', async () => {
      const paused = { ...bakeryDetail, openingHours: { ...MORNING_SHIFTS, isPaused: true } };

      const detail = await serviceWithDetails([paused]).getBySlug('panaderia-la-espiga');

      expect(detail.schedule.days[1]?.shifts).toHaveLength(1);
    });
  });

  it('devuelve la descripción en null si el negocio no tiene', async () => {
    const service = serviceWithDetails([{ ...bakeryDetail, description: null }]);

    const detail = await service.getBySlug('panaderia-la-espiga');

    expect(detail.description).toBeNull();
  });

  it('convierte la clave de la foto en su URL y no expone la clave', async () => {
    const service = serviceWithDetails([
      bakeryDetail,
      { ...bakeryDetail, slug: 'sin-foto', photoKey: null },
    ]);

    const detail = await service.getBySlug('panaderia-la-espiga');

    expect(detail.photoUrl).toBe('http://storage.test/businesses/la-espiga.webp');
    expect((await service.getBySlug('sin-foto')).photoUrl).toBeNull();
    expect(detail).not.toHaveProperty('photoKey');
  });

  it.each(['panaderia-el-trigo', 'Panaderia-La-Espiga', 'panadería-la-espiga'])(
    'responde BUSINESS_NOT_FOUND con %o, que ningún negocio tiene',
    async (slug) => {
      const service = serviceWithDetails([bakeryDetail]);

      const error: unknown = await service.getBySlug(slug).catch((caught: unknown) => caught);

      expect(error).toBeInstanceOf(NotFoundError);
      expect(error).toMatchObject({ statusCode: 404, code: 'BUSINESS_NOT_FOUND' });
    },
  );

  it('deja pasar el error del repositorio en vez de responder 404', async () => {
    const failure = new Error('Se cortó la conexión con la base');
    const failingRepository: BusinessRepository = {
      findAll: () => Promise.reject(failure),
      findBySlug: () => Promise.reject(failure),
      findOwnerIdBySlug: () => Promise.reject(failure),
    };
    const service = new BusinessService(failingRepository, new OpeningHoursService(), storage);

    await expect(service.getBySlug('panaderia-la-espiga')).rejects.toBe(failure);
  });
});

describe('BusinessService.assertOwner', () => {
  const owners = new Map([['panaderia-la-espiga', 'user-1']]);
  const service = new BusinessService(
    new InMemoryBusinessRepository([], [], owners),
    new OpeningHoursService(),
    storage,
  );

  it('deja pasar si el negocio es del usuario', async () => {
    await expect(service.assertOwner('panaderia-la-espiga', 'user-1')).resolves.toBeUndefined();
  });

  it('lanza FORBIDDEN (403) si el negocio es de otro dueño', async () => {
    const attempt = service.assertOwner('panaderia-la-espiga', 'user-2');

    await expect(attempt).rejects.toBeInstanceOf(ForbiddenError);
    await expect(attempt).rejects.toMatchObject({ statusCode: 403, code: 'FORBIDDEN' });
  });

  it('lanza BUSINESS_NOT_FOUND (404) si el negocio no existe', async () => {
    await expect(service.assertOwner('no-existe', 'user-1')).rejects.toMatchObject({
      statusCode: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
  });
});
