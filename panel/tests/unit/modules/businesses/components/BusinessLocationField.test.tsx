// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LeafletMapProps } from '../../../../../src/shared/ui/LeafletMap';
import { BusinessLocationField } from '../../../../../src/modules/businesses/components/BusinessLocationField';
import {
  DEFAULT_MAP_ZOOM,
  MANTILLA_CENTER,
} from '../../../../../src/modules/businesses/domain/business-location';

let lastMapProps: LeafletMapProps | null = null;

vi.mock('../../../../../src/shared/ui/LeafletMap', () => ({
  LeafletMap: (props: LeafletMapProps) => {
    lastMapProps = props;
    return (
      <div
        data-testid="leaflet-map-mock"
        role="region"
        aria-label={props.ariaLabel}
        onClick={() => props.onMapClick?.({ lat: -28.75061234, lng: -58.65371234 })}
      />
    );
  },
}));

afterEach(() => {
  cleanup();
  lastMapProps = null;
});

describe('BusinessLocationField', () => {
  it('shows creation hint and omits the map when canEdit is false', () => {
    render(
      <BusinessLocationField
        lat={null}
        lng={null}
        businessName="Panadería La Espiga"
        canEdit={false}
        onChange={vi.fn()}
      />,
    );

    expect(
      screen.getByText('Guardá tu ficha primero para marcar la ubicación de tu local en el mapa.'),
    ).toBeTruthy();
    expect(screen.queryByTestId('leaflet-map-mock')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Quitar ubicación' })).toBeNull();
  });

  it('centers on Mantilla when there is no location and emits exact coordinates on click', () => {
    const onChange = vi.fn();
    render(
      <BusinessLocationField
        lat={null}
        lng={null}
        businessName="Panadería La Espiga"
        canEdit={true}
        onChange={onChange}
      />,
    );

    expect(screen.getByText('Tocá el mapa para marcar dónde está tu local.')).toBeTruthy();
    expect(screen.getByText('Todavía no marcaste la ubicación en el mapa.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Quitar ubicación' })).toBeNull();
    expect(lastMapProps?.center).toEqual(MANTILLA_CENTER);
    expect(lastMapProps?.zoom).toBe(DEFAULT_MAP_ZOOM);
    expect(lastMapProps?.markers).toEqual([]);
    expect(lastMapProps?.selectedId).toBeNull();

    fireEvent.click(screen.getByTestId('leaflet-map-mock'));
    expect(onChange).toHaveBeenCalledWith({ lat: -28.75061234, lng: -58.65371234 });
  });

  it('centers on provided defaultCenter when there is no business location yet', () => {
    const bellaVistaCenter = { lat: -28.5082, lng: -59.0445 };
    render(
      <BusinessLocationField
        lat={null}
        lng={null}
        defaultCenter={bellaVistaCenter}
        businessName="Panadería La Espiga"
        canEdit={true}
        onChange={vi.fn()}
      />,
    );

    expect(lastMapProps?.center).toEqual(bellaVistaCenter);
  });

  it('renders marker, formatted coordinates, and allows clearing location including (0, 0)', () => {
    const onChange = vi.fn();
    render(
      <BusinessLocationField
        lat={0}
        lng={0}
        businessName="Panadería La Espiga"
        canEdit={true}
        onChange={onChange}
      />,
    );

    expect(screen.getByText('Tocá el mapa para mover el pin.')).toBeTruthy();
    expect(screen.getByText('Ubicación marcada')).toBeTruthy();
    expect(screen.getByText('Los vecinos podrán ver cómo llegar desde el mapa.')).toBeTruthy();
    expect(lastMapProps?.center).toEqual({ lat: 0, lng: 0 });
    expect(lastMapProps?.markers).toEqual([
      {
        id: 'business-location',
        label: 'Panadería La Espiga',
        lat: 0,
        lng: 0,
        state: 'open',
      },
    ]);
    expect(lastMapProps?.selectedId).toBe('business-location');

    fireEvent.click(screen.getByRole('button', { name: 'Quitar ubicación' }));
    expect(onChange).toHaveBeenCalledWith({ lat: null, lng: null });
  });

  it('disables map interaction and remove button when disabled and shows validation alert', () => {
    const onChange = vi.fn();
    render(
      <BusinessLocationField
        lat={-28.7506}
        lng={-58.6537}
        businessName="Panadería La Espiga"
        canEdit={true}
        disabled={true}
        error="Marcá una ubicación válida en el mapa o quitala por completo."
        onChange={onChange}
      />,
    );

    expect(screen.getByRole('alert').textContent).toBe(
      'Marcá una ubicación válida en el mapa o quitala por completo.',
    );
    expect(lastMapProps?.onMapClick).toBeUndefined();
    expect(
      (screen.getByRole('button', { name: 'Quitar ubicación' }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it('keeps viewportCenter stable when location updates on click, and recenters when defaultCenter changes', () => {
    const bellaVistaCenter = { lat: -28.5082, lng: -59.0445 };
    const goyaCenter = { lat: -29.1445, lng: -59.265 };

    const { rerender } = render(
      <BusinessLocationField
        lat={null}
        lng={null}
        defaultCenter={bellaVistaCenter}
        businessName="Panadería La Espiga"
        canEdit={true}
        onChange={vi.fn()}
      />,
    );

    expect(lastMapProps?.center).toEqual(bellaVistaCenter);

    // Simula un clic en el mapa que actualiza lat/lng sin cambiar la localidad.
    rerender(
      <BusinessLocationField
        lat={-28.5105}
        lng={-59.0412}
        defaultCenter={bellaVistaCenter}
        businessName="Panadería La Espiga"
        canEdit={true}
        onChange={vi.fn()}
      />,
    );

    expect(lastMapProps?.center).toEqual(bellaVistaCenter);
    expect(lastMapProps?.markers).toHaveLength(1);
    expect(lastMapProps?.markers[0]).toMatchObject({ lat: -28.5105, lng: -59.0412 });

    // Al cambiar la localidad (defaultCenter), el mapa se recentra en la nueva localidad.
    rerender(
      <BusinessLocationField
        lat={-28.5105}
        lng={-59.0412}
        defaultCenter={goyaCenter}
        businessName="Panadería La Espiga"
        canEdit={true}
        onChange={vi.fn()}
      />,
    );

    expect(lastMapProps?.center).toEqual(goyaCenter);
  });
});
