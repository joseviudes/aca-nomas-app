// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { localityListFixture } from '@/modules/businesses/api/businesses.fixtures';
import { LocalitySelector } from '@/modules/businesses/components/LocalitySelector';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

const localities = localityListFixture().data;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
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
    expect(screen.getByRole('option', { name: /Todas las localidades/ })).toBeTruthy();

    fireEvent.change(input, { target: { value: 'go' } });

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

    // Order in fixture: [0] Todas las localidades, [1] Resistencia (Chaco), [2] Goya (Corrientes), [3] Mantilla (Corrientes)
    fireEvent.keyDown(input, { key: 'ArrowDown' }); // index 1: Resistencia
    fireEvent.keyDown(input, { key: 'ArrowDown' }); // index 2: Goya
    fireEvent.keyDown(input, { key: 'ArrowDown' }); // index 3: Mantilla
    fireEvent.keyDown(input, { key: 'ArrowUp' }); // index 2: Goya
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
});
