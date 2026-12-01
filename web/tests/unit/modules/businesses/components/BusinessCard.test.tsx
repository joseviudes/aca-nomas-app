// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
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
    expect(screen.getByText('Sin foto')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: baseBusiness.name })).toBeTruthy();
  });

  it('shows the business photo when photoUrl is set', () => {
    const photoUrl = 'https://cdn.example.com/businesses/almacen-el-colibri.jpg';
    const { container } = render(<BusinessCard business={{ ...baseBusiness, photoUrl }} />);

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.getAttribute('src')).toBe(photoUrl);
    expect(img?.getAttribute('alt')).toBe('');
    expect(screen.queryByText('Sin foto')).toBeNull();
  });

  it('shows only the category name when distanceLabel is omitted', () => {
    render(<BusinessCard business={baseBusiness} />);

    expect(screen.getByText(baseBusiness.category.name)).toBeTruthy();
  });

  it('shows category and distance when distanceLabel is provided', () => {
    render(<BusinessCard business={baseBusiness} distanceLabel="350 m" />);

    expect(screen.getByText(`${baseBusiness.category.name} · 350 m`)).toBeTruthy();
  });
});
