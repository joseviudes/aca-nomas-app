// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { localityListFixture } from '@/modules/businesses/api/businesses.fixtures';
import { HeroSearchBar } from '@/modules/businesses/components/HeroSearchBar';
import { MAX_SEARCH_LENGTH } from '@/modules/businesses/schemas/business-list.schema';

const push = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const localities = localityListFixture().data;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('HeroSearchBar', () => {
  it('renders both "Qué buscás" searchbox, "Dónde" combobox, and Buscar submit button', () => {
    render(<HeroSearchBar localities={localities} search="pan" locality="goya" />);

    const searchInput = screen.getByRole<HTMLInputElement>('searchbox', { name: 'Qué buscás' });
    const whereInput = screen.getByRole<HTMLInputElement>('combobox', { name: 'Dónde' });

    expect(searchInput.value).toBe('pan');
    expect(searchInput.placeholder).toBe('Panadería, kiosco, farmacia…');
    expect(searchInput.maxLength).toBe(MAX_SEARCH_LENGTH);
    expect(whereInput.value).toBe('Goya, Corrientes');
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeTruthy();
  });

  it('does not navigate while typing and navigates via router.push on form submit / Buscar click', () => {
    render(<HeroSearchBar localities={localities} locality="mantilla" category="kiosco" openNow />);

    const searchInput = screen.getByRole('searchbox', { name: 'Qué buscás' });
    fireEvent.change(searchInput, { target: { value: 'cafe' } });

    expect(push).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(push).toHaveBeenCalledWith('/?locality=mantilla&q=cafe&rubro=kiosco&abierto=si');
  });

  it('shows clear button when text is typed and clears the field without navigating', () => {
    render(<HeroSearchBar localities={localities} />);

    expect(screen.queryByRole('button', { name: 'Limpiar búsqueda' })).toBeNull();

    const searchInput = screen.getByRole<HTMLInputElement>('searchbox', { name: 'Qué buscás' });
    fireEvent.change(searchInput, { target: { value: 'pan' } });

    const clearButton = screen.getByRole('button', { name: 'Limpiar búsqueda' });
    fireEvent.click(clearButton);

    expect(searchInput.value).toBe('');
    expect(push).not.toHaveBeenCalled();
  });

  it('includes hidden filter inputs for non-JS form submission only when active', () => {
    const { container, rerender } = render(<HeroSearchBar localities={localities} />);

    expect(container.querySelector('input[name="locality"]')).toBeNull();
    expect(container.querySelector('input[name="rubro"]')).toBeNull();
    expect(container.querySelector('input[name="abierto"]')).toBeNull();

    rerender(
      <HeroSearchBar localities={localities} locality="goya" category="cafeteria" openNow />,
    );

    expect(container.querySelector<HTMLInputElement>('input[name="locality"]')?.value).toBe('goya');
    expect(container.querySelector<HTMLInputElement>('input[name="rubro"]')?.value).toBe(
      'cafeteria',
    );
    expect(container.querySelector<HTMLInputElement>('input[name="abierto"]')?.value).toBe('si');
  });
});
