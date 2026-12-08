import { useState, type FormEvent } from 'react';
import { MIN_PASSWORD_LENGTH } from '../../../shared/api/contract/api-constants.generated';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { registerFormSchema, type RegisterFormValues } from '../schemas/auth.schema';

type FieldErrors = {
  name?: string;
  email?: string;
  password?: string;
};

export type RegisterFormProps = {
  onSubmit: (values: RegisterFormValues) => void | Promise<void>;
  isSubmitting: boolean;
  apiError: string | null;
};

export function RegisterForm({ onSubmit, isSubmitting, apiError }: RegisterFormProps) {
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
        const field = issue.path[0];
        if ((field === 'name' || field === 'email' || field === 'password') && !nextErrors[field]) {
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
        id="register-name"
        label="Tu nombre"
        type="text"
        name="name"
        autoComplete="name"
        placeholder="Ej. María López"
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={fieldErrors.name}
        disabled={isSubmitting}
      />

      <Input
        id="register-email"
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
        id="register-password"
        label="Contraseña"
        type="password"
        name="password"
        autoComplete="new-password"
        placeholder={`Al menos ${MIN_PASSWORD_LENGTH} caracteres`}
        hint={`Usá al menos ${MIN_PASSWORD_LENGTH} caracteres.`}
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
        {isSubmitting ? 'Creando cuenta…' : 'Crear mi cuenta'}
      </Button>
    </form>
  );
}
