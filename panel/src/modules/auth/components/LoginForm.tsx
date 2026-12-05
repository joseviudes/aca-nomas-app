import { useState, type FormEvent } from 'react';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { loginFormSchema, type LoginFormValues } from '../schemas/auth.schema';

type FieldErrors = {
  email?: string;
  password?: string;
};

export type LoginFormProps = {
  onSubmit: (values: LoginFormValues) => void | Promise<void>;
  isSubmitting: boolean;
  apiError: string | null;
};

export function LoginForm({ onSubmit, isSubmitting, apiError }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = loginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if ((field === 'email' || field === 'password') && !nextErrors[field]) {
          nextErrors[field] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    void onSubmit(parsed.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {apiError && (
        <div role="alert" className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink">
          {apiError}
        </div>
      )}

      <Input
        id="login-email"
        label="Correo electrónico"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="duena@ejemplo.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={fieldErrors.email}
        disabled={isSubmitting}
      />

      <Input
        id="login-password"
        label="Contraseña"
        type="password"
        name="password"
        autoComplete="current-password"
        placeholder="Tu contraseña"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldErrors.password}
        disabled={isSubmitting}
      />

      <Button
        variant="brand"
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-field!"
      >
        {isSubmitting ? 'Ingresando…' : 'Ingresar'}
      </Button>
    </form>
  );
}
