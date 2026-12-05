import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  businessDetailFixture,
  businessListFixture,
  categoryListFixture,
  localityListFixture,
} from '@/modules/businesses/api/businesses.fixtures';
import { getBusiness, listBusinesses } from '@/modules/businesses/api/businesses.api';
import { listCategories } from '@/modules/businesses/api/categories.api';
import { listLocalities } from '@/modules/businesses/api/localities.api';
import { ApiError } from '@/shared/api/api-error';
import { cacheLife } from 'next/cache';

// Fuera de Next, 'use cache' es solo un texto y cacheLife no tiene una caché a la que hablarle.
vi.mock('next/cache', () => ({ cacheLife: vi.fn() }));

// En desarrollo y en pruebas, NEXT_PUBLIC_API_URL vale http://localhost:3000/api (config/env.ts).
const API_URL = 'http://localhost:3000/api';

function mockFetch(response: Response | Error) {
  const fetchMock = vi.fn(() =>
    response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

async function expectApiError(promise: Promise<unknown>, status: number, code: string) {
  const error = await promise.catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ status, code });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('listBusinesses', () => {
  it('asks for the page without limit and without cache', async () => {
    const fetchMock = mockFetch(json(businessListFixture({ page: 2, limit: 20 })));

    await listBusinesses({ page: 2 });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses?page=2`,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
  });

  it('asks for the first page by default', async () => {
    const fetchMock = mockFetch(json(businessListFixture({ page: 1, limit: 20 })));

    await listBusinesses();

    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/businesses?page=1`, expect.anything());
  });

  it('sends the category when there is one', async () => {
    const fetchMock = mockFetch(
      json(businessListFixture({ page: 2, limit: 20, category: 'kiosco' })),
    );

    await listBusinesses({ page: 2, category: 'kiosco' });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses?page=2&category=kiosco`,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
  });

  it('does not send the category when there is none', async () => {
    const fetchMock = mockFetch(json(businessListFixture({ page: 1, limit: 20 })));

    await listBusinesses({ page: 1, category: undefined });

    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/businesses?page=1`, expect.anything());
  });

  it('returns an empty page for a category without businesses', async () => {
    const body = businessListFixture({ page: 1, limit: 20, category: 'heladeria' });
    mockFetch(json(body));

    await expect(listBusinesses({ category: 'heladeria' })).resolves.toEqual({
      data: [],
      page: 1,
      limit: 20,
      total: 0,
    });
  });

  it('sends the search text encoded', async () => {
    const fetchMock = mockFetch(json(businessListFixture({ page: 1, limit: 20, search: 'café' })));

    await listBusinesses({ search: 'café' });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses?page=1&q=caf%C3%A9`,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
  });

  it('sends the search text with the category', async () => {
    const fetchMock = mockFetch(
      json(businessListFixture({ page: 1, limit: 20, category: 'kiosco', search: 'café' })),
    );

    await listBusinesses({ category: 'kiosco', search: 'café' });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses?page=1&category=kiosco&q=caf%C3%A9`,
      expect.anything(),
    );
  });

  it('does not send q when there is no search', async () => {
    const fetchMock = mockFetch(json(businessListFixture({ page: 1, limit: 20 })));

    await listBusinesses({ page: 1, search: undefined });

    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/businesses?page=1`, expect.anything());
  });

  it('returns a validated empty list when nothing matches the search', async () => {
    mockFetch(json(businessListFixture({ page: 1, limit: 20, search: 'zzzz' })));

    await expect(listBusinesses({ search: 'zzzz' })).resolves.toEqual({
      data: [],
      page: 1,
      limit: 20,
      total: 0,
    });
  });

  it('sends openNow=true when openNow is true', async () => {
    const fetchMock = mockFetch(json(businessListFixture({ page: 1, limit: 20, openNow: true })));

    await listBusinesses({ openNow: true });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses?page=1&openNow=true`,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
  });

  it('sends openNow=true combined with category and search', async () => {
    const fetchMock = mockFetch(
      json(
        businessListFixture({
          page: 1,
          limit: 20,
          category: 'cafeteria',
          search: 'café',
          openNow: true,
        }),
      ),
    );

    await listBusinesses({ category: 'cafeteria', search: 'café', openNow: true });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses?page=1&category=cafeteria&q=caf%C3%A9&openNow=true`,
      expect.anything(),
    );
  });

  it.each([false, undefined])('does not send openNow when it is %s', async (openNow) => {
    const fetchMock = mockFetch(json(businessListFixture({ page: 1, limit: 20 })));

    await listBusinesses({ page: 1, openNow });

    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/businesses?page=1`, expect.anything());
  });

  it('sends lat and lng when both are finite numbers', async () => {
    const fetchMock = mockFetch(json(businessListFixture({ page: 1, limit: 20 })));

    await listBusinesses({ lat: -28.761, lng: -58.859 });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses?page=1&lat=-28.761&lng=-58.859`,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
  });

  it.each([
    ['only lat', { lat: -28.761 }],
    ['only lng', { lng: -58.859 }],
    ['NaN lat', { lat: Number.NaN, lng: -58.859 }],
    ['infinite lng', { lat: -28.761, lng: Number.POSITIVE_INFINITY }],
  ])('omits both lat and lng when given %s', async (_case, coords) => {
    const fetchMock = mockFetch(json(businessListFixture({ page: 1, limit: 20 })));

    await listBusinesses({ page: 1, ...coords });

    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/businesses?page=1`, expect.anything());
  });

  it('sends locality when provided and omits it when undefined', async () => {
    const fetchMock = mockFetch(
      json(businessListFixture({ page: 1, limit: 20, locality: 'goya' })),
    );

    await listBusinesses({ locality: 'goya' });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses?page=1&locality=goya`,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
  });

  it('combines lat and lng with page, category, locality, search, and openNow', async () => {
    const fetchMock = mockFetch(json(businessListFixture({ page: 2, limit: 20 })));

    await listBusinesses({
      page: 2,
      category: 'cafeteria',
      locality: 'mantilla',
      search: 'café',
      openNow: true,
      lat: -28.761,
      lng: -58.859,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses?page=2&category=cafeteria&locality=mantilla&q=caf%C3%A9&openNow=true&lat=-28.761&lng=-58.859`,
      expect.anything(),
    );
  });

  it('parses distanceMeters and distanceFormatted from the response', async () => {
    const base = businessListFixture({ page: 1, limit: 2 });
    const body = {
      ...base,
      data: [
        { ...base.data[0], distanceMeters: 350, distanceFormatted: '350 m' },
        { ...base.data[1], distanceMeters: 1200, distanceFormatted: '1,2 km' },
      ],
    };
    mockFetch(json(body));

    await expect(listBusinesses({ lat: -28.761, lng: -58.859 })).resolves.toEqual(body);
  });

  it('returns the validated page', async () => {
    const body = businessListFixture({ page: 1, limit: 20 });
    mockFetch(json(body));

    await expect(listBusinesses()).resolves.toEqual(body);
  });

  it('throws INVALID_RESPONSE when the response does not match the contract', async () => {
    mockFetch(json({ data: [], page: 1, limit: 20 }));

    await expectApiError(listBusinesses(), 200, 'INVALID_RESPONSE');
  });

  it('throws NETWORK_ERROR when the API cannot be reached', async () => {
    mockFetch(new TypeError('fetch failed'));

    await expectApiError(listBusinesses(), 0, 'NETWORK_ERROR');
  });

  it('keeps the VALIDATION_ERROR code of a 400', async () => {
    mockFetch(
      json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Los datos enviados no son válidos',
            details: [{ path: 'query.page', message: 'Demasiado chico' }],
          },
        },
        400,
      ),
    );

    await expectApiError(listBusinesses({ page: 1 }), 400, 'VALIDATION_ERROR');
  });
});

describe('listCategories', () => {
  it('asks for every category in one page', async () => {
    const fetchMock = mockFetch(json(categoryListFixture()));

    await listCategories();

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/categories?limit=100`,
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('keeps a failure for seconds only, so it is asked again on the next visit', async () => {
    mockFetch(new TypeError('fetch failed'));

    await expectApiError(listCategories(), 0, 'NETWORK_ERROR');
    expect(cacheLife).toHaveBeenCalledWith('seconds');
    expect(cacheLife).not.toHaveBeenCalledWith('hours');
  });

  it('caches the categories for hours with cacheLife, not with fetch options', async () => {
    const fetchMock = mockFetch(json(categoryListFixture()));

    await listCategories();

    expect(cacheLife).toHaveBeenCalledWith('hours');
    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.not.objectContaining({ next: expect.anything() }),
    );
  });

  it('returns the validated categories', async () => {
    const body = categoryListFixture();
    mockFetch(json(body));

    await expect(listCategories()).resolves.toEqual(body);
  });

  it('throws INVALID_RESPONSE when the response does not match the contract', async () => {
    mockFetch(json({ data: [{ slug: 'kiosco' }], page: 1, limit: 100, total: 1 }));

    await expectApiError(listCategories(), 200, 'INVALID_RESPONSE');
  });

  it('throws NETWORK_ERROR when the API cannot be reached', async () => {
    mockFetch(new TypeError('fetch failed'));

    await expectApiError(listCategories(), 0, 'NETWORK_ERROR');
  });
});

describe('listLocalities', () => {
  it('asks for every locality in one page and caches for hours', async () => {
    const body = localityListFixture();
    const fetchMock = mockFetch(json(body));

    await expect(listLocalities()).resolves.toEqual(body);

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/localities?limit=100`,
      expect.objectContaining({ method: 'GET' }),
    );
    expect(cacheLife).toHaveBeenCalledWith('hours');
  });

  it('keeps a failure for seconds only and throws ApiError', async () => {
    mockFetch(new TypeError('fetch failed'));

    await expectApiError(listLocalities(), 0, 'NETWORK_ERROR');
    expect(cacheLife).toHaveBeenCalledWith('seconds');
    expect(cacheLife).not.toHaveBeenCalledWith('hours');
  });

  it('throws INVALID_RESPONSE when the response does not match the contract', async () => {
    mockFetch(json({ data: [{ slug: 'goya' }], page: 1, limit: 100, total: 1 }));

    await expectApiError(listLocalities(), 200, 'INVALID_RESPONSE');
  });
});

describe('getBusiness', () => {
  const espiga = businessDetailFixture('panaderia-la-espiga');
  const recreo = businessDetailFixture('kiosco-el-recreo');

  it('asks for the listing by slug without cache', async () => {
    const fetchMock = mockFetch(json(espiga));

    await getBusiness('panaderia-la-espiga');

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/businesses/panaderia-la-espiga`,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
  });

  it('encodes the slug so it cannot ask for another route', async () => {
    const fetchMock = mockFetch(json(espiga));

    await getBusiness('a/b');

    expect(fetchMock).toHaveBeenCalledWith(`${API_URL}/businesses/a%2Fb`, expect.anything());
  });

  it.each([
    ['with description', espiga],
    ['without description', recreo],
  ])('returns the validated listing %s', async (_case, body) => {
    mockFetch(json(body));

    await expect(getBusiness('cualquiera')).resolves.toEqual(body);
  });

  it('keeps the BUSINESS_NOT_FOUND code of a 404', async () => {
    mockFetch(
      json(
        {
          error: { code: 'BUSINESS_NOT_FOUND', message: 'No se encontró el negocio', details: [] },
        },
        404,
      ),
    );

    await expectApiError(getBusiness('no-existe'), 404, 'BUSINESS_NOT_FOUND');
  });

  it.each([
    ['without category', { ...espiga, category: undefined }],
    ['with a description over 80 characters', { ...espiga, description: 'a'.repeat(81) }],
    ['without status (contract before US-09)', { ...espiga, status: undefined }],
  ])('throws INVALID_RESPONSE for a listing %s', async (_case, body) => {
    mockFetch(json(body));

    await expectApiError(getBusiness('panaderia-la-espiga'), 200, 'INVALID_RESPONSE');
  });

  it('throws NETWORK_ERROR when the API cannot be reached', async () => {
    mockFetch(new TypeError('fetch failed'));

    await expectApiError(getBusiness('panaderia-la-espiga'), 0, 'NETWORK_ERROR');
  });
});
