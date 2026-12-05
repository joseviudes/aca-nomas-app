// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { localityListFixture } from '@/modules/businesses/api/businesses.fixtures';
import { LocalitySelector } from '@/modules/businesses/components/LocalitySelector';

const pushMock = vi.fn();
let mockPathname = '/';
let mockSearchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
}));

const localities = localityListFixture().data;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  mockPathname = '/';
  mockSearchParams = new URLSearchParams();
});

describe('LocalitySelector', () => {
  it('shows "Todas las localidades" when no locality param is active', () => {
    render(<LocalitySelector localities={localities} />);

    const trigger = screen.getByRole('button', { name: 'Todas las localidades' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
  });

  it('shows the active locality name when ?locality= is present', () => {
    mockSearchParams = new URLSearchParams('locality=goya');

    render(<LocalitySelector localities={localities} />);

    expect(screen.getByRole('button', { name: 'Goya' })).toBeTruthy();
  });

  it('opens the dialog, filters by query, and preserves active filters on "/" while resetting page', () => {
    mockSearchParams = new URLSearchParams('q=pan&rubro=panaderia&abierto=si&pagina=3');

    render(<LocalitySelector localities={localities} />);

    fireEvent.click(screen.getByRole('button', { name: 'Todas las localidades' }));

    const dialog = screen.getByRole('dialog', { name: 'Seleccionar localidad' });
    expect(dialog).toBeTruthy();

    const searchInput = screen.getByPlaceholderText('Buscá ciudad, pueblo o provincia…');
    fireEvent.change(searchInput, { target: { value: 'GOYA' } });

    expect(screen.queryByRole('button', { name: /Mantilla/ })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Goya/ }));

    expect(pushMock).toHaveBeenCalledWith('/?locality=goya&q=pan&rubro=panaderia&abierto=si');
    expect(screen.queryByRole('dialog', { name: 'Seleccionar localidad' })).toBeNull();
  });

  it('shows an empty message when the internal search matches no locality', () => {
    render(<LocalitySelector localities={localities} />);

    fireEvent.click(screen.getByRole('button', { name: 'Todas las localidades' }));
    fireEvent.change(screen.getByPlaceholderText('Buscá ciudad, pueblo o provincia…'), {
      target: { value: 'zzzz' },
    });

    expect(screen.getByText('No encontramos localidades para «zzzz».')).toBeTruthy();
  });

  it('navigates directly to listHref({ locality }) from non-home routes', () => {
    mockPathname = '/negocios/panaderia-la-espiga';
    mockSearchParams = new URLSearchParams('q=ignorar');

    render(<LocalitySelector localities={localities} />);

    fireEvent.click(screen.getByRole('button', { name: 'Todas las localidades' }));
    fireEvent.click(screen.getByRole('button', { name: /Mantilla/ }));

    expect(pushMock).toHaveBeenCalledWith('/?locality=mantilla');
  });

  it('allows returning to "Todas las localidades" while preserving other filters on "/"', () => {
    mockSearchParams = new URLSearchParams('locality=goya&rubro=kiosco');

    render(<LocalitySelector localities={localities} />);

    fireEvent.click(screen.getByRole('button', { name: 'Goya' }));
    fireEvent.click(screen.getByRole('button', { name: 'Todas las localidades' }));

    expect(pushMock).toHaveBeenCalledWith('/?rubro=kiosco');
  });

  it('closes on Escape and returns focus to the trigger', () => {
    render(<LocalitySelector localities={localities} />);

    const trigger = screen.getByRole('button', { name: 'Todas las localidades' });
    fireEvent.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Seleccionar localidad' })).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog', { name: 'Seleccionar localidad' })).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on pointerdown outside the selector', () => {
    render(
      <div>
        <LocalitySelector localities={localities} />
        <button type="button">Afuera</button>
      </div>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Todas las localidades' }));
    expect(screen.getByRole('dialog', { name: 'Seleccionar localidad' })).toBeTruthy();

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Afuera' }));

    expect(screen.queryByRole('dialog', { name: 'Seleccionar localidad' })).toBeNull();
  });
});
