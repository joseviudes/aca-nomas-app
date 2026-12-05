// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { businessListFixture } from '@/modules/businesses/api/businesses.fixtures';
import { BusinessListUiProvider } from '@/modules/businesses/components/BusinessListUiProvider';
import { BusinessListClient } from '@/modules/businesses/pages/BusinessListClient';
import type { LeafletMapProps } from '@/shared/ui/LeafletMap';

const useVisitorLocationMock = vi.fn(() => ({
  status: 'denied' as const,
  coords: null,
  isRetrying: false,
  wasRetriedAfterDenial: false,
  requestLocation: vi.fn(),
}));

vi.mock('@/modules/businesses/hooks/use-visitor-location', () => ({
  useVisitorLocation: () => useVisitorLocationMock(),
}));

vi.mock('@/modules/businesses/hooks/use-located-business-list', () => ({
  useLocatedBusinessList: ({ initialResult }: { initialResult: unknown }) => ({
    result: initialResult,
    isUpdating: false,
    hasLocatedResult: false,
  }),
}));

vi.mock('next/dynamic', () => ({
  default: () =>
    function MockLeafletMap(props: LeafletMapProps) {
      return (
        <div data-testid="mock-leaflet-map" data-selected-id={props.selectedId ?? ''}>
          {props.markers.map((marker) => (
            <button key={marker.id} type="button" onClick={() => props.onMarkerSelect?.(marker.id)}>
              {marker.label}
            </button>
          ))}
        </div>
      );
    },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('BusinessListClient', () => {
  it('toggles between Lista and Mapa views on mobile', () => {
    const initialResult = businessListFixture({ page: 1, limit: 3 });

    render(<BusinessListClient initialResult={initialResult} page={1} />);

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

    render(<BusinessListClient initialResult={initialResult} page={1} />);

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

    const { rerender } = render(<BusinessListClient initialResult={allResult} page={1} />);

    fireEvent.click(screen.getByRole('button', { name: `Ver ${first.name} en el mapa` }));
    expect(screen.getByTestId('mock-leaflet-map').getAttribute('data-selected-id')).toBe(
      first.slug,
    );

    const filteredResult = {
      ...allResult,
      data: allResult.data.slice(1),
      total: 2,
    };

    rerender(<BusinessListClient initialResult={filteredResult} page={1} category="almacen" />);

    expect(screen.getByTestId('mock-leaflet-map').getAttribute('data-selected-id')).toBe('');
    expect(screen.queryByRole('button', { name: 'Cerrar vista previa' })).toBeNull();
  });

  it('preserves map viewMode and avoids re-initializing visitor location across filter remounts inside BusinessListUiProvider', () => {
    const allResult = businessListFixture({ page: 1, limit: 3 });

    const { rerender } = render(
      <BusinessListUiProvider>
        <BusinessListClient key="all:0:1" initialResult={allResult} page={1} />
      </BusinessListUiProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Mapa' }));
    expect(screen.getByRole('button', { name: 'Mapa' }).getAttribute('aria-pressed')).toBe('true');

    const callsBeforeRemount = useVisitorLocationMock.mock.calls.length;

    // Simula el desmontaje/remontaje del <Suspense key={`${category}:${openNow}:${page}`}> al cambiar filtro.
    rerender(
      <BusinessListUiProvider>
        <BusinessListClient
          key="almacen:1:1"
          initialResult={allResult}
          page={1}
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
});
