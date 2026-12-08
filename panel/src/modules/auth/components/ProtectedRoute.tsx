import { Navigate, Outlet, useLocation } from 'react-router';
import { env } from '../../../config/env';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { getDefaultPathForRole } from '../domain/redirect-path';
import { useSession } from '../hooks/session-context';
import { useLogout } from '../hooks/use-logout';

type PanelRole = 'owner' | 'admin';

export interface ProtectedRouteProps {
  allowedRoles?: ReadonlyArray<PanelRole>;
}

export function ProtectedRoute({ allowedRoles = ['owner'] }: ProtectedRouteProps) {
  const { status, user, refreshSession } = useSession();
  const { isLoggingOut, logoutError, submitLogout } = useLogout();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-page items-center justify-center px-5 py-8">
        <p role="status" className="text-base font-bold text-muted">
          Verificando tu sesión…
        </p>
      </main>
    );
  }

  if (status === 'error') {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-page items-center justify-center px-5 py-8">
        <Card tone="surface" as="section" className="flex w-full max-w-md flex-col gap-4">
          <div role="alert" className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink">
            No pudimos verificar tu sesión. Verificá tu conexión e intentá de nuevo.
          </div>
          <Button variant="brand" onClick={() => void refreshSession()} className="w-full">
            Reintentar
          </Button>
        </Card>
      </main>
    );
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/ingresar" replace state={{ from: location }} />;
  }

  // Las cuentas de vecino no tienen acceso al panel de dueños (evita disparar 403 en /me/businesses).
  if (user?.role === 'customer') {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-page items-center justify-center px-5 py-8">
        <Card tone="surface" as="section" className="flex w-full max-w-md flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="caps-label text-muted-strong">Acceso restringido</span>
            <h1 className="font-display text-2xl leading-tight font-bold text-ink">
              Esta cuenta es de vecino
            </h1>
            <p className="text-sm leading-relaxed text-muted-strong">
              La sesión abierta (<strong className="text-ink">{user.email}</strong>) pertenece a una
              cuenta de vecino. Este panel es solo para dueños de comercios.
            </p>
          </div>

          {logoutError && (
            <div
              role="alert"
              className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink"
            >
              {logoutError}
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-1">
            <Button
              variant="brand"
              type="button"
              onClick={() => void submitLogout()}
              disabled={isLoggingOut}
              className="w-full rounded-field!"
            >
              {isLoggingOut ? 'Cerrando sesión…' : 'Cerrar sesión para ingresar como dueño'}
            </Button>

            <a
              href={env.VITE_WEB_URL}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-field border border-line/40 bg-paper/60 px-4 text-sm font-semibold text-ink transition-colors hover:border-brand"
            >
              Volver a la web pública
            </a>
          </div>
        </Card>
      </main>
    );
  }

  if (user && !allowedRoles.includes(user.role as PanelRole)) {
    return <Navigate to={getDefaultPathForRole(user.role)} replace />;
  }

  return <Outlet />;
}
