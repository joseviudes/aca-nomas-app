import { Link, Navigate, useLocation } from 'react-router';
import { Card } from '../../../shared/ui/Card';
import { LoginForm } from '../components/LoginForm';
import { getSafeRedirectPath } from '../domain/redirect-path';
import { useSession } from '../hooks/session-context';
import { useLogin } from '../hooks/use-login';

export function LoginPage() {
  const { status } = useSession();
  const location = useLocation();
  const { isSubmitting, apiError, submitLogin } = useLogin();

  if (status === 'authenticated') {
    return <Navigate to={getSafeRedirectPath(location.state)} replace />;
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-page flex-col justify-center px-5 py-6 lg:py-10">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch lg:gap-8">
        <Card tone="brand" as="section" className="flex flex-col justify-between gap-5 lg:p-10">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-paper">acánomás</span>
              <span className="text-paper/70">·</span>
              <span className="caps-label text-accent">Panel para dueños</span>
            </div>
            <h1 className="font-display text-3xl leading-tight text-paper sm:text-4xl lg:text-5xl">
              Que el barrio sepa cuándo estás abierto.
            </h1>
            <p className="hidden text-base text-paper/90 lg:block">
              Administrá la ficha de tu negocio en Mantilla, actualizá tus horarios y avisá en
              segundos si hoy no abrís.
            </p>
          </div>
          <p className="caps-label hidden text-accent lg:block">Mantilla · Corrientes</p>
        </Card>

        <Card tone="surface" as="section" className="flex flex-col justify-center gap-6 lg:p-10">
          <nav
            aria-label="Acceso al panel"
            className="grid grid-cols-2 gap-1 rounded-full bg-sand p-1"
          >
            <span
              aria-current="page"
              className="flex min-h-11 items-center justify-center rounded-full bg-brand px-4 text-sm font-bold text-paper"
            >
              Ingresar
            </span>
            <Link
              to="/registro"
              className="flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-bold text-ink hover:underline"
            >
              Crear cuenta
            </Link>
          </nav>

          <div className="flex flex-col gap-1">
            <h2 className="hidden font-display text-3xl leading-tight text-ink lg:block">
              Hola de nuevo
            </h2>
            <p className="text-sm text-muted">
              Ingresá con el correo y la contraseña de tu negocio.
            </p>
          </div>

          <LoginForm onSubmit={submitLogin} isSubmitting={isSubmitting} apiError={apiError} />

          <p className="text-center text-sm text-muted">
            ¿Todavía no tenés cuenta?{' '}
            <Link
              to="/registro"
              className="inline-flex min-h-11 items-center font-bold text-brand underline"
            >
              Creala acá
            </Link>
          </p>
        </Card>
      </div>
    </main>
  );
}
