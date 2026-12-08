import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../../src/shared/api/api-error';
import { MAX_PAGE_SIZE } from '../../../../../src/shared/api/contract/api-constants.generated';
import {
  createBusiness,
  deleteBusiness,
  getMyBusiness,
  listCategories,
  listLocalities,
  updateBusiness,
} from '../../../../../src/modules/businesses/api/businesses.api';
import type {
  Category,
  LocalityOption,
  OwnerBusiness,
} from '../../../../../src/modules/businesses/schemas/business-profile.schema';

const CATEGORIES_FIXTURE: Category[] = [
  { slug: 'almacen', name: 'Almacén' },
  { slug: 'panaderia', name: 'Panadería' },
];

const LOCALITIES_FIXTURE: LocalityOption[] = [
  {
    slug: 'mantilla',
    name: 'Mantilla',
    province: 'Corrientes',
    lat: -28.7514,
    lng: -58.6531,
  },
  {
    slug: 'bella-vista',
    name: 'Bella Vista',
    province: 'Corrientes',
    lat: -28.5082,
    lng: -59.0445,
  },
];

const OWNER_BUSINESS_FIXTURE: OwnerBusiness = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  description: 'Pan casero, facturas y tortas por encargo.',
  category: { slug: 'panaderia', name: 'Panadería' },
  locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
  photoUrl: null,
  channels: {
    whatsapp: { value: '+5493794123456', isPublic: true },
    instagram: { value: 'laespiga', isPublic: false },
  },
  paymentMethods: ['cash', 'transfer'],
  offersDelivery: true,
  isPaused: false,
  approvalStatus: 'approved',
  rejectionReason: null,
  lat: -28.7506,
  lng: -58.6537,
  ratingAverage: 4.5,
  ratingCount: 2,
};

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

  it('fetches localities from GET /localities with MAX_PAGE_SIZE and credentials included', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: LOCALITIES_FIXTURE,
          page: 1,
          limit: MAX_PAGE_SIZE,
          total: LOCALITIES_FIXTURE.length,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const localities = await listLocalities();

    expect(localities).toEqual(LOCALITIES_FIXTURE);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain(`/localities?page=1&limit=${MAX_PAGE_SIZE}`);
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

  it('fetches owner business from GET /me/businesses and returns the first item', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [OWNER_BUSINESS_FIXTURE],
          page: 1,
          limit: 20,
          total: 1,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const business = await getMyBusiness();

    expect(business).toEqual(OWNER_BUSINESS_FIXTURE);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/me\/businesses$/);
    expect(init.method).toBe('GET');
    expect(init.credentials).toBe('include');
  });

  it('returns null from GET /me/businesses when owner has no business yet', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            data: [],
            page: 1,
            limit: 20,
            total: 0,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    await expect(getMyBusiness()).resolves.toBeNull();
  });

  it('creates a business via POST /businesses and validates the response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(OWNER_BUSINESS_FIXTURE), {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const body = {
      name: 'Panadería La Espiga',
      categorySlug: 'panaderia',
      description: 'Pan casero, facturas y tortas por encargo.',
      channels: {
        whatsapp: { value: '+5493794123456', isPublic: true },
        instagram: { value: 'laespiga', isPublic: false },
      },
      paymentMethods: ['cash', 'transfer'] as ('cash' | 'transfer')[],
      offersDelivery: true,
    };

    const created = await createBusiness(body);

    expect(created).toEqual(OWNER_BUSINESS_FIXTURE);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/businesses$/);
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    expect(JSON.parse(String(init.body))).toEqual(body);
  });

  it('propagates 409 BUSINESS_ALREADY_EXISTS from POST /businesses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: 'BUSINESS_ALREADY_EXISTS',
              message: 'Ya tenés un negocio cargado',
              details: [],
            },
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    await expect(
      createBusiness({
        name: 'Panadería La Espiga',
        categorySlug: 'panaderia',
        paymentMethods: [],
        offersDelivery: false,
      }),
    ).rejects.toMatchObject({
      status: 409,
      code: 'BUSINESS_ALREADY_EXISTS',
    });
  });

  it('updates a business via PATCH /businesses/:slug with partial body including null channel deletion', async () => {
    const updatedFixture: OwnerBusiness = {
      ...OWNER_BUSINESS_FIXTURE,
      description: null,
      channels: {
        whatsapp: OWNER_BUSINESS_FIXTURE.channels.whatsapp,
        instagram: null,
      },
      lat: null,
      lng: null,
    };
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(updatedFixture), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const patch = {
      description: null,
      channels: { instagram: null },
      lat: null,
      lng: null,
    };

    const updated = await updateBusiness('panaderia-la-espiga', patch);

    expect(updated).toEqual(updatedFixture);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/businesses\/panaderia-la-espiga$/);
    expect(init.method).toBe('PATCH');
    expect(init.credentials).toBe('include');
    expect(JSON.parse(String(init.body))).toEqual(patch);
  });

  it('propagates 403 FORBIDDEN and 404 BUSINESS_NOT_FOUND from PATCH /businesses/:slug', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: 'FORBIDDEN',
              message: 'El negocio es de otro dueño',
              details: [],
            },
          }),
          { status: 403, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    const forbiddenError = await updateBusiness('otro-negocio', { name: 'Otro' }).catch(
      (error: unknown) => error,
    );
    expect(forbiddenError).toBeInstanceOf(ApiError);
    expect(forbiddenError).toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: 'BUSINESS_NOT_FOUND',
              message: 'No se encontró el negocio',
              details: [],
            },
          }),
          { status: 404, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    await expect(updateBusiness('no-existe', { name: 'Otro' })).rejects.toMatchObject({
      status: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
  });

  it('deletes a business via DELETE /businesses/:slug with credentials included', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(deleteBusiness('panaderia-la-espiga')).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/businesses\/panaderia-la-espiga$/);
    expect(init.method).toBe('DELETE');
    expect(init.credentials).toBe('include');
  });

  it('propagates errors from DELETE /businesses/:slug', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: 'BUSINESS_NOT_FOUND',
              message: 'No se encontró el negocio',
              details: [],
            },
          }),
          { status: 404, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    await expect(deleteBusiness('no-existe')).rejects.toMatchObject({
      status: 404,
      code: 'BUSINESS_NOT_FOUND',
    });
  });
});
