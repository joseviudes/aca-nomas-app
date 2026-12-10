import { describe, expect, it } from 'vitest';
import {
  ownReviewResponseSchema,
  reviewItemSchema,
  reviewListResponseSchema,
} from '../../../src/modules/reviews/schemas/review.schema.js';
import { ReviewService } from '../../../src/modules/reviews/services/review.service.js';
import { toRatingSummary } from '../../../src/shared/domain/rating.js';
import { ForbiddenError, NotFoundError } from '../../../src/shared/errors/http-errors.js';
import type {
  ReviewBusinessRef,
  ReviewEntry,
  ReviewPage,
  ReviewRepository,
  UpsertReviewInput,
} from '../../../src/shared/ports/review.repository.js';

class InMemoryReviewRepository implements ReviewRepository {
  private readonly items = new Map<string, ReviewEntry & { businessId: string; userId: string }>();
  private sequence = 0;

  constructor(
    private readonly businesses: ReadonlyMap<string, ReviewBusinessRef>,
    private readonly userNames: ReadonlyMap<string, string | null>,
  ) {}

  findBusinessBySlug(slug: string): Promise<ReviewBusinessRef | null> {
    return Promise.resolve(this.businesses.get(slug) ?? null);
  }

  findByBusinessAndUser(businessId: string, userId: string): Promise<ReviewEntry | null> {
    return Promise.resolve(this.items.get(`${businessId}:${userId}`) ?? null);
  }

  findPageByBusinessId(
    businessId: string,
    { skip, take }: { skip: number; take: number },
  ): Promise<ReviewPage> {
    const all = [...this.items.values()]
      .filter((item) => item.businessId === businessId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const average =
      all.length === 0 ? null : all.reduce((sum, item) => sum + item.rating, 0) / all.length;
    const summary = toRatingSummary(average, all.length);

    return Promise.resolve({
      items: all.slice(skip, skip + take),
      total: summary.ratingCount,
      ratingAverage: summary.ratingAverage,
      ratingCount: summary.ratingCount,
    });
  }

  upsert(input: UpsertReviewInput): Promise<ReviewEntry> {
    const key = `${input.businessId}:${input.userId}`;
    const existing = this.items.get(key);
    const now = new Date(Date.UTC(2026, 10, 17, 13, 0, this.sequence++));
    const entry = existing
      ? { ...existing, rating: input.rating, comment: input.comment, updatedAt: now }
      : {
          id: `review-${this.sequence}`,
          businessId: input.businessId,
          userId: input.userId,
          rating: input.rating,
          comment: input.comment,
          authorName: this.userNames.get(input.userId) ?? null,
          createdAt: now,
          updatedAt: now,
        };
    this.items.set(key, entry);
    return Promise.resolve(entry);
  }

  remove(businessId: string, userId: string): Promise<void> {
    this.items.delete(`${businessId}:${userId}`);
    return Promise.resolve();
  }
}

function setup() {
  const repository = new InMemoryReviewRepository(
    new Map([['panaderia-la-espiga', { id: 'biz-1', ownerId: 'owner-1' }]]),
    new Map([
      ['customer-1', 'Lucía Gómez'],
      ['customer-2', null],
    ]),
  );
  return { repository, service: new ReviewService(repository) };
}

describe('ReviewService', () => {
  it('lists empty reviews with null average and 0 count', async () => {
    const { service } = setup();

    const result = await service.listByBusinessSlug('panaderia-la-espiga', { page: 1, limit: 20 });

    expect(result).toEqual({
      data: [],
      page: 1,
      limit: 20,
      total: 0,
      ratingAverage: null,
      ratingCount: 0,
    });
    expect(reviewListResponseSchema.safeParse(result).success).toBe(true);
  });

  it('creates and updates a review via upsert, normalizing blank comments to null', async () => {
    const { service } = setup();

    const created = await service.upsert('panaderia-la-espiga', 'customer-1', {
      rating: 5,
      comment: 'Excelente pan.',
    });
    expect(created).toMatchObject({
      rating: 5,
      comment: 'Excelente pan.',
      authorLabel: 'Lucía Gómez',
    });
    expect(reviewItemSchema.safeParse(created).success).toBe(true);

    const updated = await service.upsert('panaderia-la-espiga', 'customer-1', {
      rating: 4,
      comment: '   ',
    });
    expect(updated.id).toBe(created.id);
    expect(updated.rating).toBe(4);
    expect(updated.comment).toBeNull();
  });

  it('rejects reviewing own business with 403 CANNOT_REVIEW_OWN_BUSINESS', async () => {
    const { service } = setup();

    const attempt = service.upsert('panaderia-la-espiga', 'owner-1', {
      rating: 5,
      comment: 'Mi propio negocio',
    });

    await expect(attempt).rejects.toBeInstanceOf(ForbiddenError);
    await expect(attempt).rejects.toMatchObject({
      statusCode: 403,
      code: 'CANNOT_REVIEW_OWN_BUSINESS',
    });
  });

  it('throws 404 BUSINESS_NOT_FOUND for unknown slug across list, getOwn, upsert and removeOwn', async () => {
    const { service } = setup();

    await expect(
      service.listByBusinessSlug('no-existe', { page: 1, limit: 20 }),
    ).rejects.toBeInstanceOf(NotFoundError);
    await expect(service.getOwn('no-existe', 'customer-1')).rejects.toMatchObject({
      statusCode: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
    await expect(service.upsert('no-existe', 'customer-1', { rating: 5 })).rejects.toMatchObject({
      statusCode: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
    await expect(service.removeOwn('no-existe', 'customer-1')).rejects.toMatchObject({
      statusCode: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
  });

  it('returns { review: null } before voting and { review } after voting in getOwn', async () => {
    const { service } = setup();

    const before = await service.getOwn('panaderia-la-espiga', 'customer-1');
    expect(before).toEqual({ review: null });
    expect(ownReviewResponseSchema.safeParse(before).success).toBe(true);

    const created = await service.upsert('panaderia-la-espiga', 'customer-1', {
      rating: 4,
      comment: 'Muy rico',
    });
    const after = await service.getOwn('panaderia-la-espiga', 'customer-1');
    expect(after).toEqual({ review: created });
    expect(ownReviewResponseSchema.safeParse(after).success).toBe(true);
  });

  it('removes own review idempotently and updates the aggregate summary', async () => {
    const { service } = setup();
    await service.upsert('panaderia-la-espiga', 'customer-1', { rating: 5, comment: 'Genial' });
    await service.upsert('panaderia-la-espiga', 'customer-2', { rating: 4, comment: null });

    const before = await service.listByBusinessSlug('panaderia-la-espiga', { page: 1, limit: 20 });
    expect(before.ratingAverage).toBe(4.5);
    expect(before.ratingCount).toBe(2);
    expect(before.data.map((item) => item.authorLabel)).toContain('Vecino');

    await service.removeOwn('panaderia-la-espiga', 'customer-1');
    await expect(service.removeOwn('panaderia-la-espiga', 'customer-1')).resolves.toBeUndefined();

    const after = await service.listByBusinessSlug('panaderia-la-espiga', { page: 1, limit: 20 });
    expect(after.ratingAverage).toBe(4);
    expect(after.ratingCount).toBe(1);
  });
});
