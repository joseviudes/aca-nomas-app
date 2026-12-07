import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  deleteOwnBusinessReview,
  getOwnBusinessReview,
  listBusinessReviews,
  upsertBusinessReview,
} from '@/modules/businesses/api/reviews.api';
import { ApiError } from '@/shared/api/api-error';

const API_URL = 'http://localhost:3000/api';

function mockFetch(response: Response | Error) {
  const fetchMock = vi.fn(() =>
    response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const sampleReview = {
  id: 'rev-1',
  rating: 5,
  comment: 'Muy buena atención.',
  authorLabel: 've***@ejemplo.com',
  createdAt: '2026-11-17T13:00:00.000Z',
  updatedAt: '2026-11-17T13:00:00.000Z',
};

describe('reviews.api', () => {
  it('lists business reviews with pagination without cache', async () => {
    const body = {
      data: [sampleReview],
      page: 1,
      limit: 10,
      total: 1,
      ratingAverage: 5,
      ratingCount: 1,
    };
    const fetchMock = mockFetch(json(body));

    await expect(
      listBusinessReviews('panaderia-la-espiga', { page: 1, limit: 10 }),
    ).resolves.toEqual(body);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses/panaderia-la-espiga/reviews?page=1&limit=10`,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
  });

  it('upserts a review via PUT /businesses/:slug/reviews', async () => {
    const fetchMock = mockFetch(json(sampleReview));

    await expect(
      upsertBusinessReview('panaderia-la-espiga', { rating: 5, comment: 'Muy buena atención.' }),
    ).resolves.toEqual(sampleReview);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses/panaderia-la-espiga/reviews`,
      expect.objectContaining({
        method: 'PUT',
        body: JSON.stringify({ rating: 5, comment: 'Muy buena atención.' }),
      }),
    );
  });

  it('surfaces CANNOT_REVIEW_OWN_BUSINESS as ApiError', async () => {
    mockFetch(
      json(
        {
          error: {
            code: 'CANNOT_REVIEW_OWN_BUSINESS',
            message: 'No podés calificar tu propio negocio',
            details: [],
          },
        },
        403,
      ),
    );

    const error = await upsertBusinessReview('mi-negocio', { rating: 5 }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 403, code: 'CANNOT_REVIEW_OWN_BUSINESS' });
  });

  it('fetches the own review via GET /businesses/:slug/reviews/me without cache', async () => {
    const fetchMock = mockFetch(json({ review: sampleReview }));

    await expect(getOwnBusinessReview('panaderia-la-espiga')).resolves.toEqual({
      review: sampleReview,
    });
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses/panaderia-la-espiga/reviews/me`,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
  });

  it('accepts null when the authenticated user has no prior review', async () => {
    mockFetch(json({ review: null }));

    await expect(getOwnBusinessReview('panaderia-la-espiga')).resolves.toEqual({ review: null });
  });

  it('deletes own review via DELETE /businesses/:slug/reviews/me', async () => {
    const fetchMock = mockFetch(new Response(null, { status: 204 }));

    await expect(deleteOwnBusinessReview('panaderia-la-espiga')).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses/panaderia-la-espiga/reviews/me`,
      expect.objectContaining({ method: 'DELETE' }),
    );
  });
});
