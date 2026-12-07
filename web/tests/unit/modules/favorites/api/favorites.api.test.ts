import { afterEach, describe, expect, it, vi } from 'vitest';
import { addFavorite, listFavorites, removeFavorite } from '@/modules/favorites/api/favorites.api';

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

const sampleFavorite = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  category: { slug: 'panaderia', name: 'Panadería' },
  locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
  photoUrl: null,
  status: { state: 'open' as const, closesAt: '2026-11-17T23:00:00.000Z', nextOpeningAt: null },
  offersDelivery: true,
  ratingAverage: 4.8,
  ratingCount: 3,
  savedAt: '2026-11-17T13:00:00.000Z',
};

describe('favorites.api', () => {
  it('lists favorites with page and limit without cache', async () => {
    const body = { data: [sampleFavorite], page: 1, limit: 100, total: 1 };
    const fetchMock = mockFetch(json(body));

    await expect(listFavorites({ page: 1, limit: 100 })).resolves.toEqual(body);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/favorites?page=1&limit=100`,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
  });

  it('adds a favorite via POST /favorites', async () => {
    const response = {
      businessSlug: 'panaderia-la-espiga',
      createdAt: '2026-11-17T13:00:00.000Z',
    };
    const fetchMock = mockFetch(json(response, 201));

    await expect(addFavorite('panaderia-la-espiga')).resolves.toEqual(response);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/favorites`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ businessSlug: 'panaderia-la-espiga' }),
      }),
    );
  });

  it('removes a favorite via DELETE /favorites/:slug encoded', async () => {
    const fetchMock = mockFetch(new Response(null, { status: 204 }));

    await expect(removeFavorite('panaderia/espiga')).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/favorites/panaderia%2Fespiga`,
      expect.objectContaining({ method: 'DELETE' }),
    );
  });
});
