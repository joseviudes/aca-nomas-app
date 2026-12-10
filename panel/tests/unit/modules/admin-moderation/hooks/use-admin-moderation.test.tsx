// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  getModerationErrorMessage,
  useAdminModeration,
  type AdminModerationAdapter,
} from '../../../../../src/modules/admin-moderation/hooks/use-admin-moderation';
import type { AdminBusinessItem } from '../../../../../src/modules/admin-moderation/schemas/admin-moderation.schema';
import { ApiError } from '../../../../../src/shared/api/api-error';

const BUSINESS_FIXTURE: AdminBusinessItem = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  description: 'Pan casero.',
  photoUrl: null,
  approvalStatus: 'pending',
  rejectionReason: null,
  createdAt: '2026-12-08T11:00:00.000Z',
  lat: -28.7506,
  lng: -58.6537,
  offersDelivery: true,
  paymentMethods: ['cash', 'transfer'],
  contactChannels: [{ type: 'whatsapp', value: '+5493794123456', isPublic: true }],
  category: { slug: 'panaderia', name: 'Panadería' },
  locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
  owner: { email: 'owner@example.com', name: 'Juan' },
};

function createAdapter(overrides: Partial<AdminModerationAdapter> = {}): AdminModerationAdapter {
  return {
    listAdminBusinesses: vi.fn().mockResolvedValue([BUSINESS_FIXTURE]),
    approveBusiness: vi.fn().mockResolvedValue({ ...BUSINESS_FIXTURE, approvalStatus: 'approved' }),
    rejectBusiness: vi.fn().mockResolvedValue({ ...BUSINESS_FIXTURE, approvalStatus: 'rejected' }),
    ...overrides,
  };
}

describe('getModerationErrorMessage', () => {
  it('maps known ApiError codes to Spanish messages and falls back cleanly', () => {
    expect(getModerationErrorMessage(ApiError.network(), 'Fallback')).toContain('conexión');
    expect(
      getModerationErrorMessage(new ApiError(404, 'BUSINESS_NOT_FOUND', 'Not found'), 'Fallback'),
    ).toBe('No encontramos ese negocio. Actualizá la lista e intentá de nuevo.');
    expect(getModerationErrorMessage(new ApiError(403, 'FORBIDDEN', 'Forbidden'), 'Fallback')).toBe(
      'No tenés permisos para moderar negocios.',
    );
    expect(
      getModerationErrorMessage(new ApiError(401, 'UNAUTHORIZED', 'Unauthorized'), 'Fallback'),
    ).toBe('Tu sesión venció. Volvé a ingresar para continuar.');
    expect(
      getModerationErrorMessage(new ApiError(400, 'VALIDATION_ERROR', 'Invalid'), 'Fallback'),
    ).toBe('Revisá el motivo ingresado e intentá de nuevo.');
    expect(
      getModerationErrorMessage(
        new ApiError(500, 'INTERNAL_ERROR', 'Detalle del servidor'),
        'Fallback',
      ),
    ).toBe('Detalle del servidor');
    expect(getModerationErrorMessage(new Error('boom'), 'Fallback')).toBe('Fallback');
  });
});

describe('useAdminModeration', () => {
  it('loads pending businesses and exposes approve/reject mutations with mapped errors', async () => {
    const adapter = createAdapter({
      approveBusiness: vi
        .fn()
        .mockRejectedValueOnce(new ApiError(404, 'BUSINESS_NOT_FOUND', 'Not found'))
        .mockResolvedValueOnce({ ...BUSINESS_FIXTURE, approvalStatus: 'approved' }),
    });

    const { result } = renderHook(() => useAdminModeration(adapter));

    await waitFor(() => {
      expect(result.current.viewState).toBe('ready');
    });
    expect(result.current.items).toEqual([BUSINESS_FIXTURE]);

    await act(async () => {
      const ok = await result.current.approve('panaderia-la-espiga');
      expect(ok).toBe(false);
    });
    expect(result.current.actionError).toBe(
      'No encontramos ese negocio. Actualizá la lista e intentá de nuevo.',
    );

    await act(async () => {
      const ok = await result.current.approve('panaderia-la-espiga');
      expect(ok).toBe(true);
    });
    expect(result.current.actionError).toBeNull();
    expect(result.current.statusMessage).toBe('Negocio aprobado y publicado.');
  });

  it('announces distinct status messages when rejecting a pending vs approved business', async () => {
    const approvedFixture: AdminBusinessItem = {
      ...BUSINESS_FIXTURE,
      slug: 'kiosco-el-sol',
      name: 'Kiosco El Sol',
      approvalStatus: 'approved',
    };
    const adapter = createAdapter({
      listAdminBusinesses: vi.fn((status) =>
        Promise.resolve(status === 'approved' ? [approvedFixture] : [BUSINESS_FIXTURE]),
      ),
    });

    const { result } = renderHook(() => useAdminModeration(adapter));

    await waitFor(() => {
      expect(result.current.viewState).toBe('ready');
    });

    await act(async () => {
      const ok = await result.current.reject('panaderia-la-espiga', 'Falta info');
      expect(ok).toBe(true);
    });
    expect(result.current.statusMessage).toBe('Solicitud rechazada.');

    act(() => {
      result.current.selectStatus('approved');
    });

    await waitFor(() => {
      expect(result.current.viewState).toBe('ready');
      expect(result.current.items[0]?.slug).toBe('kiosco-el-sol');
    });

    await act(async () => {
      const ok = await result.current.reject('kiosco-el-sol', 'Cerró');
      expect(ok).toBe(true);
    });
    expect(result.current.statusMessage).toBe('Negocio dado de baja. Se notificó al dueño.');
  });
});
