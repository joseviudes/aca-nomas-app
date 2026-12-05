import { describe, expect, it } from 'vitest';
import { localityListResponseSchema } from '../../../src/modules/localities/schemas/locality.schema.js';
import { LocalityService } from '../../../src/modules/localities/services/locality.service.js';
import { toOffset, type PaginationQuery } from '../../../src/shared/pagination/pagination.js';
import type {
  LocalityEntry,
  LocalityPage,
  LocalityRepository,
} from '../../../src/shared/ports/locality.repository.js';

class InMemoryLocalityRepository implements LocalityRepository {
  lastPagination: PaginationQuery | undefined;

  constructor(private readonly entries: LocalityEntry[]) {}

  findPage(pagination: PaginationQuery): Promise<LocalityPage> {
    this.lastPagination = pagination;
    const offset = toOffset(pagination);
    return Promise.resolve({
      items: this.entries.slice(offset, offset + pagination.limit),
      total: this.entries.length,
    });
  }
}

const SAMPLE_LOCALITIES: LocalityEntry[] = [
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

describe('LocalityService.list', () => {
  it('maps latitude/longitude to lat/lng and returns a contract-compliant page', async () => {
    const repository = new InMemoryLocalityRepository(SAMPLE_LOCALITIES);
    const service = new LocalityService(repository);

    const result = await service.list({ page: 1, limit: 20 });

    expect(repository.lastPagination).toEqual({ page: 1, limit: 20 });
    expect(result).toEqual({
      data: [
        {
          slug: 'bella-vista',
          name: 'Bella Vista',
          province: 'Corrientes',
          lat: -28.5082,
          lng: -59.0445,
          businessCount: 3,
        },
        {
          slug: 'corrientes-capital',
          name: 'Corrientes Capital',
          province: 'Corrientes',
          lat: -27.4692,
          lng: -58.8306,
          businessCount: 4,
        },
        {
          slug: 'goya',
          name: 'Goya',
          province: 'Corrientes',
          lat: -29.1444,
          lng: -59.265,
          businessCount: 2,
        },
        {
          slug: 'mantilla',
          name: 'Mantilla',
          province: 'Corrientes',
          lat: -28.7514,
          lng: -58.6531,
          businessCount: 9,
        },
      ],
      page: 1,
      limit: 20,
      total: 4,
    });
    expect(localityListResponseSchema.safeParse(result).success).toBe(true);
  });

  it('paginates results and keeps the full total across pages', async () => {
    const service = new LocalityService(new InMemoryLocalityRepository(SAMPLE_LOCALITIES));

    const result = await service.list({ page: 2, limit: 2 });

    expect(result.data.map(({ slug }) => slug)).toEqual(['goya', 'mantilla']);
    expect(result).toMatchObject({ page: 2, limit: 2, total: 4 });
  });

  it('returns an empty page when page is out of range', async () => {
    const service = new LocalityService(new InMemoryLocalityRepository(SAMPLE_LOCALITIES));

    const result = await service.list({ page: 5, limit: 20 });

    expect(result).toEqual({ data: [], page: 5, limit: 20, total: 4 });
  });

  it('propagates repository errors instead of returning an empty list', async () => {
    const failure = new Error('base caída');
    const failingRepository: LocalityRepository = {
      findPage: () => Promise.reject(failure),
    };
    const service = new LocalityService(failingRepository);

    await expect(service.list({ page: 1, limit: 20 })).rejects.toBe(failure);
  });
});
