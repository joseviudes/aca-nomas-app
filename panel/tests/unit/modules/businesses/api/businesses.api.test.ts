import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../../src/shared/api/api-error';
import { MAX_PAGE_SIZE } from '../../../../../src/shared/api/contract/api-constants.generated';
import {
  createFixtureBusinessProfileAdapter,
  listCategories,
} from '../../../../../src/modules/businesses/api/businesses.api';
import {
  CATEGORIES_FIXTURE,
  OWNER_BUSINESS_FIXTURE,
} from '../../../../../src/modules/businesses/api/businesses.fixtures';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('businesses.api', () => {
  it('fetches categories from GET /categories with MAX_PAGE_SIZE and credentials included', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: CATEGORIES_FIXTURE,
          page: 1,
          limit: MAX_PAGE_SIZE,
          total: CATEGORIES_FIXTURE.length,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const categories = await listCategories();

    expect(categories).toEqual(CATEGORIES_FIXTURE);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain(`/categories?page=1&limit=${MAX_PAGE_SIZE}`);
    expect(init.method).toBe('GET');
    expect(init.credentials).toBe('include');
  });

  it('throws ApiError INVALID_RESPONSE when /categories returns an invalid shape', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ wrong: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    await expect(listCategories()).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it('throws ApiError NETWORK_ERROR when fetch fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));

    await expect(listCategories()).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    });
  });

  it('reads, creates, and updates profiles in memory with fixture adapter', async () => {
    const adapter = createFixtureBusinessProfileAdapter(null, async () => CATEGORIES_FIXTURE);

    expect(await adapter.getMyBusiness()).toBeNull();
    expect(await adapter.listCategories()).toEqual(CATEGORIES_FIXTURE);

    const created = await adapter.createBusiness({
      name: 'Café Río',
      categorySlug: 'cafeteria',
      description: 'Café de especialidad',
      contactChannels: [{ type: 'instagram', value: 'caferio', isPublic: true }],
      paymentMethods: ['cash'],
      offersDelivery: false,
    });

    expect(created.slug).toBe('cafe-rio');
    expect(await adapter.getMyBusiness()).toEqual(created);

    const updated = await adapter.updateBusiness(created.slug, {
      name: 'Café Río Renovado',
      categorySlug: 'cafeteria',
      description: null,
      contactChannels: [],
      paymentMethods: ['cash', 'mercado_pago'],
      offersDelivery: true,
    });

    expect(updated.slug).toBe('cafe-rio');
    expect(updated.name).toBe('Café Río Renovado');
    expect(updated.offersDelivery).toBe(true);
  });

  it('throws BUSINESS_NOT_FOUND when updating a missing or mismatched slug', async () => {
    const adapter = createFixtureBusinessProfileAdapter(
      OWNER_BUSINESS_FIXTURE,
      async () => CATEGORIES_FIXTURE,
    );

    await expect(
      adapter.updateBusiness('otro-negocio', {
        name: 'Otro',
        categorySlug: 'kiosco',
        description: null,
        contactChannels: [],
        paymentMethods: [],
        offersDelivery: false,
      }),
    ).rejects.toEqual(expect.any(ApiError));

    await expect(
      adapter.updateBusiness('otro-negocio', {
        name: 'Otro',
        categorySlug: 'kiosco',
        description: null,
        contactChannels: [],
        paymentMethods: [],
        offersDelivery: false,
      }),
    ).rejects.toMatchObject({ code: 'BUSINESS_NOT_FOUND', status: 404 });
  });
});
