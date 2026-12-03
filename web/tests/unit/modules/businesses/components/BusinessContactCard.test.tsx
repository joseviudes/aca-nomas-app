// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BusinessContactCard } from '@/modules/businesses/components/BusinessContactCard';

afterEach(() => {
  cleanup();
});

describe('BusinessContactCard', () => {
  it('renders only the copy link action when no external channels are available', () => {
    render(<BusinessContactCard slug="panaderia-la-espiga" />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Hablá directo con el local' }),
    ).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Escribir por WhatsApp' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ver Instagram' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Cómo llegar' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Copiar el enlace' })).toBeTruthy();
  });

  it('renders WhatsApp, Instagram, and Maps links with safe target attributes', () => {
    render(
      <BusinessContactCard
        slug="panaderia-la-espiga"
        contactLinks={{
          whatsappUrl: 'https://wa.me/5493794000000',
          instagramUrl: 'https://instagram.com/panaderialaespiga',
          mapsUrl: 'https://maps.google.com/?q=-28.73,-58.65',
        }}
      />,
    );

    const whatsapp = screen.getByRole<HTMLAnchorElement>('link', { name: 'Escribir por WhatsApp' });
    const instagram = screen.getByRole<HTMLAnchorElement>('link', { name: 'Ver Instagram' });
    const maps = screen.getByRole<HTMLAnchorElement>('link', { name: 'Cómo llegar' });

    expect(whatsapp.getAttribute('href')).toBe('https://wa.me/5493794000000');
    expect(whatsapp.getAttribute('target')).toBe('_blank');
    expect(whatsapp.getAttribute('rel')).toBe('noopener noreferrer');

    expect(instagram.getAttribute('href')).toBe('https://instagram.com/panaderialaespiga');
    expect(instagram.getAttribute('target')).toBe('_blank');
    expect(instagram.getAttribute('rel')).toBe('noopener noreferrer');

    expect(maps.getAttribute('href')).toBe('https://maps.google.com/?q=-28.73,-58.65');
    expect(maps.getAttribute('target')).toBe('_blank');
    expect(maps.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('omits channels whose URLs are unsafe or invalid', () => {
    render(
      <BusinessContactCard
        slug="panaderia-la-espiga"
        contactLinks={{
          whatsappUrl: 'javascript:alert(1)',
          instagramUrl: 'http://instagram.com/inseguro',
          mapsUrl: 'https://maps.google.com/?q=-28.73,-58.65',
        }}
      />,
    );

    expect(screen.queryByRole('link', { name: 'Escribir por WhatsApp' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ver Instagram' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Cómo llegar' })).toBeTruthy();
  });
});
