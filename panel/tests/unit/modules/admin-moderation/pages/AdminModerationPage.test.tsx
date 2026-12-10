// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AdminModerationPage,
  type AdminBusinessItem,
} from '../../../../../src/modules/admin-moderation';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const PENDING_BUSINESS: AdminBusinessItem = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  description: 'Pan casero, facturas y tortas por encargo.',
  photoUrl: 'https://cdn.acanomas.ar/panaderia.webp',
  approvalStatus: 'pending',
  rejectionReason: null,
  createdAt: '2026-12-08T11:00:00.000Z',
  lat: -28.7506,
  lng: -58.6537,
  offersDelivery: true,
  paymentMethods: ['cash', 'transfer', 'mercado_pago', 'card'],
  contactChannels: [
    { type: 'whatsapp', value: '+5493794123456', isPublic: true },
    { type: 'instagram', value: 'laespiga.ctes', isPublic: false },
  ],
  category: { slug: 'panaderia', name: 'Panadería' },
  locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
  owner: { email: 'owner1@example.com', name: 'Juan Pérez' },
};

const APPROVED_BUSINESS: AdminBusinessItem = {
  ...PENDING_BUSINESS,
  slug: 'kiosco-el-sol',
  name: 'Kiosco El Sol',
  photoUrl: null,
  approvalStatus: 'approved',
  rejectionReason: null,
  lat: null,
  lng: null,
  offersDelivery: false,
  paymentMethods: ['cash'],
  contactChannels: [],
  owner: { email: 'kiosco@example.com', name: null },
};

const REJECTED_BUSINESS: AdminBusinessItem = {
  ...PENDING_BUSINESS,
  slug: 'ferreteria-norte',
  name: 'Ferretería Norte',
  photoUrl: null,
  approvalStatus: 'rejected',
  rejectionReason: 'Falta completar los datos de contacto.',
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('AdminModerationPage', () => {
  it('loads pending businesses and displays details, photo, owner, and actions', async () => {
    const fetchMock = vi.fn((input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/admin/businesses?status=pending')) {
        return Promise.resolve(json({ data: [PENDING_BUSINESS] }));
      }
      return Promise.resolve(json({}, 404));
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AdminModerationPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Solicitudes de negocios' })).toBeTruthy();
    expect(
      screen.getByText('Revisá y aprobá los comercios antes de que aparezcan en la web pública.'),
    ).toBeTruthy();

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Panadería La Espiga' }),
    ).toBeTruthy();
    expect(screen.getByText('Panadería · Mantilla, Corrientes')).toBeTruthy();
    expect(screen.getByText('Pan casero, facturas y tortas por encargo.')).toBeTruthy();
    expect(screen.getByText('Juan Pérez (owner1@example.com)')).toBeTruthy();
    expect(screen.getByText('Pendiente')).toBeTruthy();
    expect(screen.getByAltText('Foto de Panadería La Espiga').getAttribute('src')).toBe(
      'https://cdn.acanomas.ar/panaderia.webp',
    );

    const whatsappLink = screen.getByRole('link', { name: 'WhatsApp: +5493794123456' });
    expect(whatsappLink.getAttribute('href')).toBe('https://wa.me/5493794123456');

    const instagramLink = screen.getByRole('link', { name: '@laespiga.ctes' });
    expect(instagramLink.getAttribute('href')).toBe('https://instagram.com/laespiga.ctes');
    expect(screen.getByText('(oculto)')).toBeTruthy();

    expect(screen.getByText('Hace envíos')).toBeTruthy();
    expect(screen.getByText('Efectivo')).toBeTruthy();
    expect(screen.getAllByText('Transferencia')).toHaveLength(1);
    expect(screen.getByText('Tarjeta')).toBeTruthy();

    const mapsLink = screen.getByRole('link', { name: 'Ver ubicación en Google Maps' });
    expect(mapsLink.getAttribute('href')).toBe('https://www.google.com/maps?q=-28.7506,-58.6537');

    expect(screen.getByRole('button', { name: 'Aprobar' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Rechazar' })).toBeTruthy();
  });

  it('switches filter tabs, shows rejection reason on rejected cards, and handles empty states', async () => {
    const fetchMock = vi.fn((input: string | URL) => {
      const url = String(input);
      if (url.endsWith('/admin/businesses?status=pending')) {
        return Promise.resolve(json({ data: [] }));
      }
      if (url.endsWith('/admin/businesses?status=approved')) {
        return Promise.resolve(json({ data: [APPROVED_BUSINESS] }));
      }
      if (url.endsWith('/admin/businesses?status=rejected')) {
        return Promise.resolve(json({ data: [REJECTED_BUSINESS] }));
      }
      return Promise.resolve(json({}, 404));
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AdminModerationPage />);

    expect(await screen.findByText('No hay negocios pendientes de revisión.')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'Aprobados' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Kiosco El Sol' })).toBeTruthy();
    expect(screen.getByText('kiosco@example.com')).toBeTruthy();
    expect(screen.getByText('Sin canales de contacto')).toBeTruthy();
    expect(screen.getByText('Solo en local')).toBeTruthy();
    expect(screen.getByText('Sin ubicación en el mapa')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Aprobar' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Rechazar' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Dar de baja' })).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'Rechazados' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Ferretería Norte' })).toBeTruthy();
    expect(screen.getByText(/Falta completar los datos de contacto\./)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Aprobar' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Rechazar' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Dar de baja' })).toBeNull();
  });

  it('shows error state with retry and recovers when clicking Reintentar', async () => {
    let attempts = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(() => {
        attempts += 1;
        if (attempts === 1) return Promise.reject(new TypeError('network error'));
        return Promise.resolve(json({ data: [PENDING_BUSINESS] }));
      }),
    );

    render(<AdminModerationPage />);

    expect(await screen.findByRole('alert')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Panadería La Espiga' }),
    ).toBeTruthy();
    expect(attempts).toBe(2);
  });

  it('approves a business, refreshes the list, and announces status', async () => {
    let listCalls = 0;
    const fetchMock = vi.fn((input: string | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/admin/businesses?status=pending')) {
        listCalls += 1;
        return Promise.resolve(json({ data: listCalls === 1 ? [PENDING_BUSINESS] : [] }));
      }
      if (
        url.endsWith('/admin/businesses/panaderia-la-espiga/approve') &&
        init?.method === 'POST'
      ) {
        return Promise.resolve(
          json({ business: { ...PENDING_BUSINESS, approvalStatus: 'approved' } }),
        );
      }
      return Promise.resolve(json({}, 404));
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AdminModerationPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Aprobar' }));

    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe('Negocio aprobado y publicado.');
      expect(screen.getByText('No hay negocios pendientes de revisión.')).toBeTruthy();
    });
  });

  it('expands inline reject form, submits optional reason, refreshes list, and announces status', async () => {
    let listCalls = 0;
    let capturedBody: string | undefined;
    const fetchMock = vi.fn((input: string | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/admin/businesses?status=pending')) {
        listCalls += 1;
        return Promise.resolve(json({ data: listCalls === 1 ? [PENDING_BUSINESS] : [] }));
      }
      if (url.endsWith('/admin/businesses/panaderia-la-espiga/reject') && init?.method === 'POST') {
        capturedBody = typeof init.body === 'string' ? init.body : undefined;
        return Promise.resolve(
          json({
            business: {
              ...PENDING_BUSINESS,
              approvalStatus: 'rejected',
              rejectionReason: 'Dirección incompleta',
            },
          }),
        );
      }
      return Promise.resolve(json({}, 404));
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AdminModerationPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Rechazar' }));

    const reasonInput = screen.getByLabelText('Motivo (opcional)') as HTMLInputElement;
    expect(reasonInput.maxLength).toBe(200);

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByLabelText('Motivo (opcional)')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Rechazar' }));
    fireEvent.change(screen.getByLabelText('Motivo (opcional)'), {
      target: { value: '  Dirección incompleta  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar rechazo' }));

    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe('Solicitud rechazada.');
      expect(screen.getByText('No hay negocios pendientes de revisión.')).toBeTruthy();
    });
    expect(JSON.parse(capturedBody ?? '{}')).toEqual({ reason: 'Dirección incompleta' });
  });

  it('deactivates an approved business using Dar de baja copy and announces status', async () => {
    let approvedCalls = 0;
    const fetchMock = vi.fn((input: string | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/admin/businesses?status=pending')) {
        return Promise.resolve(json({ data: [] }));
      }
      if (url.endsWith('/admin/businesses?status=approved')) {
        approvedCalls += 1;
        return Promise.resolve(json({ data: approvedCalls === 1 ? [APPROVED_BUSINESS] : [] }));
      }
      if (url.endsWith('/admin/businesses/kiosco-el-sol/reject') && init?.method === 'POST') {
        return Promise.resolve(
          json({
            business: {
              ...APPROVED_BUSINESS,
              approvalStatus: 'rejected',
              rejectionReason: 'Cerró el local',
            },
          }),
        );
      }
      return Promise.resolve(json({}, 404));
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AdminModerationPage />);

    expect(await screen.findByText('No hay negocios pendientes de revisión.')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'Aprobados' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Dar de baja' }));

    const reasonInput = screen.getByLabelText('Motivo (opcional)') as HTMLInputElement;
    expect(reasonInput.placeholder).toBe('Motivo para avisarle al dueño (opcional)');

    fireEvent.change(reasonInput, { target: { value: 'Cerró el local' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar baja' }));

    await waitFor(() => {
      expect(screen.getByRole('status').textContent).toBe(
        'Negocio dado de baja. Se notificó al dueño.',
      );
      expect(screen.getByText('No hay negocios aprobados todavía.')).toBeTruthy();
    });
  });
});
