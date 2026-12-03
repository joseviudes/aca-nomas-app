import { Link } from 'react-router';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { BusinessStatusCard } from '../components/BusinessStatusCard';
import { useBusinessStatus } from '../hooks/use-business-status';

export function BusinessStatusPage() {
  const {
    viewState,
    snapshot,
    loadError,
    actionError,
    actionSuccess,
    pendingAction,
    toggleClosedToday,
    togglePause,
    retry,
  } = useBusinessStatus();

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="caps-label text-brand">Inicio</span>
          <h1 className="mt-2 font-display text-4xl leading-none md:text-5xl">Tu panel</h1>
        </div>
        {snapshot && (
          <span className="inline-flex w-fit items-center rounded-full bg-mint px-4 py-1.5 text-sm font-bold text-ink">
            {snapshot.business.name}
          </span>
        )}
      </div>

      {viewState === 'loading' && (
        <Card tone="surface" role="status">
          <p className="text-base text-muted">Cargando el estado de tu negocio…</p>
        </Card>
      )}

      {viewState === 'error' && (
        <Card tone="surface" className="flex flex-col items-start gap-4">
          <div
            role="alert"
            className="w-full rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink"
          >
            {loadError ?? 'No pudimos cargar el estado de tu negocio.'}
          </div>
          <Button variant="brand" onClick={retry}>
            Reintentar
          </Button>
        </Card>
      )}

      {viewState === 'empty' && (
        <Card tone="sand" className="flex flex-col items-start gap-4">
          <p className="text-base text-ink">
            Todavía no creaste la ficha de tu negocio. Cargá tus datos para empezar a aparecer en
            AcáNomás y controlar tu estado desde acá.
          </p>
          <Link
            to="/mi-ficha"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-base font-bold text-paper"
          >
            Crear mi ficha
          </Link>
        </Card>
      )}

      {viewState === 'ready' && snapshot && (
        <>
          <BusinessStatusCard
            status={snapshot.status}
            pendingAction={pendingAction}
            actionError={actionError}
            actionSuccess={actionSuccess}
            onToggleClosedToday={() => void toggleClosedToday()}
            onTogglePause={() => void togglePause()}
          />

          <section aria-labelledby="shortcuts-heading" className="flex flex-col gap-3">
            <h2 id="shortcuts-heading" className="caps-label text-muted">
              Atajos
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                to="/mi-ficha"
                className="flex min-h-11 flex-col gap-1 rounded-card bg-surface p-5 text-ink"
              >
                <span className="text-base font-bold">Editar mi ficha</span>
                <span className="text-sm text-muted">
                  Actualizá nombre, rubro, contacto y medios de pago.
                </span>
              </Link>
              <Link
                to="/horarios"
                className="flex min-h-11 flex-col gap-1 rounded-card bg-surface p-5 text-ink"
              >
                <span className="text-base font-bold">Cambiar horario</span>
                <span className="text-sm text-muted">
                  Configurá tus turnos semanales de lunes a domingo.
                </span>
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
