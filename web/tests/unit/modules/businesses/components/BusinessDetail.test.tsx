// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { businessDetailFixture } from '@/modules/businesses/api/businesses.fixtures';
import { BusinessDetail } from '@/modules/businesses/components/BusinessDetail';

afterEach(() => {
  cleanup();
});

const baseBusiness = businessDetailFixture('panaderia-la-espiga')!;
const NOW = new Date('2026-11-17T13:00:00.000Z');

describe('BusinessDetail', () => {
  it('shows the placeholder when photoUrl is null', () => {
    const { container } = render(
      <BusinessDetail business={{ ...baseBusiness, photoUrl: null }} now={NOW} />,
    );

    expect(container.querySelector('img')).toBeNull();
    const placeholder = screen.getByRole('img', {
      name: `Imagen ilustrativa de ${baseBusiness.category.name}`,
    });
    expect(placeholder.getAttribute('data-testid')).toBe('business-photo-placeholder');
    expect(placeholder.querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: baseBusiness.name })).toBeTruthy();
  });

  it('shows the locality next to the category above the business name', () => {
    render(<BusinessDetail business={baseBusiness} now={NOW} />);

    expect(
      screen.getByText(`${baseBusiness.category.name} · ${baseBusiness.locality.name}`),
    ).toBeTruthy();
  });

  it('shows the business photo when photoUrl is set', () => {
    const photoUrl = 'https://cdn.example.com/businesses/panaderia-la-espiga.jpg';
    render(<BusinessDetail business={{ ...baseBusiness, photoUrl }} now={NOW} />);

    const img = screen.getByRole<HTMLImageElement>('img', {
      name: `Foto de ${baseBusiness.name}`,
    });
    expect(img.getAttribute('src')).toBe(photoUrl);
    expect(screen.queryByTestId('business-photo-placeholder')).toBeNull();
  });

  it('integrates payment tags and weekly schedule inside the unified article surface', () => {
    render(<BusinessDetail business={baseBusiness} now={NOW} />);

    const article = screen.getByRole('article');
    expect(
      article.contains(screen.getByRole('heading', { level: 2, name: 'Pagos y entregas' })),
    ).toBe(true);
    expect(article.contains(screen.getByRole('heading', { level: 2, name: 'Horario' }))).toBe(true);
  });

  it('omits the payment section when there are no payment methods and delivery is false', () => {
    render(
      <BusinessDetail
        business={{ ...baseBusiness, paymentMethods: [], offersDelivery: false }}
        now={NOW}
      />,
    );

    expect(screen.queryByRole('heading', { level: 2, name: 'Pagos y entregas' })).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Horario' })).toBeTruthy();
  });

  it('links the RatingBadge to #calificaciones when the business has ratings', () => {
    const { rerender } = render(
      <BusinessDetail
        business={{ ...baseBusiness, ratingAverage: 4.8, ratingCount: 5 }}
        now={NOW}
      />,
    );

    const anchor = screen.getByRole<HTMLAnchorElement>('link', {
      name: /Calificación 4,8 de 5/i,
    });
    expect(anchor.getAttribute('href')).toBe('#calificaciones');

    rerender(
      <BusinessDetail
        business={{ ...baseBusiness, ratingAverage: null, ratingCount: 0 }}
        now={NOW}
      />,
    );
    expect(screen.queryByRole('link', { name: /Calificación/i })).toBeNull();
  });
});
