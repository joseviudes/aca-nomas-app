// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { panelRoutes } from '../../../../../src/app/router';

const unauthorizedResponse = () =>
  new Response(
    JSON.stringify({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Necesitás iniciar sesión',
        details: [],
      },
    }),
    { status: 401 },
  );

function renderRoute(initialPath: string) {
  const router = createMemoryRouter(panelRoutes, { initialEntries: [initialPath] });
  return render(<RouterProvider router={router} />);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Auth pages unified layout', () => {
  it('renders brand panel, back link to web, and active login tab on /ingresar', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(unauthorizedResponse())),
    );

    renderRoute('/ingresar');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Que el barrio sepa cuándo estás abierto.',
      }),
    ).toBeTruthy();

    const backLink = screen.getByRole('link', { name: 'Volver a AcáNomás' });
    expect(backLink.getAttribute('href')).toBe('http://localhost:3001');

    const registerTab = screen.getByRole('link', { name: 'Crear cuenta' });
    expect(registerTab.getAttribute('href')).toBe('/registro');
  });

  it('renders brand panel, back link to web, and active register tab on /registro', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(unauthorizedResponse())),
    );

    renderRoute('/registro');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Que el barrio sepa cuándo estás abierto.',
      }),
    ).toBeTruthy();

    const backLink = screen.getByRole('link', { name: 'Volver a AcáNomás' });
    expect(backLink.getAttribute('href')).toBe('http://localhost:3001');

    const loginTab = screen.getByRole('link', { name: 'Ingresar' });
    expect(loginTab.getAttribute('href')).toBe('/ingresar');
    expect(screen.getByRole('button', { name: 'Crear mi cuenta' })).toBeTruthy();
  });
});
