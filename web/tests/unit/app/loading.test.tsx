// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import Loading from '@/app/loading';

afterEach(() => {
  cleanup();
});

describe('Loading', () => {
  it('renders an accessible loading skeleton', () => {
    render(<Loading />);

    const status = screen.getByRole('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(screen.getByText('Cargando…')).toBeTruthy();
  });
});
