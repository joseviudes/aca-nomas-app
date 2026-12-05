// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CategoryTabs } from '@/modules/businesses/components/CategoryTabs';

const categories = [
  { slug: 'almacen', name: 'Almacén' },
  { slug: 'cafeteria', name: 'Cafetería' },
  { slug: 'panaderia', name: 'Panadería' },
];

afterEach(() => {
  cleanup();
});

describe('CategoryTabs', () => {
  it('shows "Rubro: Todo" by default and opens a dropdown of category links', () => {
    render(<CategoryTabs categories={categories} />);

    const trigger = screen.getByRole('button', { name: 'Rubro: Todo' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('navigation', { name: 'Rubros' })).toBeNull();

    fireEvent.click(trigger);

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const nav = screen.getByRole('navigation', { name: 'Rubros' });
    expect(nav.querySelectorAll('a').length).toBe(categories.length + 1);
    expect(screen.getByRole('link', { name: 'Todo' }).getAttribute('aria-current')).toBe('page');
  });

  it('displays the active category name and marks its link with aria-current="page"', () => {
    render(<CategoryTabs categories={categories} category="cafeteria" search="cafe" openNow />);

    const trigger = screen.getByRole('button', { name: 'Rubro: Cafetería' });
    fireEvent.click(trigger);

    const activeLink = screen.getByRole<HTMLAnchorElement>('link', { name: 'Cafetería' });
    expect(activeLink.getAttribute('aria-current')).toBe('page');
    expect(activeLink.getAttribute('href')).toBe('/?q=cafe&rubro=cafeteria&abierto=si');
  });

  it('closes on Escape and on outside pointerdown', () => {
    render(
      <div>
        <CategoryTabs categories={categories} />
        <button type="button">Afuera</button>
      </div>,
    );

    const trigger = screen.getByRole('button', { name: 'Rubro: Todo' });

    fireEvent.click(trigger);
    expect(screen.getByRole('navigation', { name: 'Rubros' })).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: 'Rubros' })).toBeNull();

    fireEvent.click(trigger);
    expect(screen.getByRole('navigation', { name: 'Rubros' })).toBeTruthy();

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Afuera' }));
    expect(screen.queryByRole('navigation', { name: 'Rubros' })).toBeNull();
  });
});
