// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountMenu } from '@/modules/auth/components/AccountMenu';

const logoutMock = vi.fn();
let authState: {
  status: 'loading' | 'authenticated' | 'guest';
  user: { id: string; email: string; role: 'customer' } | null;
  logout: () => Promise<void>;
} = { status: 'guest', user: null, logout: logoutMock };

vi.mock('@/modules/auth/hooks/auth-context', () => ({
  useAuth: () => authState,
}));

beforeEach(() => {
  logoutMock.mockReset();
  logoutMock.mockResolvedValue(undefined);
  authState = { status: 'guest', user: null, logout: logoutMock };
});

afterEach(() => {
  cleanup();
});

describe('AccountMenu', () => {
  it('shows login, register, and mobile panel CTA when opened as guest', () => {
    render(<AccountMenu panelRegisterUrl="http://localhost:5173/registro" />);

    const trigger = screen.getByRole('button', { name: 'Menú de cuenta' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    expect(screen.getByRole('menuitem', { name: 'Iniciar sesión' }).getAttribute('href')).toBe(
      '/ingresar',
    );
    expect(screen.getByRole('menuitem', { name: 'Crear cuenta' }).getAttribute('href')).toBe(
      '/registro',
    );
    expect(screen.getByRole('menuitem', { name: 'Sumá tu negocio' }).getAttribute('href')).toBe(
      'http://localhost:5173/registro',
    );
  });

  it('shows user email, saved businesses link, and logout when authenticated', () => {
    authState = {
      status: 'authenticated',
      user: { id: 'u1', email: 'vecino@ejemplo.com', role: 'customer' },
      logout: logoutMock,
    };

    render(<AccountMenu />);

    fireEvent.click(screen.getByRole('button', { name: 'Menú de tu cuenta' }));

    expect(screen.getByText('vecino@ejemplo.com')).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: 'Mis guardados' }).getAttribute('href')).toBe(
      '/guardados',
    );
    expect(screen.queryByRole('menuitem', { name: 'Sumá tu negocio' })).toBeNull();

    fireEvent.click(screen.getByRole('menuitem', { name: 'Cerrar sesión' }));
    expect(logoutMock).toHaveBeenCalledTimes(1);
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
