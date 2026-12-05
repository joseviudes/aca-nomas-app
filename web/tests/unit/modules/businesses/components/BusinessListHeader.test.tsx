// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BusinessListHeader } from '@/modules/businesses/components/BusinessListHeader';

afterEach(() => {
  cleanup();
});

describe('BusinessListHeader', () => {
  it('shows plural count across all localities when no localityName is provided', () => {
    render(<BusinessListHeader total={18} />);

    expect(
      screen.getByRole('heading', { level: 2, name: '18 comercios en todas las localidades' }),
    ).toBeTruthy();
    expect(screen.queryByText(/Filtros activos:/)).toBeNull();
  });

  it('shows singular count with the active locality name', () => {
    render(<BusinessListHeader total={1} localityName="Mantilla" />);

    expect(screen.getByRole('heading', { level: 2, name: '1 comercio en Mantilla' })).toBeTruthy();
  });

  it('renders active filters summary and triggers onClearFilters when clicking Limpiar', () => {
    const onClearFilters = vi.fn();

    render(
      <BusinessListHeader
        total={4}
        localityName="Goya"
        activeCategoryName="Cafetería"
        openNow
        isNearbyActive
        onClearFilters={onClearFilters}
      />,
    );

    expect(screen.getByRole('heading', { level: 2, name: '4 comercios en Goya' })).toBeTruthy();
    expect(
      screen.getByText('Filtros activos: Cafetería · Abiertos ahora · Cerca mío'),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar' }));
    expect(onClearFilters).toHaveBeenCalledTimes(1);
  });
});
