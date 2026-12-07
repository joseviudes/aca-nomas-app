import { describe, expect, it } from 'vitest';
import { favoriteListResponseSchema } from '../../../src/modules/favorites/schemas/favorite.schema.js';
import { FavoriteService } from '../../../src/modules/favorites/services/favorite.service.js';
import { OpeningHoursService } from '../../../src/modules/opening-hours/services/opening-hours.service.js';
import { NotFoundError } from '../../../src/shared/errors/http-errors.js';
import type {
  FavoriteBusinessEntry,
  FavoritePage,
  FavoriteRecord,
  FavoriteRepository,
} from '../../../src/shared/ports/favorite.repository.js';
import { InMemoryStorageService } from '../../support/in-memory-storage.service.js';

const TIMEZONE = 'America/Argentina/Buenos_Aires';
const TUESDAY_10_AM = new Date('2026-11-17T13:00:00Z');
const SAVED_AT = new Date('2026-11-17T12:00:00.000Z');

class InMemoryFavoriteRepository implements FavoriteRepository {
  readonly saved = new Map<string, { businessId: string; businessSlug: string; createdAt: Date }>();

  constructor(
    private readonly businesses: ReadonlyMap<string, { id: string; entry: FavoriteBusinessEntry }>,
  ) {}

  findPageByUserId(
    userId: string,
    { skip, take }: { skip: number; take: number },
  ): Promise<FavoritePage> {
    const userItems = [...this.saved.entries()]
      .filter(([key]) => key.startsWith(`${userId}:`))
      .map(([, value]) => value)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map(({ businessSlug, createdAt }) => {
        const found = this.businesses.get(businessSlug);
        if (!found) throw new Error(`Unknown business ${businessSlug}`);
        return { ...found.entry, savedAt: createdAt };
      });

    return Promise.resolve({
      items: userItems.slice(skip, skip + take),
      total: userItems.length,
    });
  }

  findBusinessIdBySlug(slug: string): Promise<string | null> {
    return Promise.resolve(this.businesses.get(slug)?.id ?? null);
  }

  upsert(userId: string, businessId: string, businessSlug: string): Promise<FavoriteRecord> {
    const key = `${userId}:${businessId}`;
    const existing = this.saved.get(key);
    if (existing) {
      return Promise.resolve({
        businessSlug: existing.businessSlug,
        createdAt: existing.createdAt,
      });
    }
    const created = { businessId, businessSlug, createdAt: SAVED_AT };
    this.saved.set(key, created);
    return Promise.resolve({ businessSlug, createdAt: created.createdAt });
  }

  remove(userId: string, businessId: string): Promise<void> {
    this.saved.delete(`${userId}:${businessId}`);
    return Promise.resolve();
  }
}

const bakeryEntry: FavoriteBusinessEntry = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  photoKey: 'businesses/la-espiga.webp',
  category: { slug: 'panaderia', name: 'Panadería' },
  locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
  openingHours: {
    isPaused: false,
    closedTodayDate: null,
    shifts: [{ dayOfWeek: 2, opensAt: '07:00', closesAt: '13:00' }],
  },
  timezone: TIMEZONE,
  offersDelivery: true,
  ratingAverage: 4.5,
  ratingCount: 2,
  savedAt: SAVED_AT,
};

function setup() {
  const repository = new InMemoryFavoriteRepository(
    new Map([['panaderia-la-espiga', { id: 'biz-1', entry: bakeryEntry }]]),
  );
  const service = new FavoriteService(
    repository,
    new OpeningHoursService(() => TUESDAY_10_AM),
    new InMemoryStorageService(),
  );
  return { repository, service };
}

describe('FavoriteService', () => {
  it('adds a favorite idempotently and returns businessSlug and ISO createdAt', async () => {
    const { service } = setup();

    const first = await service.add('user-1', 'panaderia-la-espiga');
    const second = await service.add('user-1', 'panaderia-la-espiga');

    expect(first).toEqual({
      businessSlug: 'panaderia-la-espiga',
      createdAt: SAVED_AT.toISOString(),
    });
    expect(second).toEqual(first);
  });

  it('throws 404 BUSINESS_NOT_FOUND when adding a non-existent business', async () => {
    const { service } = setup();

    await expect(service.add('user-1', 'no-existe')).rejects.toMatchObject({
      statusCode: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
    await expect(service.add('user-1', 'no-existe')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('lists favorites with status, photoUrl, delivery, ratings and savedAt', async () => {
    const { service } = setup();
    await service.add('user-1', 'panaderia-la-espiga');

    const result = await service.list('user-1', { page: 1, limit: 20 });

    expect(result).toEqual({
      data: [
        {
          slug: 'panaderia-la-espiga',
          name: 'Panadería La Espiga',
          category: { slug: 'panaderia', name: 'Panadería' },
          locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
          photoUrl: 'http://storage.test/businesses/la-espiga.webp',
          status: { state: 'open', closesAt: '2026-11-17T16:00:00.000Z', nextOpeningAt: null },
          offersDelivery: true,
          ratingAverage: 4.5,
          ratingCount: 2,
          savedAt: SAVED_AT.toISOString(),
        },
      ],
      page: 1,
      limit: 20,
      total: 1,
    });
    expect(favoriteListResponseSchema.safeParse(result).success).toBe(true);
  });

  it('removes a favorite idempotently and throws 404 for unknown slug', async () => {
    const { service } = setup();
    await service.add('user-1', 'panaderia-la-espiga');

    await service.remove('user-1', 'panaderia-la-espiga');
    await expect(service.remove('user-1', 'panaderia-la-espiga')).resolves.toBeUndefined();
    expect((await service.list('user-1', { page: 1, limit: 20 })).total).toBe(0);

    await expect(service.remove('user-1', 'no-existe')).rejects.toMatchObject({
      statusCode: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
  });
});
