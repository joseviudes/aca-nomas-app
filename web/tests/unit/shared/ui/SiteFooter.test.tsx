// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { env } from '@/config/env';
import { SiteFooter } from '@/shared/ui/SiteFooter';

afterEach(() => {
  cleanup();
});

describe('SiteFooter', () => {
  it('renders brand info, explore links, and discreet owner access to the panel', () => {
    render(<SiteFooter />);

    expect(screen.getByText('AcáNomás')).toBeTruthy();
    expect(screen.getByText('Corrientes, Argentina')).toBeTruthy();

    const registerLink = screen.getByRole<HTMLAnchorElement>('link', { name: 'Sumá tu negocio' });
    const loginLink = screen.getByRole<HTMLAnchorElement>('link', { name: 'Acceso al panel' });
    const openNowLink = screen.getByRole<HTMLAnchorElement>('link', { name: 'Abiertos ahora' });

    expect(registerLink.getAttribute('href')).toBe(`${env.NEXT_PUBLIC_PANEL_URL}/registro`);
    expect(loginLink.getAttribute('href')).toBe(`${env.NEXT_PUBLIC_PANEL_URL}/ingresar`);
    expect(openNowLink.getAttribute('href')).toBe('/?abierto=si');
  });
});
