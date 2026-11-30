// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BusinessSearch } from '@/modules/businesses/components/BusinessSearch';
import { MAX_SEARCH_LENGTH } from '@/modules/businesses/schemas/business-list.schema';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));

afterEach(() => {
  cleanup();
});

describe('BusinessSearch', () => {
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

  it('hides the magnifying glass from screen readers', () => {
    const { container } = render(<BusinessSearch />);

    const icon = container.querySelector('svg');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.getAttribute('focusable')).toBe('false');
  });
});
