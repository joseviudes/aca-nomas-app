import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { LocalityController } from '../../src/modules/localities/controllers/locality.controller.js';
import { localityListResponseSchema } from '../../src/modules/localities/schemas/locality.schema.js';
import { LocalityService } from '../../src/modules/localities/services/locality.service.js';
import { toOffset, type PaginationQuery } from '../../src/shared/pagination/pagination.js';
import type {
  LocalityEntry,
  LocalityPage,
  LocalityRepository,
} from '../../src/shared/ports/locality.repository.js';

class InMemoryLocalityRepository implements LocalityRepository {
  constructor(private readonly entries: LocalityEntry[]) {}

  findPage(pagination: PaginationQuery): Promise<LocalityPage> {
    const offset = toOffset(pagination);
    return Promise.resolve({
      items: this.entries.slice(offset, offset + pagination.limit),
      total: this.entries.length,
    });
  }
}

const LOCALITIES: LocalityEntry[] = [
  {
    slug: 'bella-vista',
    name: 'Bella Vista',
    province: 'Corrientes',
    latitude: -28.5082,
    longitude: -59.0445,
    businessCount: 3,
  },
  {
    slug: 'corrientes-capital',
    name: 'Corrientes Capital',
    province: 'Corrientes',
    latitude: -27.4692,
    longitude: -58.8306,
    businessCount: 4,
  },
  {
    slug: 'goya',
    name: 'Goya',
    province: 'Corrientes',
    latitude: -29.1444,
    longitude: -59.265,
    businessCount: 2,
  },
  {
    slug: 'mantilla',
    name: 'Mantilla',
    province: 'Corrientes',
    latitude: -28.7514,
    longitude: -58.6531,
    businessCount: 9,
  },
];

async function startApi(entries: LocalityEntry[]) {
  const controller = new LocalityController(
    new LocalityService(new InMemoryLocalityRepository(entries)),
  );
  const server: Server = createApp({ apiDocs: false, localityController: controller }).listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  return {
    baseUrl,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

describe('GET /api/localities', () => {
  let api: Awaited<ReturnType<typeof startApi>>;

  beforeEach(async () => {
    api = await startApi(LOCALITIES);
  });

  afterEach(() => api.close());

  it('returns paginated localities matching the OpenAPI contract', async () => {
    const response = await fetch(`${api.baseUrl}/localities`);
    const body: unknown = await response.json();

    expect(response.status).toBe(200);
    const parsed = localityListResponseSchema.parse(body);
    expect(parsed.total).toBe(4);
    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(20);
    expect(parsed.data[0]).toEqual({
      slug: 'bella-vista',
      name: 'Bella Vista',
      province: 'Corrientes',
      lat: -28.5082,
      lng: -59.0445,
      businessCount: 3,
    });
  });

  it('supports page and limit query params', async () => {
    const response = await fetch(`${api.baseUrl}/localities?page=2&limit=2`);
    const body = localityListResponseSchema.parse(await response.json());

    expect(response.status).toBe(200);
    expect(body.data.map(({ slug }) => slug)).toEqual(['goya', 'mantilla']);
    expect(body).toMatchObject({ page: 2, limit: 2, total: 4 });
  });

  it('returns 400 VALIDATION_ERROR when limit exceeds the maximum', async () => {
    const response = await fetch(`${api.baseUrl}/localities?limit=500`);
    const body = (await response.json()) as {
      error: { code: string; details: { path: string }[] };
    };

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details[0]?.path).toBe('query.limit');
  });
});
