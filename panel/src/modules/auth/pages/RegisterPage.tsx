import { Link, Navigate } from 'react-router';
import { AuthSplitLayout } from '../components/AuthSplitLayout';
import { RegisterForm } from '../components/RegisterForm';
import { getDefaultPathForRole } from '../domain/redirect-path';
import { useSession } from '../hooks/session-context';
import { useRegister } from '../hooks/use-register';

export function RegisterPage() {
  const { status, user } = useSession();
  const { isSubmitting, apiError, registeredUser, submitRegister } = useRegister();

  if (status === 'authenticated') {
    return <Navigate to={getDefaultPathForRole(user?.role)} replace />;
  }

  return (
    <AuthSplitLayout
      activeTab="register"
      title={registeredUser ? undefined : 'Sumá tu negocio'}
      subtitle={
        registeredUser ? undefined : 'Creá tu cuenta de dueño y cargá tu comercio en minutos.'
      }
    >
      {registeredUser ? (
        <div className="flex flex-col gap-4 rounded-field border border-brand/20 bg-mint/60 p-5">
          <span className="caps-label text-brand dark:text-brand-light">Cuenta creada</span>
          <h2 className="font-display text-2xl leading-tight font-bold text-ink">
            Tu cuenta ya está lista
          </h2>
          <p className="text-sm text-muted-strong">
            Registramos el correo <strong className="text-ink">{registeredUser.email}</strong>. Ya
            podés ingresar a tu cuenta para administrar tu negocio.
          </p>
          <Link
            to="/ingresar"
            className="inline-flex min-h-11 items-center justify-center rounded-field bg-brand px-5 text-base font-bold text-on-brand transition-opacity hover:opacity-90 dark:bg-accent dark:text-accent-ink"
          >
            Ingresar a mi cuenta
          </Link>
        </div>
      ) : (
        <RegisterForm onSubmit={submitRegister} isSubmitting={isSubmitting} apiError={apiError} />
      )}
    </AuthSplitLayout>
  );
}
