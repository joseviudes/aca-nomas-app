// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  businessListFixture,
  categoryListFixture,
  localityListFixture,
} from '@/modules/businesses/api/businesses.fixtures';
import { BusinessListUiProvider } from '@/modules/businesses/components/BusinessListUiProvider';
import type {
  LocatedBusinessListState,
  UseLocatedBusinessListParams,
} from '@/modules/businesses/hooks/use-located-business-list';
import type { VisitorLocationState } from '@/modules/businesses/hooks/use-visitor-location';
import { BusinessListClient } from '@/modules/businesses/pages/BusinessListClient';
import type { LeafletMapProps } from '@/shared/ui/LeafletMap';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

const defaultVisitorLocation = (): VisitorLocationState => ({
  status: 'denied',
  coords: null,
  isRetrying: false,
  wasRetriedAfterDenial: false,
  requestLocation: vi.fn(),
});

const useVisitorLocationMock = vi.fn<() => VisitorLocationState>(defaultVisitorLocation);

const useLocatedBusinessListMock = vi.fn<
  (params: UseLocatedBusinessListParams) => LocatedBusinessListState
>(({ initialResult }) => ({
  result: initialResult,
  isUpdating: false,
  hasLocatedResult: false,
}));

vi.mock('@/modules/businesses/hooks/use-visitor-location', () => ({
  useVisitorLocation: () => useVisitorLocationMock(),
}));

vi.mock('@/modules/businesses/hooks/use-located-business-list', () => ({
  useLocatedBusinessList: (params: UseLocatedBusinessListParams) =>
    useLocatedBusinessListMock(params),
}));

vi.mock('next/dynamic', () => ({
  default: () =>
    function MockLeafletMap(props: LeafletMapProps) {
      return (
        <div
          data-testid="mock-leaflet-map"
          data-selected-id={props.selectedId ?? ''}
          data-visitor-location={
            props.visitorLocation ? `${props.visitorLocation.lat},${props.visitorLocation.lng}` : ''
          }
        >
          {props.markers.map((marker) => (
            <button key={marker.id} type="button" onClick={() => props.onMarkerSelect?.(marker.id)}>
              {marker.label}
            </button>
          ))}
        </div>
      );
    },
}));

const categories = categoryListFixture().data;

function openFiltersModal() {
  fireEvent.click(screen.getByRole('button', { name: /Filtros/ }));
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  useVisitorLocationMock.mockImplementation(defaultVisitorLocation);
  useLocatedBusinessListMock.mockImplementation(({ initialResult }) => ({
    result: initialResult,
    isUpdating: false,
    hasLocatedResult: false,
  }));
});

describe('BusinessListClient', () => {
  it('toggles between Lista and Mapa views on mobile', () => {
    const initialResult = businessListFixture({ page: 1, limit: 3 });

    render(<BusinessListClient initialResult={initialResult} page={1} categories={categories} />);

    const listButton = screen.getByRole('button', { name: 'Lista' });
    const mapButton = screen.getByRole('button', { name: 'Mapa' });

    expect(listButton.getAttribute('aria-pressed')).toBe('true');
    expect(mapButton.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(mapButton);

    expect(listButton.getAttribute('aria-pressed')).toBe('false');
    expect(mapButton.getAttribute('aria-pressed')).toBe('true');
  });

  it('synchronizes selection between the list and the map', () => {
    const initialResult = businessListFixture({ page: 1, limit: 3 });
    const first = initialResult.data[0];
    const second = initialResult.data[1];

    render(<BusinessListClient initialResult={initialResult} page={1} categories={categories} />);

    // Seleccionar desde la lista resalta en el mapa y cambia la vista móvil a Mapa.
    fireEvent.click(screen.getByRole('button', { name: `Ver ${first.name} en el mapa` }));

    expect(screen.getByTestId('mock-leaflet-map').getAttribute('data-selected-id')).toBe(
      first.slug,
    );
    expect(screen.getByRole('button', { name: 'Mapa' }).getAttribute('aria-pressed')).toBe('true');

    // Seleccionar otro pin en el mapa actualiza la tarjeta activa en la lista.
    fireEvent.click(screen.getByRole('button', { name: `${second.name} — Pausado` }));

    expect(screen.getByTestId('mock-leaflet-map').getAttribute('data-selected-id')).toBe(
      second.slug,
    );
    expect(
      screen
        .getByRole('button', { name: `Ver ${second.name} en el mapa` })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('clears orphaned selection when filtered results no longer include the selected business', () => {
    const allResult = businessListFixture({ page: 1, limit: 3 });
    const first = allResult.data[0];

    const { rerender } = render(
      <BusinessListClient initialResult={allResult} page={1} categories={categories} />,
    );

    fireEvent.click(screen.getByRole('button', { name: `Ver ${first.name} en el mapa` }));
    expect(screen.getByTestId('mock-leaflet-map').getAttribute('data-selected-id')).toBe(
      first.slug,
    );

    const filteredResult = {
      ...allResult,
      data: allResult.data.slice(1),
      total: 2,
    };

    rerender(
      <BusinessListClient
        initialResult={filteredResult}
        page={1}
        categories={categories}
        category="almacen"
      />,
    );

    expect(screen.getByTestId('mock-leaflet-map').getAttribute('data-selected-id')).toBe('');
    expect(screen.queryByRole('button', { name: 'Cerrar vista previa' })).toBeNull();
  });

  it('preserves map viewMode and avoids re-initializing visitor location across filter remounts inside BusinessListUiProvider', () => {
    const allResult = businessListFixture({ page: 1, limit: 3 });

    const { rerender } = render(
      <BusinessListUiProvider>
        <BusinessListClient
          key="all:0:1"
          initialResult={allResult}
          page={1}
          categories={categories}
        />
      </BusinessListUiProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Mapa' }));
    expect(screen.getByRole('button', { name: 'Mapa' }).getAttribute('aria-pressed')).toBe('true');

    const callsBeforeRemount = useVisitorLocationMock.mock.calls.length;

    // Simula el desmontaje/remontaje del <Suspense key={`${locality}:${category}:${openNow}:${page}`}> al cambiar filtro.
    rerender(
      <BusinessListUiProvider>
        <BusinessListClient
          key="almacen:1:1"
          initialResult={allResult}
          page={1}
          categories={categories}
          category="almacen"
          openNow
        />
      </BusinessListUiProvider>,
    );

    expect(screen.getByRole('button', { name: 'Mapa' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Lista' }).getAttribute('aria-pressed')).toBe(
      'false',
    );
    // Solo se re-renderiza el provider (1 llamada); el hijo remontado no vuelve a llamar useVisitorLocation.
    expect(useVisitorLocationMock).toHaveBeenCalledTimes(callsBeforeRemount + 1);
  });

  it('opens the Filtros modal with active filter count badge and clears filters preserving locality and search', () => {
    const initialResult = businessListFixture({ page: 1, limit: 2 });
    const localities = localityListFixture().data;
    const goya = localities.find((item) => item.slug === 'goya');

    render(
      <BusinessListClient
        initialResult={initialResult}
        page={1}
        locality="goya"
        activeLocality={goya}
        localities={localities}
        categories={categories}
        category="cafeteria"
        search="puerto"
        openNow
      />,
    );

    const filtersButton = screen.getByRole('button', { name: /Filtros/ });
    expect(filtersButton.getAttribute('aria-haspopup')).toBe('dialog');
    expect(filtersButton.getAttribute('aria-expanded')).toBe('false');
    expect(filtersButton.textContent).toContain('2');
    expect(screen.getByText('Filtros activos: Cafetería · Abiertos ahora')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar' }));
    expect(pushMock).toHaveBeenCalledWith('/?locality=goya&q=puerto', { scroll: false });
  });

  it('toggles nearby OFF and back ON from the Filtros modal using cached coords without calling requestLocation', () => {
    const requestLocation = vi.fn();
    const coords = { lat: -28.761, lng: -58.859 };
    const initialResult = businessListFixture({ page: 1, limit: 2 });
    const locatedResult = {
      ...initialResult,
      data: initialResult.data.map((business, index) => ({
        ...business,
        distanceMeters: (index + 1) * 350,
        distanceFormatted: `${(index + 1) * 350} m`,
      })),
    };

    useVisitorLocationMock.mockReturnValue({
      status: 'granted',
      coords,
      isRetrying: false,
      wasRetriedAfterDenial: false,
      requestLocation,
    });
    useLocatedBusinessListMock.mockImplementation(({ initialResult: fallback, coords: active }) =>
      active
        ? { result: locatedResult, isUpdating: false, hasLocatedResult: true }
        : { result: fallback, isUpdating: false, hasLocatedResult: false },
    );

    render(<BusinessListClient initialResult={initialResult} page={1} categories={categories} />);

    expect(screen.getAllByText(/· 350 m$/).length).toBeGreaterThan(0);
    expect(screen.getByTestId('mock-leaflet-map').getAttribute('data-visitor-location')).toBe(
      `${coords.lat},${coords.lng}`,
    );

    openFiltersModal();
    const nearbySwitch = screen.getByRole('switch', { name: /Ordenar por «Cerca mío»/ });
    expect(nearbySwitch.getAttribute('aria-checked')).toBe('true');

    // Apagar "Cerca mío" en el borrador y confirmar con "Ver resultados".
    fireEvent.click(nearbySwitch);
    expect(nearbySwitch.getAttribute('aria-checked')).toBe('false');
    // Todavía no impacta en la lista hasta confirmar.
    expect(screen.getAllByText(/· 350 m$/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Ver resultados' }));

    expect(screen.queryByText(/· 350 m$/)).toBeNull();
    expect(screen.getByTestId('mock-leaflet-map').getAttribute('data-visitor-location')).toBe('');
    expect(requestLocation).not.toHaveBeenCalled();

    // Reactivar "Cerca mío": reutiliza las coordenadas cacheadas sin pedir geolocalización de nuevo.
    openFiltersModal();
    const reopenedSwitch = screen.getByRole('switch', { name: /Ordenar por «Cerca mío»/ });
    expect(reopenedSwitch.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(reopenedSwitch);
    fireEvent.click(screen.getByRole('button', { name: 'Ver resultados' }));

    expect(screen.getAllByText(/· 350 m$/).length).toBeGreaterThan(0);
    expect(screen.getByTestId('mock-leaflet-map').getAttribute('data-visitor-location')).toBe(
      `${coords.lat},${coords.lng}`,
    );
    expect(requestLocation).not.toHaveBeenCalled();
  });

  it('preserves nearby OFF state across filter remounts inside BusinessListUiProvider', () => {
    const coords = { lat: -28.761, lng: -58.859 };
    const initialResult = businessListFixture({ page: 1, limit: 2 });
    const locatedResult = {
      ...initialResult,
      data: initialResult.data.map((business) => ({
        ...business,
        distanceMeters: 420,
        distanceFormatted: '420 m',
      })),
    };

    useVisitorLocationMock.mockReturnValue({
      status: 'granted',
      coords,
      isRetrying: false,
      wasRetriedAfterDenial: false,
      requestLocation: vi.fn(),
    });
    useLocatedBusinessListMock.mockImplementation(({ initialResult: fallback, coords: active }) =>
      active
        ? { result: locatedResult, isUpdating: false, hasLocatedResult: true }
        : { result: fallback, isUpdating: false, hasLocatedResult: false },
    );

    const { rerender } = render(
      <BusinessListUiProvider>
        <BusinessListClient
          key="all:0:1"
          initialResult={initialResult}
          page={1}
          categories={categories}
        />
      </BusinessListUiProvider>,
    );

    openFiltersModal();
    const nearbySwitch = screen.getByRole('switch', { name: /Ordenar por «Cerca mío»/ });
    expect(nearbySwitch.getAttribute('aria-checked')).toBe('true');

    fireEvent.click(nearbySwitch);
    fireEvent.click(screen.getByRole('button', { name: 'Ver resultados' }));

    rerender(
      <BusinessListUiProvider>
        <BusinessListClient
          key="almacen:1:1"
          initialResult={initialResult}
          page={1}
          categories={categories}
          category="almacen"
          openNow
        />
      </BusinessListUiProvider>,
    );

    openFiltersModal();
    expect(
      screen.getByRole('switch', { name: /Ordenar por «Cerca mío»/ }).getAttribute('aria-checked'),
    ).toBe('false');
    expect(screen.queryByText(/· 420 m$/)).toBeNull();
  });

  it('shows NearbyCoverageBanner when closest business exceeds 25 km and disables nearby on Explorar sin ubicación', () => {
    const coords = { lat: -34.6037, lng: -58.3816 };
    const initialResult = businessListFixture({ page: 1, limit: 2 });
    const localities = localityListFixture().data;
    const farLocatedResult = {
      ...initialResult,
      data: initialResult.data.map((business, index) => ({
        ...business,
        distanceMeters: 650_000 + index * 1_000,
        distanceFormatted: `${650 + index},0 km`,
      })),
    };

    useVisitorLocationMock.mockReturnValue({
      status: 'granted',
      coords,
      isRetrying: false,
      wasRetriedAfterDenial: false,
      requestLocation: vi.fn(),
    });
    useLocatedBusinessListMock.mockImplementation(({ initialResult: fallback, coords: active }) =>
      active
        ? { result: farLocatedResult, isUpdating: false, hasLocatedResult: true }
        : { result: fallback, isUpdating: false, hasLocatedResult: false },
    );

    render(
      <BusinessListClient
        initialResult={initialResult}
        page={1}
        localities={localities}
        categories={categories}
      />,
    );

    const coverageBanner = screen.getByRole('complementary', { name: 'Cobertura' });
    expect(coverageBanner).toBeTruthy();
    expect(
      screen.getByText(
        'Todavía no hay comercios registrados en tu zona. Estás viendo los negocios disponibles.',
      ),
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Goya' }).getAttribute('href')).toBe('/?locality=goya');

    fireEvent.click(screen.getByRole('button', { name: 'Explorar sin ubicación' }));

    expect(screen.queryByRole('complementary', { name: 'Cobertura' })).toBeNull();
    expect(screen.queryByText(/· 650,0 km$/)).toBeNull();

    openFiltersModal();
    expect(
      screen.getByRole('switch', { name: /Ordenar por «Cerca mío»/ }).getAttribute('aria-checked'),
    ).toBe('false');
  });

  it('disables nearby automatically when switching to a manual locality inside BusinessListUiProvider', () => {
    const coords = { lat: -28.761, lng: -58.859 };
    const initialResult = businessListFixture({ page: 1, limit: 2 });
    const locatedResult = {
      ...initialResult,
      data: initialResult.data.map((business) => ({
        ...business,
        distanceMeters: 350,
        distanceFormatted: '350 m',
      })),
    };

    useVisitorLocationMock.mockReturnValue({
      status: 'granted',
      coords,
      isRetrying: false,
      wasRetriedAfterDenial: false,
      requestLocation: vi.fn(),
    });
    useLocatedBusinessListMock.mockImplementation(({ initialResult: fallback, coords: active }) =>
      active
        ? { result: locatedResult, isUpdating: false, hasLocatedResult: true }
        : { result: fallback, isUpdating: false, hasLocatedResult: false },
    );

    const { rerender } = render(
      <BusinessListUiProvider>
        <BusinessListClient
          key="::0:1"
          initialResult={initialResult}
          page={1}
          categories={categories}
        />
      </BusinessListUiProvider>,
    );

    expect(screen.getAllByText(/· 350 m$/).length).toBeGreaterThan(0);

    rerender(
      <BusinessListUiProvider>
        <BusinessListClient
          key="goya::0:1"
          initialResult={initialResult}
          page={1}
          locality="goya"
          categories={categories}
        />
      </BusinessListUiProvider>,
    );

    expect(screen.queryByText(/· 350 m$/)).toBeNull();
    openFiltersModal();
    expect(
      screen.getByRole('switch', { name: /Ordenar por «Cerca mío»/ }).getAttribute('aria-checked'),
    ).toBe('false');
  });

  it('groups businesses into open and closed sections in discovery mode when both exist', () => {
    const initialResult = businessListFixture({ page: 1, limit: 3 });

    render(<BusinessListClient initialResult={initialResult} page={1} categories={categories} />);

    expect(screen.getByRole('heading', { name: 'Abiertos ahora' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Cerrados en este momento' })).toBeTruthy();
  });

  it('does not group into sections when filters are active, on page > 1, or in map view', () => {
    const initialResult = businessListFixture({ page: 1, limit: 3 });

    const { rerender } = render(
      <BusinessListClient initialResult={initialResult} page={1} categories={categories} openNow />,
    );
    expect(screen.queryByRole('heading', { name: 'Abiertos ahora' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Cerrados en este momento' })).toBeNull();

    rerender(
      <BusinessListClient
        initialResult={initialResult}
        page={1}
        categories={categories}
        category="almacen"
      />,
    );
    expect(screen.queryByRole('heading', { name: 'Abiertos ahora' })).toBeNull();

    rerender(
      <BusinessListClient
        initialResult={initialResult}
        page={1}
        categories={categories}
        search="cafe"
      />,
    );
    expect(screen.queryByRole('heading', { name: 'Abiertos ahora' })).toBeNull();

    rerender(<BusinessListClient initialResult={initialResult} page={2} categories={categories} />);
    expect(screen.queryByRole('heading', { name: 'Abiertos ahora' })).toBeNull();

    // En modo descubrimiento y vista lista aparecen las secciones; al pasar a vista Mapa, vuelven a listado plano.
    rerender(<BusinessListClient initialResult={initialResult} page={1} categories={categories} />);
    expect(screen.getByRole('heading', { name: 'Abiertos ahora' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Cerrados en este momento' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Mapa' }));
    expect(screen.queryByRole('heading', { name: 'Abiertos ahora' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Cerrados en este momento' })).toBeNull();
  });
});
