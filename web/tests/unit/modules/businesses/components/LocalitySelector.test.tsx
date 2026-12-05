// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { localityListFixture } from '@/modules/businesses/api/businesses.fixtures';
import {
  BusinessListUiProvider,
  useOptionalBusinessListUi,
} from '@/modules/businesses/components/BusinessListUiProvider';
import { LocalitySelector } from '@/modules/businesses/components/LocalitySelector';
import { resetVisitorLocationCacheForTests } from '@/modules/businesses/hooks/use-visitor-location';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

const localities = localityListFixture().data;
const originalGeolocation = Object.getOwnPropertyDescriptor(navigator, 'geolocation');

function setNavigatorGeolocation(
  value: { getCurrentPosition: ReturnType<typeof vi.fn> } | undefined,
) {
  if (value === undefined) {
    Reflect.deleteProperty(navigator, 'geolocation');
    return;
  }
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value,
  });
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  resetVisitorLocationCacheForTests();
  if (originalGeolocation) {
    Object.defineProperty(navigator, 'geolocation', originalGeolocation);
  } else {
    Reflect.deleteProperty(navigator, 'geolocation');
  }
});

describe('LocalitySelector', () => {
  it('shows "Todas las localidades" when no locality is active', () => {
    render(<LocalitySelector localities={localities} />);

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    expect(input.value).toBe('Todas las localidades');
    expect(input.getAttribute('aria-expanded')).toBe('false');
  });

  it('shows "Name, Province" when an active locality is provided', () => {
    render(<LocalitySelector localities={localities} locality="goya" />);

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    expect(input.value).toBe('Goya, Corrientes');
  });

  it('opens on focus, hides "Todas las localidades" when typing, preselects first match with Enter badge, and navigates on Enter', () => {
    render(<LocalitySelector localities={localities} search="pan" category="panaderia" openNow />);

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);

    expect(screen.getByRole('listbox', { name: 'Localidades' })).toBeTruthy();
    expect(screen.getByRole('option', { name: /Usar mi ubicación/ })).toBeTruthy();
    expect(screen.getByRole('option', { name: /Todas las localidades/ })).toBeTruthy();

    fireEvent.change(input, { target: { value: 'go' } });

    expect(screen.queryByRole('option', { name: /Usar mi ubicación/ })).toBeNull();
    expect(screen.queryByRole('option', { name: /Todas las localidades/ })).toBeNull();
    expect(screen.queryByRole('option', { name: /Mantilla/ })).toBeNull();
    expect(screen.getByText('Enter ↵')).toBeTruthy();

    fireEvent.keyDown(input, { key: 'Enter' });

    expect(pushMock).toHaveBeenCalledWith('/?locality=goya&q=pan&rubro=panaderia&abierto=si');
    expect(screen.queryByRole('listbox', { name: 'Localidades' })).toBeNull();
  });

  it('supports ArrowDown, ArrowUp, and Enter keyboard navigation across options', () => {
    render(<LocalitySelector localities={localities} />);

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);

    // Order in fixture: [0] Usar mi ubicación, [1] Todas las localidades, [2] Resistencia (Chaco), [3] Goya (Corrientes), [4] Mantilla (Corrientes)
    fireEvent.keyDown(input, { key: 'ArrowDown' }); // index 1: Todas las localidades
    fireEvent.keyDown(input, { key: 'ArrowDown' }); // index 2: Resistencia
    fireEvent.keyDown(input, { key: 'ArrowDown' }); // index 3: Goya
    fireEvent.keyDown(input, { key: 'ArrowDown' }); // index 4: Mantilla
    fireEvent.keyDown(input, { key: 'ArrowUp' }); // index 3: Goya
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(pushMock).toHaveBeenCalledWith('/?locality=goya');
  });

  it('shows an empty message when no locality matches the typed query', () => {
    render(<LocalitySelector localities={localities} />);

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'zzzz' } });

    expect(screen.getByText('No encontramos localidades para «zzzz».')).toBeTruthy();
  });

  it('allows returning to "Todas las localidades" by clicking the option while preserving filters', () => {
    render(<LocalitySelector localities={localities} locality="goya" category="kiosco" />);

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);
    fireEvent.click(screen.getByRole('option', { name: /Todas las localidades/ }));

    expect(pushMock).toHaveBeenCalledWith('/?rubro=kiosco');
  });

  it('closes on Escape and restores the active locality display value', () => {
    render(<LocalitySelector localities={localities} locality="goya" />);

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'man' } });
    expect(screen.getByRole('listbox', { name: 'Localidades' })).toBeTruthy();

    fireEvent.keyDown(input, { key: 'Escape' });

    expect(screen.queryByRole('listbox', { name: 'Localidades' })).toBeNull();
    expect(input.value).toBe('Goya, Corrientes');
  });

  it('closes on pointerdown outside the selector', () => {
    render(
      <div>
        <LocalitySelector localities={localities} />
        <button type="button">Afuera</button>
      </div>,
    );

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);
    expect(screen.getByRole('listbox', { name: 'Localidades' })).toBeTruthy();

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Afuera' }));

    expect(screen.queryByRole('listbox', { name: 'Localidades' })).toBeNull();
  });

  it('detects nearest locality within 25 km via "Usar mi ubicación" and navigates preserving filters', async () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      success({
        coords: { latitude: -28.755, longitude: -58.655 },
      } as GeolocationPosition);
    });
    setNavigatorGeolocation({ getCurrentPosition });

    render(<LocalitySelector localities={localities} search="pan" category="panaderia" openNow />);

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);
    fireEvent.click(screen.getByRole('option', { name: /Usar mi ubicación/ }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/?locality=mantilla&q=pan&rubro=panaderia&abierto=si');
    });
    expect(screen.queryByRole('listbox', { name: 'Localidades' })).toBeNull();
  });

  it('navigates without locality when "Usar mi ubicación" is outside the 25 km coverage radius', async () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      success({
        coords: { latitude: -34.6037, longitude: -58.3816 },
      } as GeolocationPosition);
    });
    setNavigatorGeolocation({ getCurrentPosition });

    render(<LocalitySelector localities={localities} locality="goya" category="kiosco" />);

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: 'Enter' });

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/?rubro=kiosco');
    });
    expect(screen.queryByRole('listbox', { name: 'Localidades' })).toBeNull();
  });

  it('shows an accessible status notice when geolocation is denied or unavailable', async () => {
    const getCurrentPosition = vi.fn(
      (_success: PositionCallback, error?: PositionErrorCallback) => {
        error?.({ code: 1 } as GeolocationPositionError);
      },
    );
    setNavigatorGeolocation({ getCurrentPosition });

    render(<LocalitySelector localities={localities} />);

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);
    fireEvent.click(screen.getByRole('option', { name: /Usar mi ubicación/ }));

    const status = await screen.findByRole('status');
    expect(status.textContent).toContain('No diste permiso');
    expect(pushMock).not.toHaveBeenCalled();

    // Sin soporte de geolocation en el navegador.
    cleanup();
    setNavigatorGeolocation(undefined);
    render(<LocalitySelector localities={localities} />);

    fireEvent.focus(screen.getByRole('combobox', { name: 'Dónde' }));
    fireEvent.click(screen.getByRole('option', { name: /Usar mi ubicación/ }));

    const unavailableStatus = await screen.findByRole('status');
    expect(unavailableStatus.textContent).toContain('no permite detectar la ubicación');
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('keeps nearby enabled in BusinessListUiProvider when navigating from "Usar mi ubicación"', async () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      success({
        coords: { latitude: -28.755, longitude: -58.655 },
      } as GeolocationPosition);
    });
    setNavigatorGeolocation({ getCurrentPosition });

    function NearbyStateProbe({ locality }: { locality?: string }) {
      const ui = useOptionalBusinessListUi();
      return (
        <div data-testid="nearby-probe" data-nearby={String(ui?.isNearbyEnabled)}>
          <button type="button" onClick={() => ui?.syncLocality(locality)}>
            Sincronizar
          </button>
        </div>
      );
    }

    render(
      <BusinessListUiProvider>
        <LocalitySelector localities={localities} locality="goya" />
        <NearbyStateProbe locality="mantilla" />
      </BusinessListUiProvider>,
    );

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);
    fireEvent.click(screen.getByRole('option', { name: /Usar mi ubicación/ }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/?locality=mantilla');
    });

    // Simula el syncLocality('mantilla') que dispara BusinessListClient al completar la navegación.
    fireEvent.click(screen.getByRole('button', { name: 'Sincronizar' }));
    expect(screen.getByTestId('nearby-probe').getAttribute('data-nearby')).toBe('true');
  });

  it('ignores late geolocation resolution if the user selects another locality while locating', async () => {
    let pendingSuccess: PositionCallback | undefined;
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      pendingSuccess = success;
    });
    setNavigatorGeolocation({ getCurrentPosition });

    function NearbyStateProbe() {
      const ui = useOptionalBusinessListUi();
      return (
        <div data-testid="nearby-probe" data-nearby={String(ui?.isNearbyEnabled)}>
          <button type="button" onClick={() => ui?.syncLocality('goya')}>
            Sincronizar Goya
          </button>
        </div>
      );
    }

    render(
      <BusinessListUiProvider>
        <LocalitySelector localities={localities} />
        <NearbyStateProbe />
      </BusinessListUiProvider>,
    );

    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });
    fireEvent.focus(input);
    fireEvent.click(screen.getByRole('option', { name: /Usar mi ubicación/ }));

    expect(screen.getByText('Buscando ubicación…')).toBeTruthy();

    // El usuario decide elegir Goya manualmente antes de que responda el GPS.
    fireEvent.click(screen.getByRole('option', { name: /Goya/ }));
    expect(pushMock).toHaveBeenCalledTimes(1);
    expect(pushMock).toHaveBeenCalledWith('/?locality=goya');

    fireEvent.click(screen.getByRole('button', { name: 'Sincronizar Goya' }));
    expect(screen.getByTestId('nearby-probe').getAttribute('data-nearby')).toBe('false');

    // Llega tarde la respuesta del GPS apuntando a Mantilla: no debe secuestrar la navegación ni
    // reactivar "Cerca mío".
    await act(async () => {
      pendingSuccess?.({
        coords: { latitude: -28.755, longitude: -58.655 },
      } as GeolocationPosition);
      await Promise.resolve();
    });

    expect(pushMock).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('nearby-probe').getAttribute('data-nearby')).toBe('false');

    // Al reabrir el combobox, el botón no queda trabado en "Buscando ubicación…".
    fireEvent.focus(input);
    expect(screen.getByText('Detectá tu localidad cercana')).toBeTruthy();
  });
});
