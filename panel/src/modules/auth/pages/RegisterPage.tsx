import { Link } from 'react-router';
import { Card } from '../../../shared/ui/Card';
import { RegisterForm } from '../components/RegisterForm';
import { useRegister } from '../hooks/use-register';

export function RegisterPage() {
  const { isSubmitting, apiError, registeredUser, submitRegister } = useRegister();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-page flex-col justify-center px-5 py-8">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <header className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-brand">acánomás</span>
            <span className="text-muted">·</span>
            <span className="caps-label text-brand">Panel del dueño</span>
          </div>
          <h1 className="font-display text-4xl leading-none text-ink md:text-5xl">
            Creá tu cuenta
          </h1>
          <p className="text-base text-muted">
            Registrate para publicar tu negocio en Mantilla y mantener tus horarios al día.
          </p>
        </header>

        {registeredUser ? (
          <Card tone="mint" as="section" className="flex flex-col gap-4">
            <span className="caps-label text-brand">Cuenta creada</span>
            <h2 className="font-display text-2xl leading-tight text-ink">
              Tu cuenta ya está lista
            </h2>
            <p className="text-base text-muted-strong">
              Registramos el correo <strong className="text-ink">{registeredUser.email}</strong>. Ya
              podés ingresar a tu cuenta para administrar tu negocio.
            </p>
            <Link
              to="/ingresar"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-base font-bold text-paper"
            >
              Ingresar a mi cuenta
            </Link>
          </Card>
        ) : (
          <Card tone="surface" as="section" className="flex flex-col gap-5">
            <RegisterForm
              onSubmit={submitRegister}
              isSubmitting={isSubmitting}
              apiError={apiError}
            />
            <p className="text-center text-sm text-muted">
              ¿Ya tenés cuenta?{' '}
              <Link
                to="/ingresar"
                className="inline-flex min-h-11 items-center font-bold text-brand underline"
              >
                Ingresá acá
              </Link>
            </p>
          </Card>
        )}
      </div>
    </main>
  );
}
