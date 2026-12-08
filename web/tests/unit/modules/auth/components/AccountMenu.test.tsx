// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountMenu } from '@/modules/auth/components/AccountMenu';

const logoutMock = vi.fn();
const openAuthModalMock = vi.fn();
let authState: {
  status: 'loading' | 'authenticated' | 'guest';
  user: { id: string; name: string | null; email: string; role: 'customer' } | null;
  logout: () => Promise<void>;
  openAuthModal: (mode: 'login' | 'register') => void;
} = { status: 'guest', user: null, logout: logoutMock, openAuthModal: openAuthModalMock };

vi.mock('@/modules/auth/hooks/auth-context', () => ({
  useAuth: () => authState,
}));

beforeEach(() => {
  logoutMock.mockReset();
  logoutMock.mockResolvedValue(undefined);
  openAuthModalMock.mockReset();
  authState = { status: 'guest', user: null, logout: logoutMock, openAuthModal: openAuthModalMock };
});

afterEach(() => {
  cleanup();
});

describe('AccountMenu', () => {
  it('opens auth modal for login and register and shows mobile panel CTA when opened as guest', () => {
    render(<AccountMenu panelRegisterUrl="http://localhost:5173/registro" />);

    const trigger = screen.getByRole('button', { name: 'Menú de cuenta' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    expect(screen.getByRole('menuitem', { name: 'Sumá tu negocio' }).getAttribute('href')).toBe(
      'http://localhost:5173/registro',
    );

    fireEvent.click(screen.getByRole('menuitem', { name: 'Iniciar sesión' }));
    expect(openAuthModalMock).toHaveBeenCalledWith('login');
    expect(screen.queryByRole('menu')).toBeNull();

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Crear cuenta' }));
    expect(openAuthModalMock).toHaveBeenCalledWith('register');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('shows user name (never email), saved businesses link, and logout when authenticated', () => {
    authState = {
      status: 'authenticated',
      user: { id: 'u1', name: 'Lucía Gómez', email: 'lucia@gmail.com', role: 'customer' },
      logout: logoutMock,
      openAuthModal: openAuthModalMock,
    };

    render(<AccountMenu />);

    const trigger = screen.getByRole('button', { name: 'Menú de tu cuenta' });
    expect(trigger.textContent).toContain('Lucía');

    fireEvent.click(trigger);

    expect(screen.getByText('Lucía Gómez')).toBeTruthy();
    expect(screen.queryByText('lucia@gmail.com')).toBeNull();
    expect(screen.getByRole('menuitem', { name: 'Mis guardados' }).getAttribute('href')).toBe(
      '/guardados',
    );
    expect(screen.queryByRole('menuitem', { name: 'Sumá tu negocio' })).toBeNull();

    fireEvent.click(screen.getByRole('menuitem', { name: 'Cerrar sesión' }));
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });

  it('falls back to Vecino and Mi cuenta when authenticated user has no name', () => {
    authState = {
      status: 'authenticated',
      user: { id: 'u2', name: null, email: 'anon@gmail.com', role: 'customer' },
      logout: logoutMock,
      openAuthModal: openAuthModalMock,
    };

    render(<AccountMenu />);

    const trigger = screen.getByRole('button', { name: 'Menú de tu cuenta' });
    expect(trigger.textContent).toContain('Mi cuenta');

    fireEvent.click(trigger);
    expect(screen.getByText('Vecino')).toBeTruthy();
    expect(screen.queryByText('anon@gmail.com')).toBeNull();
  });

  it('closes the dropdown on Escape and outside click', () => {
    render(<AccountMenu />);

    const trigger = screen.getByRole('button', { name: 'Menú de cuenta' });
    fireEvent.click(trigger);
    expect(screen.getByRole('menu')).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();

    fireEvent.click(trigger);
    expect(screen.getByRole('menu')).toBeTruthy();

    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
