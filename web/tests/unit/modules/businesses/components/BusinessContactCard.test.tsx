// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BusinessContactCard } from '@/modules/businesses/components/BusinessContactCard';

afterEach(() => {
  cleanup();
});

describe('BusinessContactCard', () => {
  it('renders only the copy link action when there are no channels and directionsUrl is null', () => {
    render(<BusinessContactCard slug="panaderia-la-espiga" channels={[]} directionsUrl={null} />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Hablá directo con el local' }),
    ).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Escribir por WhatsApp' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ver Instagram' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Cómo llegar' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Copiar el enlace' })).toBeTruthy();
  });

  it('renders WhatsApp, Instagram, and directions links directly from the contract with safe target attributes', () => {
    const whatsappUrl =
      'https://wa.me/5493794123456?text=Hola%2C%20vi%20tu%20negocio%20en%20Ac%C3%A1N%C3%B3mas%20y%20quiero%20hacerte%20una%20consulta.';
    const instagramUrl = 'https://www.instagram.com/laespiga.ctes';
    const directionsUrl = 'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537';

    render(
      <BusinessContactCard
        slug="panaderia-la-espiga"
        channels={[
          { type: 'whatsapp', value: '+5493794123456', url: whatsappUrl },
          { type: 'instagram', value: 'laespiga.ctes', url: instagramUrl },
        ]}
        directionsUrl={directionsUrl}
      />,
    );

    const whatsapp = screen.getByRole<HTMLAnchorElement>('link', { name: 'Escribir por WhatsApp' });
    const instagram = screen.getByRole<HTMLAnchorElement>('link', { name: 'Ver Instagram' });
    const maps = screen.getByRole<HTMLAnchorElement>('link', { name: 'Cómo llegar' });

    expect(whatsapp.getAttribute('href')).toBe(whatsappUrl);
    expect(whatsapp.getAttribute('target')).toBe('_blank');
    expect(whatsapp.getAttribute('rel')).toBe('noopener noreferrer');

    expect(instagram.getAttribute('href')).toBe(instagramUrl);
    expect(instagram.getAttribute('target')).toBe('_blank');
    expect(instagram.getAttribute('rel')).toBe('noopener noreferrer');

    expect(maps.getAttribute('href')).toBe(directionsUrl);
    expect(maps.getAttribute('target')).toBe('_blank');
    expect(maps.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('hides directions when directionsUrl is null even if channels are visible', () => {
    render(
      <BusinessContactCard
        slug="kiosco-el-recreo"
        channels={[
          {
            type: 'whatsapp',
            value: '+5493794000002',
            url: 'https://wa.me/5493794000002',
          },
        ]}
        directionsUrl={null}
      />,
    );

    expect(screen.getByRole('link', { name: 'Escribir por WhatsApp' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Ver Instagram' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Cómo llegar' })).toBeNull();
  });

  it('omits channels whose URLs are unsafe or invalid', () => {
    render(
      <BusinessContactCard
        slug="panaderia-la-espiga"
        channels={[
          { type: 'whatsapp', value: '+5493794123456', url: 'javascript:alert(1)' },
          { type: 'instagram', value: 'inseguro', url: 'http://www.instagram.com/inseguro' },
        ]}
        directionsUrl="https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537"
      />,
    );

    expect(screen.queryByRole('link', { name: 'Escribir por WhatsApp' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ver Instagram' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Cómo llegar' })).toBeTruthy();
  });
});
