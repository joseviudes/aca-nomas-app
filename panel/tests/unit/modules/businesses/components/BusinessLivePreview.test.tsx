// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BusinessLivePreview } from '../../../../../src/modules/businesses/components/BusinessLivePreview';
import type {
  BusinessProfileFormValues,
  Category,
  LocalityOption,
} from '../../../../../src/modules/businesses/schemas/business-profile.schema';

const CATEGORIES: Category[] = [
  { slug: 'panaderia', name: 'Panadería' },
  { slug: 'almacen', name: 'Almacén' },
];

const LOCALITIES: LocalityOption[] = [
  {
    slug: 'bella-vista',
    name: 'Bella Vista',
    province: 'Corrientes',
    lat: -28.5082,
    lng: -59.0445,
  },
];

const BASE_VALUES: BusinessProfileFormValues = {
  name: 'Panadería La Espiga',
  categorySlug: 'panaderia',
  localitySlug: 'bella-vista',
  description: 'Pan casero y facturas recién horneadas.',
  whatsapp: '+5493794123456',
  whatsappPublic: true,
  instagram: 'panaderialaespiga',
  instagramPublic: false,
  paymentMethods: ['cash', 'mercado_pago'],
  offersDelivery: true,
  lat: null,
  lng: null,
};

afterEach(() => {
  cleanup();
});

describe('BusinessLivePreview', () => {
  it('renders listing view by default and switches to business page view without interactive links or submit buttons', () => {
    const { container } = render(
      <BusinessLivePreview
        values={BASE_VALUES}
        categories={CATEGORIES}
        localities={LOCALITIES}
        photoUrl="https://cdn.example.com/panaderia.jpg"
        isPaused={false}
      />,
    );

    expect(screen.getByRole('tab', { name: 'En el listado' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(
      screen.getByText('Así aparece tu negocio junto a los demás en la pantalla principal.'),
    ).toBeTruthy();
    expect(screen.getByText('Panadería La Espiga')).toBeTruthy();
    expect(screen.getByText('Panadería')).toBeTruthy();
    expect(screen.getByText('Bella Vista')).toBeTruthy();
    expect(screen.getByText('Hace envíos')).toBeTruthy();
    expect(screen.getByText('Ver ficha →')).toBeTruthy();
    expect(screen.getByText('Abierto')).toBeTruthy();
    // La descripción no se muestra en la tarjeta del listado (paridad con web/BusinessCard).
    expect(screen.queryByText('Pan casero y facturas recién horneadas.')).toBeNull();
    expect(container.querySelector('.aspect-16\\/10.rounded-none')).toBeTruthy();
    expect(container.querySelectorAll('a').length).toBe(0);
    expect(container.querySelectorAll('button[type="submit"]').length).toBe(0);

    fireEvent.click(screen.getByRole('tab', { name: 'Página del negocio' }));

    expect(
      screen.getByRole('tab', { name: 'Página del negocio' }).getAttribute('aria-selected'),
    ).toBe('true');
    expect(
      screen.getByText(
        'Así ven tu página completa cuando tocan tu negocio para ver horarios y contacto.',
      ),
    ).toBeTruthy();
    expect(screen.getByText('Panadería · Bella Vista')).toBeTruthy();
    expect(screen.queryByText(/Mantilla/)).toBeNull();
    expect(screen.getByText('Pan casero y facturas recién horneadas.')).toBeTruthy();
    expect(screen.getByText('Escribir por WhatsApp')).toBeTruthy();
    // Instagram está oculto (RN-06).
    expect(screen.queryByText('Ver Instagram')).toBeNull();
    expect(screen.getByText('Efectivo')).toBeTruthy();
    expect(screen.getByText('Transferencia')).toBeTruthy();
    expect(screen.queryByText('Mercado Pago')).toBeNull();
    expect(screen.getByText('Hace entregas')).toBeTruthy();
    expect(container.querySelectorAll('a').length).toBe(0);
    expect(container.querySelectorAll('button[type="submit"]').length).toBe(0);
  });

  it('shows Paused badge, hides empty contact and payment sections, and falls back on broken image', () => {
    render(
      <BusinessLivePreview
        values={{
          ...BASE_VALUES,
          whatsappPublic: false,
          instagramPublic: false,
          paymentMethods: [],
          offersDelivery: false,
        }}
        categories={CATEGORIES}
        photoUrl="https://cdn.example.com/broken.jpg"
        isPaused={true}
      />,
    );

    expect(screen.getByText('Pausado')).toBeTruthy();
    expect(screen.getByText('Solo en local')).toBeTruthy();

    fireEvent.click(screen.getByRole('tab', { name: 'Página del negocio' }));

    expect(screen.getByText('Sin canales públicos visibles.')).toBeTruthy();
    expect(screen.queryByText('Pagos y entregas')).toBeNull();

    const img = screen.getByAltText('Foto de Panadería La Espiga');
    fireEvent.error(img);
    expect(screen.getByText('Sin foto')).toBeTruthy();
  });
});
