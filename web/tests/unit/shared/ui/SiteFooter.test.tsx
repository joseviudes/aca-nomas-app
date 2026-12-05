// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { env } from '@/config/env';
import { SiteFooter } from '@/shared/ui/SiteFooter';

afterEach(() => {
  cleanup();
});

describe('SiteFooter', () => {
  it('renders brand info and discreet owner access links to the panel', () => {
    render(<SiteFooter />);

    expect(screen.getByText('acánomás')).toBeTruthy();
    expect(screen.getByText('Mantilla, Corrientes')).toBeTruthy();
    expect(screen.getByText('¿Tenés un negocio?')).toBeTruthy();

    const loginLink = screen.getByRole<HTMLAnchorElement>('link', { name: 'Ingresá al panel' });
    const registerLink = screen.getByRole<HTMLAnchorElement>('link', { name: 'Registrate' });

    expect(loginLink.getAttribute('href')).toBe(`${env.NEXT_PUBLIC_PANEL_URL}/ingresar`);
    expect(registerLink.getAttribute('href')).toBe(`${env.NEXT_PUBLIC_PANEL_URL}/registro`);
  });
});
