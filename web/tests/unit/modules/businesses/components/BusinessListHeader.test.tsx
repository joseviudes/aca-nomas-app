// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BusinessListHeader } from '@/modules/businesses/components/BusinessListHeader';

afterEach(() => {
  cleanup();
});

describe('BusinessListHeader', () => {
  it('shows business count and fallback sort subtitle without location', () => {
    render(<BusinessListHeader total={6} />);

    expect(screen.getByRole('heading', { level: 2, name: '6 negocios' })).toBeTruthy();
    expect(screen.getByText('Abiertos primero')).toBeTruthy();
    expect(screen.getByText('Abiertos primero, después por nombre')).toBeTruthy();
  });

  it('shows proximity sort subtitle when hasLocation is true', () => {
    render(<BusinessListHeader total={1} hasLocation />);

    expect(screen.getByRole('heading', { level: 2, name: '1 negocio' })).toBeTruthy();
    expect(screen.getByText('Abiertos primero')).toBeTruthy();
    expect(screen.getByText('Abiertos primero, después los más cercanos')).toBeTruthy();
  });
});
