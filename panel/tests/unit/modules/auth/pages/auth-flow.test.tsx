// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { panelRoutes } from '../../../../../src/app/router';
import { sessionUserFixture } from '../../../../../src/modules/auth/api/auth.fixtures';
import { http, setUnauthorizedListener } from '../../../../../src/shared/api/http-client';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const emptyOwnerBusinessesResponse = () => json({ data: [], page: 1, limit: 20, total: 0 }, 200);

const unauthorizedResponse = () =>
  json(
    {
      error: {
        code: 'UNAUTHORIZED',
        message: 'Necesitás iniciar sesión',
        details: [],
      },
    },
    401,
  );

function renderPanelAt(initialPath: string) {
  const router = createMemoryRouter(panelRoutes, { initialEntries: [initialPath] });
  render(<RouterProvider router={router} />);
  return router;
}

afterEach(() => {
  cleanup();
  setUnauthorizedListener(null);
  vi.unstubAllGlobals();
});

describe('panel authentication flows', () => {
  it('redirects unauthenticated users from protected route to /ingresar', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(unauthorizedResponse())),
    );

    const router = renderPanelAt('/');

    expect(await screen.findByRole('button', { name: 'Ingresar' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/ingresar');
  });

  it('logs in successfully and navigates to the panel home', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(unauthorizedResponse());
        if (url.endsWith('/auth/login')) return Promise.resolve(json(sessionUserFixture, 200));
        if (url.endsWith('/me/businesses')) return Promise.resolve(emptyOwnerBusinessesResponse());
        return Promise.resolve(json({}, 404));
      }),
    );

    const router = renderPanelAt('/');

    const emailInput = await screen.findByLabelText('Correo electrónico');
    expect(router.state.location.pathname).toBe('/ingresar');

    fireEvent.change(emailInput, {
      target: { value: 'duena@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'una-clave-segura' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(await screen.findByRole('heading', { name: 'Tu panel' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/');
  });

  it('shows INVALID_CREDENTIALS error and stays on /ingresar', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(unauthorizedResponse());
        if (url.endsWith('/auth/login')) {
          return Promise.resolve(
            json(
              {
                error: {
                  code: 'INVALID_CREDENTIALS',
                  message: 'El email o la contraseña no son correctos',
                  details: [],
                },
              },
              401,
            ),
          );
        }
        return Promise.resolve(json({}, 404));
      }),
    );

    const router = renderPanelAt('/ingresar');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Ingresar' })).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'duena@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'mala-clave' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('El email o la contraseña no son correctos.');
    expect(router.state.location.pathname).toBe('/ingresar');
  });

  it('shows TOO_MANY_REQUESTS error when rate limited', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(unauthorizedResponse());
        if (url.endsWith('/auth/login')) {
          return Promise.resolve(
            json(
              {
                error: {
                  code: 'TOO_MANY_REQUESTS',
                  message: 'Demasiados intentos',
                  details: [],
                },
              },
              429,
            ),
          );
        }
        return Promise.resolve(json({}, 404));
      }),
    );

    renderPanelAt('/ingresar');

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'duena@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'clave' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('Demasiados intentos. Probá de nuevo en unos minutos.');
  });

  it('logs out from the panel and redirects to /ingresar', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(json(sessionUserFixture, 200));
        if (url.endsWith('/me/businesses')) return Promise.resolve(emptyOwnerBusinessesResponse());
        if (url.endsWith('/auth/logout'))
          return Promise.resolve(new Response(null, { status: 204 }));
        return Promise.resolve(json({}, 404));
      }),
    );

    const router = renderPanelAt('/');

    await screen.findByRole('heading', { name: 'Tu panel' });

    const logoutButtons = screen.getAllByRole('button', { name: 'Cerrar sesión' });
    fireEvent.click(logoutButtons[0]!);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/ingresar');
    });
  });

  it('redirects automatically to /ingresar when a runtime request receives 401 UNAUTHORIZED', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(json(sessionUserFixture, 200));
        if (url.endsWith('/me/businesses')) return Promise.resolve(emptyOwnerBusinessesResponse());
        return Promise.resolve(unauthorizedResponse());
      }),
    );

    const router = renderPanelAt('/');

    await screen.findByRole('heading', { name: 'Tu panel' });

    await act(async () => {
      await http.get('/businesses/mine').catch(() => undefined);
    });

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/ingresar');
    });
  });

  it('redirects an already authenticated user from /ingresar to /', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/me/businesses')) return Promise.resolve(emptyOwnerBusinessesResponse());
        return Promise.resolve(json(sessionUserFixture, 200));
      }),
    );

    const router = renderPanelAt('/ingresar');

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });
    expect(await screen.findByRole('heading', { name: 'Tu panel' })).toBeTruthy();
  });

  it('shows a retry option when /auth/me fails with a network error and recovers on retry', async () => {
    let attempts = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/me/businesses')) return Promise.resolve(emptyOwnerBusinessesResponse());
        attempts += 1;
        if (attempts === 1) return Promise.reject(new TypeError('fetch failed'));
        return Promise.resolve(json(sessionUserFixture, 200));
      }),
    );

    renderPanelAt('/');

    const retryButton = await screen.findByRole('button', { name: 'Reintentar' });
    expect(screen.getByRole('alert')).toBeTruthy();

    fireEvent.click(retryButton);

    await screen.findByRole('heading', { name: 'Tu panel' });
    expect(attempts).toBe(2);
  });

  it('blocks customer accounts on protected routes without fetching /me/businesses and allows logging out', async () => {
    const customerUser = {
      ...sessionUserFixture,
      email: 'vecino@ejemplo.com',
      role: 'customer' as const,
    };
    const fetchMock = vi.fn((input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/me')) return Promise.resolve(json(customerUser, 200));
      if (url.endsWith('/auth/logout')) return Promise.resolve(new Response(null, { status: 204 }));
      return Promise.resolve(json({}, 403));
    });
    vi.stubGlobal('fetch', fetchMock);

    const router = renderPanelAt('/');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Esta cuenta es de vecino' }),
    ).toBeTruthy();
    expect(screen.getByText('vecino@ejemplo.com')).toBeTruthy();

    const webLink = screen.getByRole('link', { name: 'Volver a la web pública' });
    expect(webLink.getAttribute('href')).toBe('http://localhost:3001');

    expect(screen.queryByRole('heading', { name: 'Tu panel' })).toBeNull();
    expect(fetchMock.mock.calls.some(([input]) => String(input).endsWith('/me/businesses'))).toBe(
      false,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión para ingresar como dueño' }));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/ingresar');
    });
  });

  it('registers a new owner sending name and shows the confirmation view', async () => {
    const fetchMock = vi.fn<(input: string | URL, init?: RequestInit) => Promise<Response>>(
      (input) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(unauthorizedResponse());
        if (url.endsWith('/auth/register')) {
          return Promise.resolve(
            json(
              { id: 'owner-new-1', email: 'maria@ejemplo.com', name: 'María López', role: 'owner' },
              201,
            ),
          );
        }
        return Promise.resolve(json({}, 404));
      },
    );
    vi.stubGlobal('fetch', fetchMock);

    renderPanelAt('/registro');

    fireEvent.change(await screen.findByLabelText('Tu nombre'), {
      target: { value: 'María López' },
    });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'maria@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'una-clave-segura' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear mi cuenta' }));

    expect(await screen.findByRole('heading', { name: 'Tu cuenta ya está lista' })).toBeTruthy();
    const registerCall = fetchMock.mock.calls.find(([input]) =>
      String(input).endsWith('/auth/register'),
    );
    expect(registerCall?.[1]).toMatchObject({
      method: 'POST',
      body: JSON.stringify({
        name: 'María López',
        email: 'maria@ejemplo.com',
        password: 'una-clave-segura',
      }),
    });
  });

  it('redirects an already authenticated user from /registro to /', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/me/businesses')) return Promise.resolve(emptyOwnerBusinessesResponse());
        return Promise.resolve(json(sessionUserFixture, 200));
      }),
    );

    const router = renderPanelAt('/registro');

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });
    expect(await screen.findByRole('heading', { name: 'Tu panel' })).toBeTruthy();
  });

  it('redirects admin login without explicit redirect state to /admin/solicitudes without fetching /me/businesses', async () => {
    const adminUser = {
      ...sessionUserFixture,
      email: 'admin@ejemplo.com',
      role: 'admin' as const,
    };
    const fetchMock = vi.fn((input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/me')) return Promise.resolve(unauthorizedResponse());
      if (url.endsWith('/auth/login')) return Promise.resolve(json(adminUser, 200));
      if (url.endsWith('/admin/businesses?status=pending')) {
        return Promise.resolve(json({ data: [] }, 200));
      }
      return Promise.resolve(json({}, 404));
    });
    vi.stubGlobal('fetch', fetchMock);

    const router = renderPanelAt('/ingresar');

    fireEvent.change(await screen.findByLabelText('Correo electrónico'), {
      target: { value: 'admin@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'clave-admin-segura' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Solicitudes de negocios' }),
    ).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/solicitudes');
    expect(fetchMock.mock.calls.some(([input]) => String(input).endsWith('/me/businesses'))).toBe(
      false,
    );
  });

  it('redirects unauthenticated visit to /admin/solicitudes through /ingresar and back after admin login', async () => {
    const adminUser = {
      ...sessionUserFixture,
      email: 'admin@ejemplo.com',
      role: 'admin' as const,
    };
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(unauthorizedResponse());
        if (url.endsWith('/auth/login')) return Promise.resolve(json(adminUser, 200));
        if (url.endsWith('/admin/businesses?status=pending')) {
          return Promise.resolve(json({ data: [] }, 200));
        }
        return Promise.resolve(json({}, 404));
      }),
    );

    const router = renderPanelAt('/admin/solicitudes');

    const emailInput = await screen.findByLabelText('Correo electrónico');
    expect(router.state.location.pathname).toBe('/ingresar');

    fireEvent.change(emailInput, { target: { value: 'admin@ejemplo.com' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'clave-admin-segura' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Solicitudes de negocios' }),
    ).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/solicitudes');
  });

  it('redirects authenticated admin visiting owner route / to /admin/solicitudes without calling /me/businesses', async () => {
    const adminUser = {
      ...sessionUserFixture,
      email: 'admin@ejemplo.com',
      role: 'admin' as const,
    };
    const fetchMock = vi.fn((input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/me')) return Promise.resolve(json(adminUser, 200));
      if (url.endsWith('/admin/businesses?status=pending')) {
        return Promise.resolve(json({ data: [] }, 200));
      }
      return Promise.resolve(json({}, 404));
    });
    vi.stubGlobal('fetch', fetchMock);

    const router = renderPanelAt('/');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Solicitudes de negocios' }),
    ).toBeTruthy();
    expect(router.state.location.pathname).toBe('/admin/solicitudes');
    expect(fetchMock.mock.calls.some(([input]) => String(input).endsWith('/me/businesses'))).toBe(
      false,
    );
  });

  it('redirects authenticated owner visiting /admin/solicitudes to /', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(json(sessionUserFixture, 200));
        if (url.endsWith('/me/businesses')) return Promise.resolve(emptyOwnerBusinessesResponse());
        return Promise.resolve(json({}, 404));
      }),
    );

    const router = renderPanelAt('/admin/solicitudes');

    expect(await screen.findByRole('heading', { name: 'Tu panel' })).toBeTruthy();
    expect(router.state.location.pathname).toBe('/');
  });

  it('blocks customer accounts on /admin/solicitudes with the customer access notice', async () => {
    const customerUser = {
      ...sessionUserFixture,
      email: 'vecino@ejemplo.com',
      role: 'customer' as const,
    };
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(json(customerUser, 200));
        return Promise.resolve(json({}, 403));
      }),
    );

    renderPanelAt('/admin/solicitudes');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Esta cuenta es de vecino' }),
    ).toBeTruthy();
  });
});
