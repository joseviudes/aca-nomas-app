// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BusinessStatusPage } from '../../../../../src/modules/business-status';
import type { OwnerBusinessStatus } from '../../../../../src/modules/business-status/schemas/business-status.schema';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const ownerBusinessResponse = () =>
  json({
    data: [
      {
        slug: 'panaderia-la-espiga',
        name: 'Panadería La Espiga',
        description: 'Pan casero y facturas recién horneadas.',
        photoUrl: null,
        offersDelivery: true,
        category: { slug: 'panaderia', name: 'Panadería' },
      },
    ],
    page: 1,
    limit: 20,
    total: 1,
  });

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <BusinessStatusPage />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('BusinessStatusPage', () => {
  it('renders empty state with CTA to /mi-ficha when owner has no business', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(json({ data: [], page: 1, limit: 20, total: 0 }))),
    );

    renderPage();

    const cta = await screen.findByRole('link', { name: 'Crear mi ficha' });
    expect(cta.getAttribute('href')).toBe('/mi-ficha');
    expect(screen.getByRole('heading', { level: 1, name: 'Tu panel' })).toBeTruthy();
  });

  it('renders error state and recovers when clicking Reintentar', async () => {
    let calls = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        calls += 1;
        if (calls === 1) return Promise.reject(new TypeError('network down'));
        if (String(input).endsWith('/me/businesses'))
          return Promise.resolve(ownerBusinessResponse());
        return Promise.resolve(
          json({
            state: 'closed',
            reason: 'no_hours',
            closesAt: null,
            nextOpeningAt: null,
            isPaused: false,
            closedToday: false,
          } satisfies OwnerBusinessStatus),
        );
      }),
    );

    renderPage();

    expect(await screen.findByRole('alert')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    const hoursLink = await screen.findByRole('link', { name: 'Cargar horarios' });
    expect(hoursLink.getAttribute('href')).toBe('/horarios');
    expect(screen.getByRole('heading', { level: 1, name: 'Panadería La Espiga' })).toBeTruthy();

    const publicLink = screen.getByRole('link', { name: 'Ver ficha pública' });
    expect(publicLink.getAttribute('href')).toContain('/negocios/panaderia-la-espiga');
    expect(publicLink.getAttribute('target')).toBe('_blank');
  });

  it('handles simultaneous pause and closed_today switches and re-fetches after reactivating', async () => {
    const pausedAndClosed: OwnerBusinessStatus = {
      state: 'paused',
      reason: 'paused',
      closesAt: null,
      nextOpeningAt: null,
      isPaused: true,
      closedToday: true,
    };
    const afterReactivate: OwnerBusinessStatus = {
      state: 'closed_today',
      reason: 'closed_today',
      closesAt: null,
      nextOpeningAt: '2026-11-18T11:00:00.000Z',
      isPaused: false,
      closedToday: true,
    };

    let statusFetchCount = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith('/me/businesses')) return Promise.resolve(ownerBusinessResponse());
        if (url.endsWith('/status')) {
          statusFetchCount += 1;
          return Promise.resolve(json(statusFetchCount === 1 ? pausedAndClosed : afterReactivate));
        }
        if (url.endsWith('/pause') && init?.method === 'DELETE') {
          return Promise.resolve(new Response(null, { status: 204 }));
        }
        return Promise.resolve(json({}, 404));
      }),
    );

    renderPage();

    const closedTodaySwitch = await screen.findByRole('switch', { name: 'Hoy no abro' });
    const pauseSwitch = screen.getByRole('switch', { name: 'Pausar mi negocio' });

    expect(screen.getAllByText('Pausado').length).toBeGreaterThanOrEqual(1);
    expect(closedTodaySwitch.getAttribute('aria-checked')).toBe('true');
    expect(pauseSwitch.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText(/También marcaste «Hoy no abro»/)).toBeTruthy();

    fireEvent.click(pauseSwitch);

    await waitFor(() => {
      expect(screen.getAllByText('Hoy no abre').length).toBeGreaterThanOrEqual(1);
    });
    expect(pauseSwitch.getAttribute('aria-checked')).toBe('false');
    expect(closedTodaySwitch.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('status').textContent).toContain('activo');
  });

  it('disables both switches while a mutation is pending and shows alert on failure', async () => {
    const openStatus: OwnerBusinessStatus = {
      state: 'open',
      reason: 'within_hours',
      closesAt: null,
      nextOpeningAt: null,
      isPaused: false,
      closedToday: false,
    };

    let rejectMutation!: () => void;
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith('/me/businesses')) return Promise.resolve(ownerBusinessResponse());
        if (url.endsWith('/status')) return Promise.resolve(json(openStatus));
        if (url.endsWith('/closed-today') && init?.method === 'PUT') {
          return new Promise<Response>((_, reject) => {
            rejectMutation = () => reject(new TypeError('offline'));
          });
        }
        return Promise.resolve(json({}, 404));
      }),
    );

    renderPage();

    const closedTodaySwitch = await screen.findByRole('switch', { name: 'Hoy no abro' });
    const pauseSwitch = screen.getByRole('switch', { name: 'Pausar mi negocio' });

    fireEvent.click(closedTodaySwitch);

    await waitFor(() => {
      expect((closedTodaySwitch as HTMLButtonElement).disabled).toBe(true);
      expect((pauseSwitch as HTMLButtonElement).disabled).toBe(true);
    });

    rejectMutation();

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('conexión');
    expect(screen.getAllByText('Abierto').length).toBeGreaterThanOrEqual(1);
  });
});
