// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PanelLayout } from '../../../../src/app/layout/PanelLayout';
import { SessionProvider } from '../../../../src/modules/auth';
import { sessionUserFixture } from '../../../../src/modules/auth/api/auth.fixtures';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

function renderLayout() {
  const router = createMemoryRouter(
    [
      {
        element: (
          <SessionProvider>
            <PanelLayout />
          </SessionProvider>
        ),
        children: [{ path: '/', element: <div>Contenido del panel</div> }],
      },
    ],
    { initialEntries: ['/'] },
  );

  return render(<RouterProvider router={router} />);
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('PanelLayout', () => {
  it('shows active business summary, status, and public listing link when owner has a business', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(json(sessionUserFixture));
        if (url.endsWith('/me/businesses')) {
          return Promise.resolve(
            json({
              data: [{ slug: 'panaderia-la-espiga', name: 'Panadería La Espiga' }],
              page: 1,
              limit: 20,
              total: 1,
            }),
          );
        }
        if (url.endsWith('/status')) {
          return Promise.resolve(
            json({
              state: 'open',
              reason: 'within_hours',
              closesAt: null,
              nextOpeningAt: null,
              isPaused: false,
              closedToday: false,
            }),
          );
        }
        return Promise.resolve(json({}, 404));
      }),
    );

    renderLayout();

    expect((await screen.findAllByText('Panadería La Espiga')).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Abierto')).toBeTruthy();

    const publicLink = screen.getByRole('link', { name: 'Ver mi ficha pública' });
    expect(publicLink.getAttribute('href')).toBe(
      'http://localhost:3001/negocios/panaderia-la-espiga',
    );
    expect(publicLink.getAttribute('target')).toBe('_blank');
    expect(publicLink.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('omits active business block and public link when owner has no business', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(json(sessionUserFixture));
        if (url.endsWith('/me/businesses')) {
          return Promise.resolve(json({ data: [], page: 1, limit: 20, total: 0 }));
        }
        return Promise.resolve(json({}, 404));
      }),
    );

    renderLayout();

    expect(await screen.findByText('Contenido del panel')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Ver mi ficha pública' })).toBeNull();
  });

  it('hides public listing link in sidebar when owner business is pending approval', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/auth/me')) return Promise.resolve(json(sessionUserFixture));
        if (url.endsWith('/me/businesses')) {
          return Promise.resolve(
            json({
              data: [
                {
                  slug: 'panaderia-la-espiga',
                  name: 'Panadería La Espiga',
                  approvalStatus: 'pending',
                  rejectionReason: null,
                },
              ],
              page: 1,
              limit: 20,
              total: 1,
            }),
          );
        }
        if (url.endsWith('/status')) {
          return Promise.resolve(
            json({
              state: 'open',
              reason: 'within_hours',
              closesAt: null,
              nextOpeningAt: null,
              isPaused: false,
              closedToday: false,
            }),
          );
        }
        return Promise.resolve(json({}, 404));
      }),
    );

    renderLayout();

    expect((await screen.findAllByText('Panadería La Espiga')).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole('link', { name: 'Ver mi ficha pública' })).toBeNull();
  });

  it('shows Solicitudes nav item for admin users, hides owner links, and skips /me/businesses', async () => {
    const adminUser = {
      ...sessionUserFixture,
      email: 'admin@ejemplo.com',
      role: 'admin' as const,
    };
    const fetchMock = vi.fn((input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/me')) return Promise.resolve(json(adminUser));
      return Promise.resolve(json({}, 404));
    });
    vi.stubGlobal('fetch', fetchMock);

    renderLayout();

    expect(
      (await screen.findAllByRole('link', { name: 'Solicitudes' })).length,
    ).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole('link', { name: 'Inicio' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Mi ficha' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Horarios' })).toBeNull();
    expect(fetchMock.mock.calls.some(([input]) => String(input).endsWith('/me/businesses'))).toBe(
      false,
    );
  });
});
