// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { businessListFixture } from '@/modules/businesses/api/businesses.fixtures';
import { PublicBusinessMap } from '@/modules/businesses/components/PublicBusinessMap';
import type { LeafletMapProps } from '@/shared/ui/LeafletMap';

vi.mock('next/dynamic', () => ({
  default: () =>
    function MockLeafletMap(props: LeafletMapProps) {
      return (
        <div
          data-testid="mock-leaflet-map"
          data-selected-id={props.selectedId ?? ''}
          data-include-visitor={String(Boolean(props.includeVisitorInBounds))}
        >
          {props.markers.map((marker) => (
            <button
              key={marker.id}
              type="button"
              data-pin-state={marker.state}
              onClick={() => props.onMarkerSelect?.(marker.id)}
            >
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

const fixtureItems = businessListFixture({ page: 1, limit: 4 }).data;

describe('PublicBusinessMap', () => {
  it('renders only located businesses as map markers and shows the legend', () => {
    render(
      <PublicBusinessMap businesses={fixtureItems} selectedSlug={null} onSelectSlug={vi.fn()} />,
    );

    const map = screen.getByTestId('mock-leaflet-map');
    const pinButtons = map.querySelectorAll('button');
    expect(pinButtons.length).toBe(3);
    expect(screen.getByText('Abierto')).toBeTruthy();
    expect(screen.getByText('Cerrado')).toBeTruthy();
  });

  it('shows a notice when no businesses have coordinates', () => {
    const withoutCoords = fixtureItems.map((business) => ({ ...business, lat: null, lng: null }));

    render(
      <PublicBusinessMap businesses={withoutCoords} selectedSlug={null} onSelectSlug={vi.fn()} />,
    );

    expect(
      screen.getByText('Ninguno de estos negocios tiene ubicación cargada en el mapa.'),
    ).toBeTruthy();
  });

  it('notifies when a marker is selected', () => {
    const onSelectSlug = vi.fn();
    render(
      <PublicBusinessMap
        businesses={fixtureItems}
        selectedSlug={null}
        onSelectSlug={onSelectSlug}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: `${fixtureItems[0].name} — Abierto` }));

    expect(onSelectSlug).toHaveBeenCalledWith(fixtureItems[0].slug);
  });

  it('shows the selected business preview with direct link and close action', () => {
    const onSelectSlug = vi.fn();
    const selected = fixtureItems[0];

    render(
      <PublicBusinessMap
        businesses={fixtureItems}
        selectedSlug={selected.slug}
        onSelectSlug={onSelectSlug}
        getDistanceLabel={() => '350 m'}
      />,
    );

    expect(screen.getByRole('heading', { level: 3, name: selected.name })).toBeTruthy();
    expect(screen.getByText(`${selected.category.name} · 350 m`)).toBeTruthy();

    const detailLink = screen.getByRole('link', { name: 'Ver ficha →' });
    expect(detailLink.getAttribute('href')).toBe(`/negocios/${selected.slug}`);

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar vista previa' }));
    expect(onSelectSlug).toHaveBeenCalledWith(null);
  });
});
