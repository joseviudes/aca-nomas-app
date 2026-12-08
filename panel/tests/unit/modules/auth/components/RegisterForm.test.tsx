// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RegisterForm } from '../../../../../src/modules/auth/components/RegisterForm';

afterEach(() => {
  cleanup();
});

describe('RegisterForm', () => {
  it('validates empty and invalid fields without calling onSubmit', () => {
    const onSubmit = vi.fn();
    render(<RegisterForm onSubmit={onSubmit} isSubmitting={false} apiError={null} />);

    fireEvent.click(screen.getByRole('button', { name: 'Crear mi cuenta' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Ingresá tu nombre')).toBeTruthy();
    expect(screen.getByText('Ingresá tu correo electrónico')).toBeTruthy();
    expect(screen.getByText('La contraseña debe tener al menos 8 caracteres')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Tu nombre'), {
      target: { value: 'A' },
    });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'no-es-correo' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'una-clave-segura' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear mi cuenta' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Ingresá tu nombre')).toBeTruthy();
    expect(screen.getByText('Ingresá un correo electrónico válido')).toBeTruthy();
  });

  it('trims name, normalizes email, and submits valid registration data', () => {
    const onSubmit = vi.fn();
    render(<RegisterForm onSubmit={onSubmit} isSubmitting={false} apiError={null} />);

    fireEvent.change(screen.getByLabelText('Tu nombre'), {
      target: { value: '  María López  ' },
    });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: '  Duena@Ejemplo.com ' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'una-clave-segura' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Crear mi cuenta' }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'María López',
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });
  });

  it('displays apiError in an accessible alert', () => {
    render(
      <RegisterForm
        onSubmit={vi.fn()}
        isSubmitting={false}
        apiError="Ya existe una cuenta con ese correo electrónico."
      />,
    );

    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe('Ya existe una cuenta con ese correo electrónico.');
  });

  it('disables inputs and submit button while submitting', () => {
    render(<RegisterForm onSubmit={vi.fn()} isSubmitting={true} apiError={null} />);

    expect((screen.getByLabelText('Tu nombre') as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByLabelText('Correo electrónico') as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByLabelText('Contraseña') as HTMLInputElement).disabled).toBe(true);
    const submitButton = screen.getByRole('button', {
      name: 'Creando cuenta…',
    }) as HTMLButtonElement;
    expect(submitButton.disabled).toBe(true);
  });
});
