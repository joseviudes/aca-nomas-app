import { Navigate, Outlet, useLocation } from 'react-router';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { useSession } from '../hooks/session-context';

export function ProtectedRoute() {
  const { status, refreshSession } = useSession();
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

  return <Outlet />;
}
