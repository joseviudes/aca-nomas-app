'use client';

import { AuthFormShell } from '../components/AuthFormShell';
import { RegisterForm } from '../components/RegisterForm';
import { safeRedirect } from '../domain/safe-redirect';
import { useRegister } from '../hooks/use-register';

export function RegisterPage({ nextPath }: { nextPath?: string | null }) {
  const { submit, isSubmitting, error } = useRegister(nextPath);
  const safeNext = safeRedirect(nextPath);
  const loginHref =
    safeNext !== '/' ? `/ingresar?siguiente=${encodeURIComponent(safeNext)}` : '/ingresar';

  return (
    <AuthFormShell
      title="Crear cuenta"
      subtitle="Guardá los negocios que más usás y compartí tu experiencia con el barrio."
      footerText="¿Ya tenés cuenta?"
      footerLinkLabel="Iniciar sesión"
      footerLinkHref={loginHref}
    >
      <RegisterForm onSubmit={submit} isSubmitting={isSubmitting} serverError={error} />
    </AuthFormShell>
  );
}
