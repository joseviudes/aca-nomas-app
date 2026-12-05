// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BusinessPhoto } from '@/modules/businesses/components/BusinessPhoto';

afterEach(() => {
  cleanup();
});

const PHOTO_URL = 'https://cdn.example.com/businesses/panaderia-la-espiga.jpg';

describe('BusinessPhoto', () => {
  it('renders the placeholder in card variant when photoUrl is null', () => {
    const { container } = render(
      <BusinessPhoto photoUrl={null} businessName="Panadería La Espiga" variant="card" />,
    );

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('P').getAttribute('aria-hidden')).toBe('true');

    const label = screen.getByText('Sin foto');
    expect(label.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders the placeholder in detail variant when photoUrl is null', () => {
    const { container } = render(
      <BusinessPhoto photoUrl={null} businessName="Panadería La Espiga" variant="detail" />,
    );

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('P').getAttribute('aria-hidden')).toBe('true');

    const label = screen.getByText('Sin foto');
    expect(label.getAttribute('aria-hidden')).toBeNull();
  });

  it('renders a lazy decorative image in card variant when photoUrl is set', () => {
    const { container } = render(
      <BusinessPhoto photoUrl={PHOTO_URL} businessName="Panadería La Espiga" variant="card" />,
    );

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe(PHOTO_URL);
    expect(img?.getAttribute('alt')).toBe('');
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(screen.queryByText('Sin foto')).toBeNull();
  });

  it('renders an eager described image in detail variant when photoUrl is set', () => {
    render(
      <BusinessPhoto photoUrl={PHOTO_URL} businessName="Panadería La Espiga" variant="detail" />,
    );

    const img = screen.getByRole<HTMLImageElement>('img', {
      name: 'Foto de Panadería La Espiga',
    });
    expect(img.getAttribute('src')).toBe(PHOTO_URL);
    expect(img.getAttribute('loading')).toBe('eager');
    expect(screen.queryByText('Sin foto')).toBeNull();
  });

  it('falls back to the placeholder when the image fails to load', () => {
    const { container } = render(
      <BusinessPhoto photoUrl={PHOTO_URL} businessName="Panadería La Espiga" variant="detail" />,
    );

    const img = screen.getByRole('img', { name: 'Foto de Panadería La Espiga' });
    fireEvent.error(img);

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('P')).toBeTruthy();
    expect(screen.getByText('Sin foto')).toBeTruthy();
  });

  it('retries rendering when photoUrl changes after an error', () => {
    const { rerender } = render(
      <BusinessPhoto photoUrl={PHOTO_URL} businessName="Panadería La Espiga" variant="detail" />,
    );

    fireEvent.error(screen.getByRole('img', { name: 'Foto de Panadería La Espiga' }));
    expect(screen.getByText('Sin foto')).toBeTruthy();

    const nextPhotoUrl = 'https://cdn.example.com/businesses/panaderia-la-espiga-v2.jpg';
    rerender(
      <BusinessPhoto photoUrl={nextPhotoUrl} businessName="Panadería La Espiga" variant="detail" />,
    );

    const img = screen.getByRole<HTMLImageElement>('img', {
      name: 'Foto de Panadería La Espiga',
    });
    expect(img.getAttribute('src')).toBe(nextPhotoUrl);
    expect(screen.queryByText('Sin foto')).toBeNull();
  });

  it('renders children overlays in both photo and placeholder states', () => {
    const { rerender } = render(
      <BusinessPhoto photoUrl={null} businessName="Panadería La Espiga" variant="card">
        <span>Abierto</span>
      </BusinessPhoto>,
    );

    expect(screen.getByText('Abierto')).toBeTruthy();

    rerender(
      <BusinessPhoto photoUrl={PHOTO_URL} businessName="Panadería La Espiga" variant="card">
        <span>Abierto</span>
      </BusinessPhoto>,
    );

    expect(screen.getByText('Abierto')).toBeTruthy();
  });
});
