// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { businessListFixture } from '@/modules/businesses/api/businesses.fixtures';
import { BusinessCard } from '@/modules/businesses/components/BusinessCard';

afterEach(() => {
  cleanup();
});

const [baseBusiness] = businessListFixture({ page: 1, limit: 1 }).data;

describe('BusinessCard', () => {
  it('shows the placeholder when photoUrl is null', () => {
    const { container } = render(<BusinessCard business={{ ...baseBusiness, photoUrl: null }} />);

    expect(container.querySelector('img')).toBeNull();
    const placeholder = screen.getByTestId('business-photo-placeholder');
    expect(placeholder.querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('heading', { level: 3, name: baseBusiness.name })).toBeTruthy();
  });

  it('shows the business photo when photoUrl is set', () => {
    const photoUrl = 'https://cdn.example.com/businesses/almacen-el-colibri.jpg';
    const { container } = render(<BusinessCard business={{ ...baseBusiness, photoUrl }} />);

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe(photoUrl);
    expect(img?.getAttribute('alt')).toBe('');
    expect(screen.queryByTestId('business-photo-placeholder')).toBeNull();
  });

  it('shows only the category name when distanceLabel is omitted', () => {
    render(<BusinessCard business={baseBusiness} />);

    expect(screen.getByText(baseBusiness.category.name)).toBeTruthy();
  });

  it('shows category and distance when distanceLabel is provided', () => {
    render(<BusinessCard business={baseBusiness} distanceLabel="350 m" />);

    expect(screen.getByText(`${baseBusiness.category.name} · 350 m`)).toBeTruthy();
  });

  it('shows the locality name in a separate line only when showLocality is true', () => {
    const { rerender } = render(<BusinessCard business={baseBusiness} distanceLabel="350 m" />);
    expect(screen.queryByText(baseBusiness.locality.name)).toBeNull();

    rerender(<BusinessCard business={baseBusiness} distanceLabel="350 m" showLocality />);
    expect(screen.getByText(`${baseBusiness.category.name} · 350 m`)).toBeTruthy();
    expect(screen.getByText(baseBusiness.locality.name)).toBeTruthy();
  });

  it('opens the detail page from both the card body and "Ver ficha" in list mode', () => {
    render(<BusinessCard business={baseBusiness} />);

    const heading = screen.getByRole('heading', { level: 3, name: baseBusiness.name });
    expect(heading.closest('a')).toBeNull();

    const bodyLink = screen.getByRole<HTMLAnchorElement>('link', {
      name: `Abrir ficha de ${baseBusiness.name}`,
    });
    const footerLink = screen.getByRole<HTMLAnchorElement>('link', {
      name: `Ver ficha de ${baseBusiness.name}`,
    });
    expect(bodyLink.getAttribute('href')).toBe(`/negocios/${baseBusiness.slug}`);
    expect(footerLink.getAttribute('href')).toBe(`/negocios/${baseBusiness.slug}`);
  });

  it('switches the card body action to focus the map when selectOnCardClick is enabled', () => {
    const onSelect = vi.fn();
    const { rerender } = render(<BusinessCard business={baseBusiness} onSelect={onSelect} />);

    expect(screen.getByRole('link', { name: `Abrir ficha de ${baseBusiness.name}` })).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: `Enfocar ${baseBusiness.name} en el mapa` }),
    ).toBeNull();

    rerender(<BusinessCard business={baseBusiness} onSelect={onSelect} selectOnCardClick />);

    expect(screen.queryByRole('link', { name: `Abrir ficha de ${baseBusiness.name}` })).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: `Enfocar ${baseBusiness.name} en el mapa` }),
    );
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
