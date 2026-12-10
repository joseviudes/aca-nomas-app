// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../../src/shared/api/api-error';
import type { BusinessProfileAdapter } from '../../../../../src/modules/businesses/api/businesses.api';
import { useBusinessProfile } from '../../../../../src/modules/businesses/hooks/use-business-profile';
import type {
  BusinessProfileFormValues,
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
    instagram: { value: 'panaderialaespiga', isPublic: true },
  },
  paymentMethods: ['cash', 'transfer', 'mercado_pago'],
  offersDelivery: true,
  isPaused: false,
  approvalStatus: 'approved',
  rejectionReason: null,
  lat: -28.7506,
  lng: -58.6537,
  ratingAverage: 4.5,
  ratingCount: 2,
};

function createMockAdapter(
  overrides: Partial<BusinessProfileAdapter> = {},
): BusinessProfileAdapter {
  return {
    getMyBusiness: vi.fn().mockResolvedValue(OWNER_BUSINESS_FIXTURE),
    createBusiness: vi.fn().mockResolvedValue(OWNER_BUSINESS_FIXTURE),
    updateBusiness: vi.fn().mockResolvedValue(OWNER_BUSINESS_FIXTURE),
    deleteBusiness: vi.fn().mockResolvedValue(undefined),
    listCategories: vi.fn().mockResolvedValue(CATEGORIES_FIXTURE),
    listLocalities: vi.fn().mockResolvedValue(LOCALITIES_FIXTURE),
    ...overrides,
  };
}

const formValues: BusinessProfileFormValues = {
  name: 'Panadería La Espiga',
  categorySlug: 'panaderia',
  localitySlug: 'mantilla',
  description: 'Facturas recién horneadas.',
  whatsapp: '+5493794123456',
  whatsappPublic: true,
  instagram: 'panaderialaespiga',
  instagramPublic: false,
  paymentMethods: ['cash', 'transfer'],
  offersDelivery: true,
  lat: -28.7506,
  lng: -58.6537,
};

describe('useBusinessProfile', () => {
  it('loads profile and categories in parallel and transitions from loading to ready', async () => {
    const adapter = createMockAdapter();
    const { result } = renderHook(() => useBusinessProfile(adapter));

    expect(result.current.status).toBe('loading');

    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    expect(result.current.profile).toEqual(OWNER_BUSINESS_FIXTURE);
    expect(result.current.categories).toEqual(CATEGORIES_FIXTURE);
    expect(result.current.localities).toEqual(LOCALITIES_FIXTURE);
    expect(result.current.loadError).toBeNull();
  });

  it('handles load errors and recovers on reload', async () => {
    const getMyBusiness = vi
      .fn()
      .mockRejectedValueOnce(ApiError.network())
      .mockResolvedValueOnce(OWNER_BUSINESS_FIXTURE);
    const adapter = createMockAdapter({ getMyBusiness });

    const { result } = renderHook(() => useBusinessProfile(adapter));

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
    expect(result.current.loadError).toContain('conectar');

    act(() => {
      result.current.reload();
    });

    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });
    expect(result.current.loadError).toBeNull();
    expect(result.current.profile).toEqual(OWNER_BUSINESS_FIXTURE);
  });

  it('sends only changed fields to updateBusiness and reports success', async () => {
    const updatedProfile: OwnerBusiness = {
      ...OWNER_BUSINESS_FIXTURE,
      description: 'Facturas recién horneadas.',
      channels: {
        ...OWNER_BUSINESS_FIXTURE.channels,
        instagram: { value: 'panaderialaespiga', isPublic: false },
      },
      paymentMethods: ['cash', 'transfer'],
    };
    const updateBusiness = vi.fn().mockResolvedValue(updatedProfile);
    const adapter = createMockAdapter({ updateBusiness });

    const { result } = renderHook(() => useBusinessProfile(adapter));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    let saved = false;
    await act(async () => {
      saved = await result.current.saveProfile(formValues);
    });

    expect(saved).toBe(true);
    expect(updateBusiness).toHaveBeenCalledWith(OWNER_BUSINESS_FIXTURE.slug, {
      description: 'Facturas recién horneadas.',
      channels: {
        instagram: { value: 'panaderialaespiga', isPublic: false },
      },
      paymentMethods: ['cash', 'transfer'],
    });
    expect(result.current.saveSuccess).toBe('Guardamos los cambios de tu ficha.');
    expect(result.current.saveError).toBeNull();

    act(() => {
      result.current.clearFeedback();
    });
    expect(result.current.saveSuccess).toBeNull();
  });

  it('skips PATCH request when no fields changed', async () => {
    const updateBusiness = vi.fn();
    const adapter = createMockAdapter({ updateBusiness });

    const { result } = renderHook(() => useBusinessProfile(adapter));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    let saved = false;
    await act(async () => {
      saved = await result.current.saveProfile({
        name: OWNER_BUSINESS_FIXTURE.name,
        categorySlug: OWNER_BUSINESS_FIXTURE.category.slug,
        localitySlug: OWNER_BUSINESS_FIXTURE.locality.slug,
        description: OWNER_BUSINESS_FIXTURE.description ?? '',
        whatsapp: OWNER_BUSINESS_FIXTURE.channels.whatsapp?.value ?? '',
        whatsappPublic: OWNER_BUSINESS_FIXTURE.channels.whatsapp?.isPublic ?? true,
        instagram: OWNER_BUSINESS_FIXTURE.channels.instagram?.value ?? '',
        instagramPublic: OWNER_BUSINESS_FIXTURE.channels.instagram?.isPublic ?? true,
        paymentMethods: [...OWNER_BUSINESS_FIXTURE.paymentMethods],
        offersDelivery: OWNER_BUSINESS_FIXTURE.offersDelivery,
        lat: OWNER_BUSINESS_FIXTURE.lat,
        lng: OWNER_BUSINESS_FIXTURE.lng,
      });
    });

    expect(saved).toBe(true);
    expect(updateBusiness).not.toHaveBeenCalled();
    expect(result.current.saveSuccess).toBe('No hay cambios para guardar.');
  });

  it('creates a new business profile when profile is null', async () => {
    const createBusiness = vi.fn().mockResolvedValue(OWNER_BUSINESS_FIXTURE);
    const adapter = createMockAdapter({
      getMyBusiness: vi.fn().mockResolvedValue(null),
      createBusiness,
    });

    const { result } = renderHook(() => useBusinessProfile(adapter));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    expect(result.current.profile).toBeNull();

    await act(async () => {
      await result.current.saveProfile(formValues);
    });

    expect(createBusiness).toHaveBeenCalledWith({
      name: 'Panadería La Espiga',
      categorySlug: 'panaderia',
      localitySlug: 'mantilla',
      description: 'Facturas recién horneadas.',
      channels: {
        whatsapp: { value: '+5493794123456', isPublic: true },
        instagram: { value: 'panaderialaespiga', isPublic: false },
      },
      paymentMethods: ['cash', 'transfer'],
      offersDelivery: true,
      lat: -28.7506,
      lng: -58.6537,
    });
    expect(result.current.profile).toEqual(OWNER_BUSINESS_FIXTURE);
    expect(result.current.saveSuccess).toBe('Creamos la ficha de tu negocio.');
  });

  it('sets saveError when saving fails with FORBIDDEN or BUSINESS_ALREADY_EXISTS', async () => {
    const updateBusiness = vi.fn().mockRejectedValue(new ApiError(403, 'FORBIDDEN', 'Sin permiso'));
    const adapter = createMockAdapter({ updateBusiness });

    const { result } = renderHook(() => useBusinessProfile(adapter));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    let saved = true;
    await act(async () => {
      saved = await result.current.saveProfile(formValues);
    });

    expect(saved).toBe(false);
    expect(result.current.saveError).toContain('permiso');
    expect(result.current.saveSuccess).toBeNull();

    const createBusiness = vi
      .fn()
      .mockRejectedValue(new ApiError(409, 'BUSINESS_ALREADY_EXISTS', 'Ya existe'));
    const createAdapter = createMockAdapter({
      getMyBusiness: vi.fn().mockResolvedValue(null),
      createBusiness,
    });

    const { result: createResult } = renderHook(() => useBusinessProfile(createAdapter));
    await waitFor(() => expect(createResult.current.status).toBe('ready'));

    await act(async () => {
      saved = await createResult.current.saveProfile(formValues);
    });

    expect(saved).toBe(false);
    expect(createResult.current.saveError).toContain('ficha creada');
  });

  it('ignores late responses after unmount', async () => {
    let resolveBusiness!: (value: OwnerBusiness) => void;
    const adapter = createMockAdapter({
      getMyBusiness: vi.fn(
        () =>
          new Promise<OwnerBusiness>((resolve) => {
            resolveBusiness = resolve;
          }),
      ),
    });

    const { unmount } = renderHook(() => useBusinessProfile(adapter));
    unmount();

    resolveBusiness(OWNER_BUSINESS_FIXTURE);
    await Promise.resolve();
  });

  it('deletes the current business, resets profile to null, and reports success', async () => {
    const deleteBusiness = vi.fn().mockResolvedValue(undefined);
    const adapter = createMockAdapter({ deleteBusiness });

    const { result } = renderHook(() => useBusinessProfile(adapter));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    let deleted = false;
    await act(async () => {
      deleted = await result.current.deleteBusiness();
    });

    expect(deleted).toBe(true);
    expect(deleteBusiness).toHaveBeenCalledWith(OWNER_BUSINESS_FIXTURE.slug);
    expect(result.current.profile).toBeNull();
    expect(result.current.deleteError).toBeNull();
    expect(result.current.saveError).toBeNull();
    expect(result.current.saveSuccess).toBe(
      'Tu negocio fue dado de baja. Podés crear una ficha nueva cuando quieras.',
    );
  });

  it('sets deleteError when deleteBusiness fails and preserves profile', async () => {
    const deleteBusiness = vi.fn().mockRejectedValue(new ApiError(403, 'FORBIDDEN', 'Sin permiso'));
    const adapter = createMockAdapter({ deleteBusiness });

    const { result } = renderHook(() => useBusinessProfile(adapter));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    let deleted = true;
    await act(async () => {
      deleted = await result.current.deleteBusiness();
    });

    expect(deleted).toBe(false);
    expect(result.current.profile).toEqual(OWNER_BUSINESS_FIXTURE);
    expect(result.current.deleteError).toContain('permiso');
  });

  it('returns false without calling adapter when deleteBusiness is called with no profile', async () => {
    const deleteBusiness = vi.fn();
    const adapter = createMockAdapter({
      getMyBusiness: vi.fn().mockResolvedValue(null),
      deleteBusiness,
    });

    const { result } = renderHook(() => useBusinessProfile(adapter));
    await waitFor(() => expect(result.current.status).toBe('ready'));

    let deleted = true;
    await act(async () => {
      deleted = await result.current.deleteBusiness();
    });

    expect(deleted).toBe(false);
    expect(deleteBusiness).not.toHaveBeenCalled();
  });
});
