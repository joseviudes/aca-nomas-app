'use client';

import { AuthFormShell } from '../components/AuthFormShell';
import { LoginForm } from '../components/LoginForm';
import { safeRedirect } from '../domain/safe-redirect';
import { useLogin } from '../hooks/use-login';

export function LoginPage({ nextPath }: { nextPath?: string | null }) {
  const { submit, isSubmitting, error } = useLogin(nextPath);
  const safeNext = safeRedirect(nextPath);
  const registerHref =
    safeNext !== '/' ? `/registro?siguiente=${encodeURIComponent(safeNext)}` : '/registro';

  return (
    <AuthFormShell
      title="Iniciar sesión"
      subtitle="Ingresá para guardar tus comercios favoritos y dejar calificaciones."
      footerText="¿Todavía no tenés cuenta?"
      footerLinkLabel="Crear cuenta"
      footerLinkHref={registerHref}
    >
      <LoginForm onSubmit={submit} isSubmitting={isSubmitting} serverError={error} />
    </AuthFormShell>
  );
}
