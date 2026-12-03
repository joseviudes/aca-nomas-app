// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../../src/shared/api/api-error';
import type { BusinessProfileAdapter } from '../../../../../src/modules/businesses/api/businesses.api';
import {
  CATEGORIES_FIXTURE,
  OWNER_BUSINESS_FIXTURE,
} from '../../../../../src/modules/businesses/api/businesses.fixtures';
import { useBusinessProfile } from '../../../../../src/modules/businesses/hooks/use-business-profile';
import type { BusinessProfileFormValues } from '../../../../../src/modules/businesses/schemas/business-profile.schema';

function createMockAdapter(
  overrides: Partial<BusinessProfileAdapter> = {},
): BusinessProfileAdapter {
  return {
    getMyBusiness: vi.fn().mockResolvedValue(OWNER_BUSINESS_FIXTURE),
    createBusiness: vi.fn().mockResolvedValue(OWNER_BUSINESS_FIXTURE),
    updateBusiness: vi.fn().mockResolvedValue(OWNER_BUSINESS_FIXTURE),
    listCategories: vi.fn().mockResolvedValue(CATEGORIES_FIXTURE),
    ...overrides,
  };
}

const formValues: BusinessProfileFormValues = {
  name: 'Panadería La Espiga',
  categorySlug: 'panaderia',
  description: 'Facturas recién horneadas.',
  whatsapp: '+5493794123456',
  whatsappPublic: true,
  instagram: 'panaderialaespiga',
  instagramPublic: false,
  paymentMethods: ['cash', 'transfer'],
  offersDelivery: true,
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

  it('updates an existing business profile and reports success', async () => {
    const updatedProfile = {
      ...OWNER_BUSINESS_FIXTURE,
      description: 'Facturas recién horneadas.',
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
      name: 'Panadería La Espiga',
      categorySlug: 'panaderia',
      description: 'Facturas recién horneadas.',
      contactChannels: [
        { type: 'whatsapp', value: '+5493794123456', isPublic: true },
        { type: 'instagram', value: 'panaderialaespiga', isPublic: false },
      ],
      paymentMethods: ['cash', 'transfer'],
      offersDelivery: true,
    });
    expect(result.current.saveSuccess).toBe('Guardamos los cambios de tu ficha.');
    expect(result.current.saveError).toBeNull();

    act(() => {
      result.current.clearFeedback();
    });
    expect(result.current.saveSuccess).toBeNull();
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

    expect(createBusiness).toHaveBeenCalledTimes(1);
    expect(result.current.profile).toEqual(OWNER_BUSINESS_FIXTURE);
    expect(result.current.saveSuccess).toBe('Creamos la ficha de tu negocio.');
  });

  it('sets saveError when saving fails', async () => {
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
  });

  it('ignores late responses after unmount', async () => {
    let resolveBusiness!: (value: typeof OWNER_BUSINESS_FIXTURE) => void;
    const adapter = createMockAdapter({
      getMyBusiness: vi.fn(
        () =>
          new Promise<typeof OWNER_BUSINESS_FIXTURE>((resolve) => {
            resolveBusiness = resolve;
          }),
      ),
    });

    const { unmount } = renderHook(() => useBusinessProfile(adapter));
    unmount();

    resolveBusiness(OWNER_BUSINESS_FIXTURE);
    await Promise.resolve();
  });
});
