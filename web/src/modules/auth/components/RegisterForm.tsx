'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { registerFormSchema, type RegisterFormValues } from '../schemas/auth.schema';

type RegisterFormProps = {
  onSubmit: (values: RegisterFormValues) => Promise<void> | void;
  isSubmitting: boolean;
  serverError: string | null;
  idPrefix?: string;
};

type FieldErrors = Partial<Record<keyof RegisterFormValues, string>>;

export function RegisterForm({
  onSubmit,
  isSubmitting,
  serverError,
  idPrefix = 'register',
}: RegisterFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = registerFormSchema.safeParse({ name, email, password });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof RegisterFormValues | undefined;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    void onSubmit(parsed.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {serverError && (
        <p
          role="alert"
          className="rounded-field bg-alert px-3.5 py-2.5 text-sm font-medium text-ink"
        >
          {serverError}
        </p>
      )}

      <Input
        id={`${idPrefix}-name`}
        label="Tu nombre"
        type="text"
        autoComplete="name"
        placeholder="Ej: Lucía Gómez"
        hint="Es el nombre que verán otros vecinos en tus calificaciones"
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={fieldErrors.name}
        disabled={isSubmitting}
      />

      <Input
        id={`${idPrefix}-email`}
        label="Correo electrónico"
        type="email"
        autoComplete="email"
        placeholder="tu@correo.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={fieldErrors.email}
        disabled={isSubmitting}
      />

      <Input
        id={`${idPrefix}-password`}
        label="Contraseña"
        type="password"
        autoComplete="new-password"
        hint="Usá al menos 8 caracteres."
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldErrors.password}
        disabled={isSubmitting}
      />

      <Button type="submit" variant="brand" disabled={isSubmitting} className="mt-2 w-full">
        {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>
    </form>
  );
}
