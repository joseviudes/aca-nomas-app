// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BusinessStatusPage } from '../../../../../src/modules/business-status';
import type { OwnerBusinessStatus } from '../../../../../src/modules/business-status/schemas/business-status.schema';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const ownerBusinessResponse = (overrides: Record<string, unknown> = {}) =>
  json({
    data: [
      {
        slug: 'panaderia-la-espiga',
        name: 'Panadería La Espiga',
        description: 'Pan casero y facturas recién horneadas.',
        photoUrl: null,
        offersDelivery: true,
        category: { slug: 'panaderia', name: 'Panadería' },
        locality: { slug: 'bella-vista', name: 'Bella Vista', province: 'Corrientes' },
        ratingAverage: 4.8,
        ratingCount: 3,
        ...overrides,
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

  it('stages switch changes as draft and saves them explicitly when clicking Guardar estado', async () => {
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
    const fetchMock = vi.fn((input: string | URL, init?: RequestInit) => {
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
    });
    vi.stubGlobal('fetch', fetchMock);

    renderPage();

    const closedTodaySwitch = await screen.findByRole('switch', { name: 'Hoy no abro' });
    const pauseSwitch = screen.getByRole('switch', { name: 'Pausar mi negocio' });
    const saveButton = screen.getByRole('button', { name: 'Guardar estado' }) as HTMLButtonElement;

    expect(screen.getAllByText('Pausado').length).toBeGreaterThanOrEqual(1);
    expect(closedTodaySwitch.getAttribute('aria-checked')).toBe('true');
    expect(pauseSwitch.getAttribute('aria-checked')).toBe('true');
    expect(saveButton.disabled).toBe(true);
    expect(screen.getByText(/También marcaste «Hoy no abro»/)).toBeTruthy();

    fireEvent.click(pauseSwitch);

    // Cambiar el switch solo actualiza el borrador sin disparar mutaciones inmediatas.
    expect(pauseSwitch.getAttribute('aria-checked')).toBe('false');
    expect(saveButton.disabled).toBe(false);
    expect(screen.getByText('Cambios sin guardar')).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // Descartar revierte el borrador al estado confirmado.
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(pauseSwitch.getAttribute('aria-checked')).toBe('true');
    expect(saveButton.disabled).toBe(true);

    // Volver a cambiar y confirmar con Guardar estado.
    fireEvent.click(pauseSwitch);
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(screen.getAllByText('Hoy no abre').length).toBeGreaterThanOrEqual(1);
    });
    expect(pauseSwitch.getAttribute('aria-checked')).toBe('false');
    expect(closedTodaySwitch.getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('status').textContent).toContain('Estado actualizado.');
  });

  it('disables switches and shows saving state while saving, then shows alert on failure', async () => {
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
    fireEvent.click(screen.getByRole('button', { name: 'Guardar estado' }));

    await waitFor(() => {
      expect((closedTodaySwitch as HTMLButtonElement).disabled).toBe(true);
      expect((pauseSwitch as HTMLButtonElement).disabled).toBe(true);
      expect(screen.getByRole('button', { name: 'Guardando...' })).toBeTruthy();
    });

    rejectMutation();

    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toContain('conexión');
    expect(screen.getByText('Abierto ahora')).toBeTruthy();
  });

  it('displays dynamic locality, formatted rating summary, and copies public link with accessible feedback', async () => {
    const openStatus: OwnerBusinessStatus = {
      state: 'open',
      reason: 'within_hours',
      closesAt: null,
      nextOpeningAt: null,
      isPaused: false,
      closedToday: false,
    };

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/me/businesses')) return Promise.resolve(ownerBusinessResponse());
        if (url.endsWith('/status')) return Promise.resolve(json(openStatus));
        return Promise.resolve(json({}, 404));
      }),
    );

    renderPage();

    expect(await screen.findByText('Bella Vista · Entregas a domicilio')).toBeTruthy();
    expect(screen.queryByText(/Mantilla/)).toBeNull();

    const ratingsLink = screen.getByRole('link', { name: /4,8 · 3 calificaciones/ });
    expect(ratingsLink.getAttribute('href')).toBe(
      'http://localhost:3001/negocios/panaderia-la-espiga#calificaciones',
    );
    expect(ratingsLink.getAttribute('target')).toBe('_blank');
    expect(ratingsLink.getAttribute('rel')).toBe('noopener noreferrer');
    expect(ratingsLink.getAttribute('title')).toBe('Ver calificaciones en tu ficha pública');

    fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('http://localhost:3001/negocios/panaderia-la-espiga');
      expect(screen.getByRole('button', { name: 'Enlace copiado' })).toBeTruthy();
      expect(screen.getByRole('status').textContent).toBe('Enlace copiado');
    });
  });

  it('hides rating summary when business has no ratings and tolerates clipboard rejection', async () => {
    const openStatus: OwnerBusinessStatus = {
      state: 'open',
      reason: 'within_hours',
      closesAt: null,
      nextOpeningAt: null,
      isPaused: false,
      closedToday: false,
    };

    const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/me/businesses')) {
          return Promise.resolve(ownerBusinessResponse({ ratingAverage: null, ratingCount: 0 }));
        }
        if (url.endsWith('/status')) return Promise.resolve(json(openStatus));
        return Promise.resolve(json({}, 404));
      }),
    );

    renderPage();

    const copyButton = await screen.findByRole('button', { name: 'Copiar enlace' });
    expect(screen.queryByText(/calificaci/)).toBeNull();

    fireEvent.click(copyButton);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByRole('button', { name: 'Copiar enlace' })).toBeTruthy();
  });

  it('shows pending review banner and hides public listing links when approvalStatus is pending', async () => {
    const openStatus: OwnerBusinessStatus = {
      state: 'open',
      reason: 'within_hours',
      closesAt: null,
      nextOpeningAt: null,
      isPaused: false,
      closedToday: false,
    };

    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/me/businesses')) {
          return Promise.resolve(
            ownerBusinessResponse({ approvalStatus: 'pending', rejectionReason: null }),
          );
        }
        if (url.endsWith('/status')) return Promise.resolve(json(openStatus));
        return Promise.resolve(json({}, 404));
      }),
    );

    renderPage();

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Tu negocio está en revisión' }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'Revisamos cada comercio antes de publicarlo en AcáNomás. Mientras tanto podés completar tus horarios, foto y medios de pago.',
      ),
    ).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Ver ficha pública' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Copiar enlace' })).toBeNull();
  });

  it('shows rejected alert banner with reason and edit link, hiding public links when approvalStatus is rejected', async () => {
    const openStatus: OwnerBusinessStatus = {
      state: 'open',
      reason: 'within_hours',
      closesAt: null,
      nextOpeningAt: null,
      isPaused: false,
      closedToday: false,
    };

    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/me/businesses')) {
          return Promise.resolve(
            ownerBusinessResponse({
              approvalStatus: 'rejected',
              rejectionReason: 'Falta completar el teléfono de contacto.',
            }),
          );
        }
        if (url.endsWith('/status')) return Promise.resolve(json(openStatus));
        return Promise.resolve(json({}, 404));
      }),
    );

    renderPage();

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Tu negocio necesita ajustes antes de publicarse',
      }),
    ).toBeTruthy();
    expect(screen.getByText(/Falta completar el teléfono de contacto\./)).toBeTruthy();
    const editLink = screen.getByRole('link', { name: 'Editar datos y volver a enviar' });
    expect(editLink.getAttribute('href')).toBe('/mi-ficha');
    expect(screen.queryByRole('link', { name: 'Ver ficha pública' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Copiar enlace' })).toBeNull();
  });
});
