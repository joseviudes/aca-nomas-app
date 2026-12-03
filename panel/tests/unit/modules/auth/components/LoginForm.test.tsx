// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from '../../../../../src/modules/auth/components/LoginForm';

afterEach(() => {
  cleanup();
});

describe('LoginForm', () => {
  it('validates empty and invalid fields without calling onSubmit', () => {
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} isSubmitting={false} apiError={null} />);

    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Ingresá tu correo electrónico')).toBeTruthy();
    expect(screen.getByText('Ingresá tu contraseña')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'no-es-correo' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Ingresá un correo electrónico válido')).toBeTruthy();
  });

  it('normalizes the email and submits valid credentials', () => {
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} isSubmitting={false} apiError={null} />);

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: '  Duena@Ejemplo.com ' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'clave' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      email: 'duena@ejemplo.com',
      password: 'clave',
    });
  });

  it('displays apiError in an accessible alert', () => {
    render(
      <LoginForm
        onSubmit={vi.fn()}
        isSubmitting={false}
        apiError="El email o la contraseña no son correctos."
      />,
    );

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe('El email o la contraseña no son correctos.');
  });

  it('disables inputs and submit button while submitting', () => {
    render(<LoginForm onSubmit={vi.fn()} isSubmitting={true} apiError={null} />);

    expect((screen.getByLabelText('Correo electrónico') as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByLabelText('Contraseña') as HTMLInputElement).disabled).toBe(true);
    const submitButton = screen.getByRole('button', { name: 'Ingresando…' }) as HTMLButtonElement;
    expect(submitButton.disabled).toBe(true);
  });
});
