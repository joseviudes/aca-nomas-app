// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BusinessListHeader } from '@/modules/businesses/components/BusinessListHeader';

afterEach(() => {
  cleanup();
});

describe('BusinessListHeader', () => {
  it('shows plural business count', () => {
    render(<BusinessListHeader total={6} />);

    expect(screen.getByRole('heading', { level: 2, name: '6 negocios' })).toBeTruthy();
  });

  it('shows singular business count', () => {
    render(<BusinessListHeader total={1} />);

    expect(screen.getByRole('heading', { level: 2, name: '1 negocio' })).toBeTruthy();
  });
});
