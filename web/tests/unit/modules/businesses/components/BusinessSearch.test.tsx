// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BusinessSearch } from '@/modules/businesses/components/BusinessSearch';
import { MAX_SEARCH_LENGTH } from '@/modules/businesses/schemas/business-list.schema';

const replace = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

// En la app, la transición sigue pendiente hasta que llega la página nueva. Con replace simulado no
// llega nada: startTransition la deja pendiente, como mientras se espera la lista.
const transition = vi.hoisted(() => ({ pending: false }));

vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useTransition: () => [
      transition.pending,
      (action: () => void) => {
        transition.pending = true;
        action();
      },
    ],
  };
});

afterEach(() => {
  cleanup();
  transition.pending = false;
  vi.clearAllMocks();
});

function search(text: string) {
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: text } });
  fireEvent.submit(screen.getByRole('search'));
}

describe('BusinessSearch', () => {
  it('searches right away with "Buscar", keeping the category', () => {
    render(<BusinessSearch category="kiosco" />);

    search('pan');

    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith('/?q=pan&rubro=kiosco', { scroll: false });
  });

  it('is not busy until it searches', () => {
    render(<BusinessSearch />);

    expect(screen.getByRole('search').getAttribute('aria-busy')).toBe('false');
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('tells it is searching while the new list arrives', () => {
    render(<BusinessSearch />);

    search('pan');

    expect(screen.getByRole('search').getAttribute('aria-busy')).toBe('true');
    expect(screen.getByRole('status').textContent).toBe('Buscando…');
  });

  it('is a search form with a labelled field', () => {
    render(<BusinessSearch search="pan" />);

    const form = screen.getByRole('search');
    const field = screen.getByRole<HTMLInputElement>('searchbox', { name: 'Buscar negocios' });

    expect(form.getAttribute('action')).toBe('/');
    expect(form.getAttribute('method')).toBe('get');
    expect(field.name).toBe('q');
    expect(field.value).toBe('pan');
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeTruthy();
  });

  it(`limits the text to ${MAX_SEARCH_LENGTH} characters, like the API`, () => {
    render(<BusinessSearch />);

    expect(screen.getByRole<HTMLInputElement>('searchbox').maxLength).toBe(MAX_SEARCH_LENGTH);
  });

  it('sends the category without JavaScript only when there is one', () => {
    const { container, rerender } = render(<BusinessSearch />);

    expect(container.querySelector('input[name="rubro"]')).toBeNull();

    rerender(<BusinessSearch category="kiosco" />);

    const hidden = container.querySelector<HTMLInputElement>('input[name="rubro"]');
    expect(hidden?.type).toBe('hidden');
    expect(hidden?.value).toBe('kiosco');
  });

  it('sends openNow without JavaScript only when it is active', () => {
    const { container, rerender } = render(<BusinessSearch />);

    expect(container.querySelector('input[name="abierto"]')).toBeNull();

    rerender(<BusinessSearch openNow />);

    const hidden = container.querySelector<HTMLInputElement>('input[name="abierto"]');
    expect(hidden?.type).toBe('hidden');
    expect(hidden?.value).toBe('si');
  });

  it('hides the magnifying glass from screen readers', () => {
    const { container } = render(<BusinessSearch />);

    const icon = container.querySelector('svg');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.getAttribute('focusable')).toBe('false');
  });
});
