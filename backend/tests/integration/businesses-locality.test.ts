import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { BusinessController } from '../../src/modules/businesses/controllers/business.controller.js';
import { businessListResponseSchema } from '../../src/modules/businesses/schemas/business.schema.js';
import { BusinessService } from '../../src/modules/businesses/services/business.service.js';
import { OpeningHoursService } from '../../src/modules/opening-hours/services/opening-hours.service.js';
import type {
  BusinessDetailEntry,
  BusinessListEntry,
  BusinessListFilters,
  BusinessRepository,
} from '../../src/shared/ports/business.repository.js';
import { InMemoryStorageService } from '../support/in-memory-storage.service.js';

const TIMEZONE = 'America/Argentina/Buenos_Aires';
const TUESDAY_10_AM = new Date('2026-11-17T13:00:00Z');

class InMemoryBusinessRepository implements BusinessRepository {
  constructor(private readonly entries: BusinessListEntry[]) {}

  findAll(filters: BusinessListFilters): Promise<BusinessListEntry[]> {
    return Promise.resolve(
      this.entries.filter(
        (entry) =>
          (!filters.locality || entry.locality.slug === filters.locality) &&
          (!filters.category || entry.category.slug === filters.category) &&
          (!filters.q || entry.name.toLowerCase().includes(filters.q.toLowerCase())),
      ),
    );
  }

  findBySlug(): Promise<BusinessDetailEntry | null> {
    return Promise.resolve(null);
  }

  findOwnerIdBySlug(): Promise<string | null> {
    return Promise.resolve(null);
  }
}

const SAMPLE_BUSINESSES: BusinessListEntry[] = [
  {
    slug: 'panaderia-la-espiga',
    name: 'Panadería La Espiga',
    photoKey: null,
    category: { slug: 'panaderia', name: 'Panadería' },
    locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
    openingHours: {
      isPaused: false,
      closedTodayDate: null,
      shifts: [{ dayOfWeek: 2, opensAt: '07:00', closesAt: '13:00' }],
    },
    timezone: TIMEZONE,
    latitude: -28.7506,
    longitude: -58.6537,
    offersDelivery: false,
    ratingAverage: 4.5,
    ratingCount: 2,
  },
  {
    slug: 'cafe-costanera-sur',
    name: 'Café Costanera Sur',
    photoKey: null,
    category: { slug: 'cafeteria', name: 'Cafetería' },
    locality: { slug: 'corrientes-capital', name: 'Corrientes Capital', province: 'Corrientes' },
    openingHours: {
      isPaused: false,
      closedTodayDate: null,
      shifts: [{ dayOfWeek: 2, opensAt: '07:30', closesAt: '21:00' }],
    },
    timezone: TIMEZONE,
    latitude: -27.465,
    longitude: -58.8367,
    offersDelivery: true,
    ratingAverage: null,
    ratingCount: 0,
  },
  {
    slug: 'panaderia-trigo-dorado',
    name: 'Panadería Trigo Dorado',
    photoKey: null,
    category: { slug: 'panaderia', name: 'Panadería' },
    locality: { slug: 'goya', name: 'Goya', province: 'Corrientes' },
    openingHours: {
      isPaused: false,
      closedTodayDate: null,
      shifts: [{ dayOfWeek: 2, opensAt: '06:30', closesAt: '13:00' }],
    },
    timezone: TIMEZONE,
    latitude: -29.1425,
    longitude: -59.2684,
    offersDelivery: false,
    ratingAverage: null,
    ratingCount: 0,
  },
];

async function startApi() {
  const service = new BusinessService(
    new InMemoryBusinessRepository(SAMPLE_BUSINESSES),
    new OpeningHoursService(() => TUESDAY_10_AM),
    new InMemoryStorageService(),
  );
  const server: Server = createApp({
    apiDocs: false,
    businessController: new BusinessController(service),
  }).listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  return {
    baseUrl,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

describe('GET /api/businesses locality filter', () => {
  let api: Awaited<ReturnType<typeof startApi>>;

  beforeEach(async () => {
    api = await startApi();
  });

  afterEach(() => api.close());

  it('returns businesses from all localities with the locality object when no filter is sent', async () => {
    const response = await fetch(`${api.baseUrl}/businesses`);
    const body = businessListResponseSchema.parse(await response.json());

    expect(response.status).toBe(200);
    expect(body.total).toBe(3);
    expect(body.data.find((b) => b.slug === 'panaderia-la-espiga')?.locality).toEqual({
      slug: 'mantilla',
      name: 'Mantilla',
      province: 'Corrientes',
    });
  });

  it('filters businesses by locality slug', async () => {
    const response = await fetch(`${api.baseUrl}/businesses?locality=goya`);
    const body = businessListResponseSchema.parse(await response.json());

    expect(response.status).toBe(200);
    expect(body.total).toBe(1);
    expect(body.data.map(({ slug }) => slug)).toEqual(['panaderia-trigo-dorado']);
  });

  it('normalizes uppercase locality slugs and combines with category', async () => {
    const response = await fetch(
      `${api.baseUrl}/businesses?locality=Corrientes-Capital&category=cafeteria`,
    );
    const body = businessListResponseSchema.parse(await response.json());

    expect(response.status).toBe(200);
    expect(body.data.map(({ slug }) => slug)).toEqual(['cafe-costanera-sur']);
  });

  it('treats an empty locality param as absent', async () => {
    const response = await fetch(`${api.baseUrl}/businesses?locality=`);
    const body = businessListResponseSchema.parse(await response.json());

    expect(response.status).toBe(200);
    expect(body.total).toBe(3);
  });

  it('returns an empty list when the locality does not exist', async () => {
    const response = await fetch(`${api.baseUrl}/businesses?locality=localidad-inexistente`);
    const body = businessListResponseSchema.parse(await response.json());

    expect(response.status).toBe(200);
    expect(body).toEqual({ data: [], page: 1, limit: 20, total: 0 });
  });

  it('returns 400 VALIDATION_ERROR for an invalid locality slug', async () => {
    const response = await fetch(`${api.baseUrl}/businesses?locality=no%20valido!`);
    const body = (await response.json()) as {
      error: { code: string; details: { path: string; message: string }[] };
    };

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details[0]).toEqual({
      path: 'query.locality',
      message: 'Tiene que ser el slug de una localidad, por ejemplo mantilla',
    });
  });
});
