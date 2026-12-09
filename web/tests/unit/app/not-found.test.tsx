// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import NotFound from '@/app/not-found';

afterEach(() => {
  cleanup();
});

describe('NotFound', () => {
  it('renders the Spanish 404 heading, helper text, and link back to home', () => {
    render(<NotFound />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'No encontramos esta página' }),
    ).toBeTruthy();
    expect(
      screen.getByText('El enlace puede estar vencido o la dirección no existe.'),
    ).toBeTruthy();

    const homeLink = screen.getByRole('link', { name: 'Volver al inicio' });
    expect(homeLink.getAttribute('href')).toBe('/');
  });
});
