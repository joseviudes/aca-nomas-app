// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BusinessPhoto } from '@/modules/businesses/components/BusinessPhoto';

afterEach(() => {
  cleanup();
});

const PHOTO_URL = 'https://cdn.example.com/businesses/panaderia-la-espiga.jpg';

describe('BusinessPhoto', () => {
  it('renders a decorative category icon placeholder in card variant when photoUrl is null', () => {
    const { container } = render(
      <BusinessPhoto
        photoUrl={null}
        businessName="Panadería La Espiga"
        categorySlug="panaderia"
        categoryName="Panadería"
        variant="card"
      />,
    );

    expect(container.querySelector('img')).toBeNull();
    const placeholder = screen.getByTestId('business-photo-placeholder');
    expect(placeholder.getAttribute('aria-hidden')).toBe('true');
    expect(placeholder.querySelector('svg')).not.toBeNull();
    expect(screen.queryByText('Sin foto')).toBeNull();
  });

  it('renders an accessible category icon placeholder in detail variant when photoUrl is null', () => {
    const { container } = render(
      <BusinessPhoto
        photoUrl={null}
        businessName="Panadería La Espiga"
        categorySlug="panaderia"
        categoryName="Panadería"
        variant="detail"
      />,
    );

    expect(container.querySelector('img')).toBeNull();
    const placeholder = screen.getByRole('img', { name: 'Imagen ilustrativa de Panadería' });
    expect(placeholder.getAttribute('data-testid')).toBe('business-photo-placeholder');
    expect(placeholder.querySelector('svg')).not.toBeNull();
    expect(screen.queryByText('Sin foto')).toBeNull();
  });

  it('falls back to businessName in aria-label when categoryName is omitted in detail variant', () => {
    render(<BusinessPhoto photoUrl={null} businessName="Panadería La Espiga" variant="detail" />);

    const placeholder = screen.getByRole('img', { name: 'Sin foto de Panadería La Espiga' });
    expect(placeholder.querySelector('svg')).not.toBeNull();
  });

  it('renders a lazy decorative image in card variant when photoUrl is set', () => {
    const { container } = render(
      <BusinessPhoto
        photoUrl={PHOTO_URL}
        businessName="Panadería La Espiga"
        categorySlug="panaderia"
        categoryName="Panadería"
        variant="card"
      />,
    );

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe(PHOTO_URL);
    expect(img?.getAttribute('alt')).toBe('');
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(screen.queryByTestId('business-photo-placeholder')).toBeNull();
  });

  it('renders an eager described image in detail variant when photoUrl is set', () => {
    render(
      <BusinessPhoto
        photoUrl={PHOTO_URL}
        businessName="Panadería La Espiga"
        categorySlug="panaderia"
        categoryName="Panadería"
        variant="detail"
      />,
    );

    const img = screen.getByRole<HTMLImageElement>('img', {
      name: 'Foto de Panadería La Espiga',
    });
    expect(img.getAttribute('src')).toBe(PHOTO_URL);
    expect(img.getAttribute('loading')).toBe('eager');
    expect(screen.queryByTestId('business-photo-placeholder')).toBeNull();
  });

  it('falls back to the placeholder when the image fails to load', () => {
    const { container } = render(
      <BusinessPhoto
        photoUrl={PHOTO_URL}
        businessName="Panadería La Espiga"
        categorySlug="panaderia"
        categoryName="Panadería"
        variant="detail"
      />,
    );

    const img = screen.getByRole('img', { name: 'Foto de Panadería La Espiga' });
    fireEvent.error(img);

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByTestId('business-photo-placeholder')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Imagen ilustrativa de Panadería' })).toBeTruthy();
  });

  it('retries rendering when photoUrl changes after an error', () => {
    const { rerender } = render(
      <BusinessPhoto
        photoUrl={PHOTO_URL}
        businessName="Panadería La Espiga"
        categorySlug="panaderia"
        categoryName="Panadería"
        variant="detail"
      />,
    );

    fireEvent.error(screen.getByRole('img', { name: 'Foto de Panadería La Espiga' }));
    expect(screen.getByTestId('business-photo-placeholder')).toBeTruthy();

    const nextPhotoUrl = 'https://cdn.example.com/businesses/panaderia-la-espiga-v2.jpg';
    rerender(
      <BusinessPhoto
        photoUrl={nextPhotoUrl}
        businessName="Panadería La Espiga"
        categorySlug="panaderia"
        categoryName="Panadería"
        variant="detail"
      />,
    );

    const img = screen.getByRole<HTMLImageElement>('img', {
      name: 'Foto de Panadería La Espiga',
    });
    expect(img.getAttribute('src')).toBe(nextPhotoUrl);
    expect(screen.queryByTestId('business-photo-placeholder')).toBeNull();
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
