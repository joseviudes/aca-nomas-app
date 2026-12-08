// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LeafletMapProps } from '../../../../../src/shared/ui/LeafletMap';
import type {
  Category,
  LocalityOption,
  OwnerBusiness,
} from '../../../../../src/modules/businesses/schemas/business-profile.schema';
import { BusinessProfilePage } from '../../../../../src/modules/businesses/pages/BusinessProfilePage';

const mockRetryOwnerBusiness = vi.fn();
const mockSaveProfile = vi.fn();
const mockDeleteBusiness = vi.fn();
const mockReload = vi.fn();
const mockClearFeedback = vi.fn();

interface MockUseBusinessProfileReturn {
  status: 'loading' | 'ready' | 'error';
  profile: OwnerBusiness | null;
  categories: Category[];
  localities: LocalityOption[];
  loadError: string | null;
  isSaving: boolean;
  saveError: string | null;
  saveSuccess: string | null;
  isDeleting: boolean;
  deleteError: string | null;
  reload: () => void;
  saveProfile: (values: unknown) => Promise<boolean>;
  deleteBusiness: () => Promise<boolean>;
  clearFeedback: () => void;
}

let mockProfileState: MockUseBusinessProfileReturn;

vi.mock('../../../../../src/shared/ui/LeafletMap', () => ({
  LeafletMap: (props: LeafletMapProps) => (
    <div data-testid="leaflet-map-mock" role="region" aria-label={props.ariaLabel} />
  ),
}));

vi.mock('../../../../../src/modules/business-status', () => ({
  useOptionalOwnerBusinessContext: () => ({
    retry: mockRetryOwnerBusiness,
  }),
}));

vi.mock('../../../../../src/modules/businesses/hooks/use-business-profile', () => ({
  useBusinessProfile: () => mockProfileState,
}));

const OWNER_BUSINESS_FIXTURE: OwnerBusiness = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  description: 'Pan casero y facturas.',
  category: { slug: 'panaderia', name: 'Panadería' },
  locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
  photoUrl: null,
  channels: {
    whatsapp: { value: '+5493794123456', isPublic: true },
    instagram: null,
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

const CATEGORIES: Category[] = [{ slug: 'panaderia', name: 'Panadería' }];
const LOCALITIES: LocalityOption[] = [
  {
    slug: 'mantilla',
    name: 'Mantilla',
    province: 'Corrientes',
    lat: -28.7514,
    lng: -58.6531,
  },
];

beforeEach(() => {
  mockRetryOwnerBusiness.mockReset();
  mockSaveProfile.mockReset();
  mockDeleteBusiness.mockReset();
  mockReload.mockReset();
  mockClearFeedback.mockReset();

  mockProfileState = {
    status: 'ready',
    profile: OWNER_BUSINESS_FIXTURE,
    categories: CATEGORIES,
    localities: LOCALITIES,
    loadError: null,
    isSaving: false,
    saveError: null,
    saveSuccess: null,
    isDeleting: false,
    deleteError: null,
    reload: mockReload,
    saveProfile: mockSaveProfile,
    deleteBusiness: mockDeleteBusiness,
    clearFeedback: mockClearFeedback,
  };
});

afterEach(() => {
  cleanup();
});

describe('BusinessProfilePage', () => {
  it('renders soft delete confirmation flow, allows canceling, and confirms deletion calling ownerBusiness.retry()', async () => {
    mockDeleteBusiness.mockResolvedValue(true);

    render(<BusinessProfilePage />);

    expect(screen.getByRole('heading', { name: 'Dar de baja tu negocio' })).toBeTruthy();
    expect(
      screen.getByText(
        'Tu negocio dejará de aparecer en AcáNomás. Podés crear una ficha nueva cuando quieras.',
      ),
    ).toBeTruthy();

    // Abre el bloque de confirmación en línea.
    fireEvent.click(screen.getByRole('button', { name: 'Dar de baja mi negocio' }));
    expect(screen.getByText('¿Seguro que querés dar de baja Panadería La Espiga?')).toBeTruthy();

    // Cancelar vuelve al botón inicial sin llamar a deleteBusiness.
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(mockDeleteBusiness).not.toHaveBeenCalled();
    expect(screen.queryByText('¿Seguro que querés dar de baja Panadería La Espiga?')).toBeNull();

    // Confirmar llama a deleteBusiness y luego refresca el contexto del dueño.
    fireEvent.click(screen.getByRole('button', { name: 'Dar de baja mi negocio' }));
    fireEvent.click(screen.getByRole('button', { name: 'Sí, dar de baja' }));

    await waitFor(() => {
      expect(mockDeleteBusiness).toHaveBeenCalledTimes(1);
      expect(mockRetryOwnerBusiness).toHaveBeenCalledTimes(1);
    });
  });

  it('does not render soft delete section when owner has no business yet', () => {
    mockProfileState = {
      ...mockProfileState,
      profile: null,
    };

    render(<BusinessProfilePage />);

    expect(screen.queryByRole('heading', { name: 'Dar de baja tu negocio' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Dar de baja mi negocio' })).toBeNull();
  });

  it('shows deleteError alert when soft delete fails', () => {
    mockProfileState = {
      ...mockProfileState,
      deleteError: 'No pudimos conectar con el servidor. Intentá de nuevo en unos momentos.',
    };

    render(<BusinessProfilePage />);

    expect(screen.getByRole('alert').textContent).toBe(
      'No pudimos conectar con el servidor. Intentá de nuevo en unos momentos.',
    );
  });
});
