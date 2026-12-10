import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../../src/app.js';
import { JwtTokenService } from '../../../src/infrastructure/auth/jwt-token.service.js';
import { ReviewController } from '../../../src/modules/reviews/controllers/review.controller.js';
import {
  ownReviewResponseSchema,
  reviewItemSchema,
  reviewListResponseSchema,
} from '../../../src/modules/reviews/schemas/review.schema.js';
import { ReviewService } from '../../../src/modules/reviews/services/review.service.js';
import { toRatingSummary } from '../../../src/shared/domain/rating.js';
import { SessionCookie } from '../../../src/shared/http/session-cookie.js';
import { createRequireAuth } from '../../../src/shared/middlewares/require-auth.js';
import type {
  ReviewBusinessRef,
  ReviewEntry,
  ReviewPage,
  ReviewRepository,
  UpsertReviewInput,
} from '../../../src/shared/ports/review.repository.js';

const SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';

interface ErrorBody {
  error: { code: string; message: string; details: unknown[] };
}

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

    const avg =
      all.length === 0 ? null : all.reduce((sum, item) => sum + item.rating, 0) / all.length;
    const summary = toRatingSummary(avg, all.length);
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
          id: `0195f1c2-0000-7000-8000-00000000000${this.sequence}`,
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

async function startApi() {
  const repository = new InMemoryReviewRepository(
    new Map([['panaderia-la-espiga', { id: 'biz-1', ownerId: 'owner-1' }]]),
    new Map([
      ['customer-1', 'Lucía Gómez'],
      ['customer-2', null],
      ['owner-1', 'Dueño Uno'],
    ]),
  );
  const tokens = new JwtTokenService(SECRET, 60);
  const sessionCookie = new SessionCookie({ secure: false, sameSite: 'lax', maxAgeMs: 60_000 });
  const reviewController = new ReviewController(new ReviewService(repository));
  const server: Server = createApp({
    apiDocs: false,
    reviewController,
    requireAuth: createRequireAuth(sessionCookie, tokens),
  }).listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;

  const asUser = (id: string, role: 'owner' | 'customer' = 'customer') =>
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
    asUser,
    send,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

describe('/api/businesses/:slug/reviews routes', () => {
  let api: Awaited<ReturnType<typeof startApi>>;

  beforeEach(async () => {
    api = await startApi();
  });

  afterEach(() => api.close());

  it('lists reviews publicly without authentication showing user name or Vecino without exposing emails', async () => {
    const emptyResponse = await api.send('GET', '/businesses/panaderia-la-espiga/reviews');
    expect(emptyResponse.status).toBe(200);
    expect(reviewListResponseSchema.parse(await emptyResponse.json())).toEqual({
      data: [],
      page: 1,
      limit: 20,
      total: 0,
      ratingAverage: null,
      ratingCount: 0,
    });

    await api.send('PUT', '/businesses/panaderia-la-espiga/reviews', {
      cookie: api.asUser('customer-1'),
      body: { rating: 5, comment: 'Excelente pan.' },
    });
    await api.send('PUT', '/businesses/panaderia-la-espiga/reviews', {
      cookie: api.asUser('customer-2'),
      body: { rating: 4, comment: 'Muy bueno.' },
    });

    const publicResponse = await api.send('GET', '/businesses/panaderia-la-espiga/reviews');
    const text = await publicResponse.text();
    const parsed = reviewListResponseSchema.parse(JSON.parse(text));

    expect(publicResponse.status).toBe(200);
    expect(parsed.ratingAverage).toBe(4.5);
    expect(parsed.ratingCount).toBe(2);
    expect(parsed.data.map((item) => item.authorLabel)).toEqual(['Vecino', 'Lucía Gómez']);
    expect(text).not.toContain('@');
  });

  it('returns 401 without session, 404 for unknown slug, null before voting, and the own review after voting on GET /reviews/me', async () => {
    expect((await api.send('GET', '/businesses/panaderia-la-espiga/reviews/me')).status).toBe(401);

    const cookie = api.asUser('customer-1');
    const missingBusiness = await api.send('GET', '/businesses/no-existe/reviews/me', { cookie });
    expect(missingBusiness.status).toBe(404);
    expect(((await missingBusiness.json()) as ErrorBody).error.code).toBe('BUSINESS_NOT_FOUND');

    const beforeRes = await api.send('GET', '/businesses/panaderia-la-espiga/reviews/me', {
      cookie,
    });
    expect(beforeRes.status).toBe(200);
    expect(ownReviewResponseSchema.parse(await beforeRes.json())).toEqual({ review: null });

    const putRes = await api.send('PUT', '/businesses/panaderia-la-espiga/reviews', {
      cookie,
      body: { rating: 4, comment: 'Excelente' },
    });
    const saved = reviewItemSchema.parse(await putRes.json());

    const afterRes = await api.send('GET', '/businesses/panaderia-la-espiga/reviews/me', {
      cookie,
    });
    expect(afterRes.status).toBe(200);
    expect(ownReviewResponseSchema.parse(await afterRes.json())).toEqual({ review: saved });
  });

  it('requires auth for PUT and DELETE, supports upsert, and deletes idempotently', async () => {
    expect(
      (
        await api.send('PUT', '/businesses/panaderia-la-espiga/reviews', {
          body: { rating: 5 },
        })
      ).status,
    ).toBe(401);
    expect((await api.send('DELETE', '/businesses/panaderia-la-espiga/reviews/me')).status).toBe(
      401,
    );

    const cookie = api.asUser('customer-1');
    const createRes = await api.send('PUT', '/businesses/panaderia-la-espiga/reviews', {
      cookie,
      body: { rating: 5, comment: 'Muy bueno' },
    });
    expect(createRes.status).toBe(200);
    const created = reviewItemSchema.parse(await createRes.json());

    const updateRes = await api.send('PUT', '/businesses/panaderia-la-espiga/reviews', {
      cookie,
      body: { rating: 3, comment: '   ' },
    });
    expect(updateRes.status).toBe(200);
    const updated = reviewItemSchema.parse(await updateRes.json());
    expect(updated.id).toBe(created.id);
    expect(updated.rating).toBe(3);
    expect(updated.comment).toBeNull();

    const del1 = await api.send('DELETE', '/businesses/panaderia-la-espiga/reviews/me', {
      cookie,
    });
    expect(del1.status).toBe(204);

    const del2 = await api.send('DELETE', '/businesses/panaderia-la-espiga/reviews/me', {
      cookie,
    });
    expect(del2.status).toBe(204);
  });

  it('forbids the business owner from reviewing their own business (403 CANNOT_REVIEW_OWN_BUSINESS)', async () => {
    const response = await api.send('PUT', '/businesses/panaderia-la-espiga/reviews', {
      cookie: api.asUser('owner-1', 'owner'),
      body: { rating: 5, comment: 'Auto reseña' },
    });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(403);
    expect(body.error.code).toBe('CANNOT_REVIEW_OWN_BUSINESS');
  });

  it('returns 404 BUSINESS_NOT_FOUND for unknown slug across GET, PUT and DELETE', async () => {
    const cookie = api.asUser('customer-1');

    expect((await api.send('GET', '/businesses/no-existe/reviews')).status).toBe(404);
    expect(
      (
        await api.send('PUT', '/businesses/no-existe/reviews', {
          cookie,
          body: { rating: 4 },
        })
      ).status,
    ).toBe(404);
    expect((await api.send('DELETE', '/businesses/no-existe/reviews/me', { cookie })).status).toBe(
      404,
    );
  });

  it.each([{ rating: 0 }, { rating: 6 }, { rating: 3.5 }, { rating: 5, comment: 'a'.repeat(501) }])(
    'returns 400 VALIDATION_ERROR for invalid body %o',
    async (body) => {
      const response = await api.send('PUT', '/businesses/panaderia-la-espiga/reviews', {
        cookie: api.asUser('customer-1'),
        body,
      });
      const payload = (await response.json()) as ErrorBody;

      expect(response.status).toBe(400);
      expect(payload.error.code).toBe('VALIDATION_ERROR');
    },
  );
});
