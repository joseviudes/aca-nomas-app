// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthModal } from '@/modules/auth/components/AuthModal';
import { AuthProvider, useAuth } from '@/modules/auth/hooks/auth-context';
import { ApiError } from '@/shared/api/api-error';

const getCurrentSessionMock = vi.fn();
const loginCustomerMock = vi.fn();
const registerCustomerMock = vi.fn();
const logoutCustomerMock = vi.fn();

vi.mock('@/modules/auth/api/auth.api', () => ({
  getCurrentSession: (...args: unknown[]) => getCurrentSessionMock(...args),
  loginCustomer: (...args: unknown[]) => loginCustomerMock(...args),
  registerCustomer: (...args: unknown[]) => registerCustomerMock(...args),
  logoutCustomer: (...args: unknown[]) => logoutCustomerMock(...args),
}));

beforeEach(() => {
  getCurrentSessionMock.mockReset();
  loginCustomerMock.mockReset();
  registerCustomerMock.mockReset();
  logoutCustomerMock.mockReset();
  getCurrentSessionMock.mockRejectedValue(new ApiError(401, 'UNAUTHORIZED', 'Unauthorized'));
  document.body.style.overflow = '';
});

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

describe('AuthModal', () => {
  it('renders an accessible dialog, displays optional hint, and locks/restores body scroll', () => {
    const { unmount } = render(
      <AuthModal
        mode="login"
        hint="Ingresá o creá tu cuenta para guardar negocios favoritos."
        onModeChange={vi.fn()}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    );

    const dialog = screen.getByRole('dialog', { name: 'Iniciar sesión' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(
      screen.getByText('Ingresá o creá tu cuenta para guardar negocios favoritos.'),
    ).toBeTruthy();
    expect(document.body.style.overflow).toBe('hidden');

    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('closes on close button, Escape key, and backdrop click, but not on inner click', () => {
    const onClose = vi.fn();

    render(<AuthModal mode="login" onModeChange={vi.fn()} onClose={onClose} onSuccess={vi.fn()} />);

    fireEvent.click(screen.getByRole('dialog', { name: 'Iniciar sesión' }));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByTestId('auth-modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('switches between login and register modes and clears server errors', async () => {
    loginCustomerMock.mockRejectedValue(
      new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid credentials'),
    );
    const onModeChange = vi.fn();

    const { rerender } = render(
      <AuthModal mode="login" onModeChange={onModeChange} onClose={vi.fn()} onSuccess={vi.fn()} />,
    );

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'vecino@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'clave1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe(
        'El correo o la contraseña no son correctos.',
      );
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Crear cuenta' }));
    expect(onModeChange).toHaveBeenCalledWith('register');

    rerender(
      <AuthModal
        mode="register"
        onModeChange={onModeChange}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    );

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByLabelText('Tu nombre')).toBeTruthy();
  });

  it('submits registration, logs the new customer in, and notifies onSuccess', async () => {
    const newUser = {
      id: 'user-1',
      name: 'Camila E2E',
      email: 'camila@ejemplo.com',
      role: 'customer' as const,
    };
    registerCustomerMock.mockResolvedValue({
      id: 'user-1',
      name: 'Camila E2E',
      email: 'camila@ejemplo.com',
      role: 'customer',
      createdAt: '2026-12-08T00:00:00.000Z',
    });
    loginCustomerMock.mockResolvedValue(newUser);
    const onSuccess = vi.fn();

    render(
      <AuthModal mode="register" onModeChange={vi.fn()} onClose={vi.fn()} onSuccess={onSuccess} />,
    );

    fireEvent.change(screen.getByLabelText('Tu nombre'), {
      target: { value: 'Camila E2E' },
    });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'camila@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'superclave123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    await waitFor(() => {
      expect(registerCustomerMock).toHaveBeenCalledWith({
        name: 'Camila E2E',
        email: 'camila@ejemplo.com',
        password: 'superclave123',
      });
      expect(loginCustomerMock).toHaveBeenCalledWith({
        email: 'camila@ejemplo.com',
        password: 'superclave123',
      });
      expect(onSuccess).toHaveBeenCalledWith(newUser);
    });
  });

  it('integrates with AuthProvider: opens modal, authenticates, calls onAuthenticated, and closes', async () => {
    const onAuthenticated = vi.fn();
    loginCustomerMock.mockResolvedValue({
      id: 'user-2',
      name: 'Lucía Gómez',
      email: 'lucia@ejemplo.com',
      role: 'customer',
    });

    function TriggerHarness() {
      const { status, user, openAuthModal } = useAuth();
      return (
        <div>
          <span data-testid="auth-status">{status}</span>
          <span data-testid="auth-user">{user?.name ?? 'ninguno'}</span>
          <button
            type="button"
            onClick={() =>
              openAuthModal('login', {
                hint: 'Ingresá para continuar.',
                onAuthenticated,
              })
            }
          >
            Abrir acceso
          </button>
        </div>
      );
    }

    render(
      <AuthProvider>
        <TriggerHarness />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-status').textContent).toBe('guest');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Abrir acceso' }));
    expect(screen.getByRole('dialog', { name: 'Iniciar sesión' })).toBeTruthy();
    expect(screen.getByText('Ingresá para continuar.')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'lucia@ejemplo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'clave1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });

    expect(screen.getByTestId('auth-status').textContent).toBe('authenticated');
    expect(screen.getByTestId('auth-user').textContent).toBe('Lucía Gómez');
    expect(onAuthenticated).toHaveBeenCalledTimes(1);
  });
});
