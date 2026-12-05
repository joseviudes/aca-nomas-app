import { Link } from 'react-router';
import { cx } from '../../../shared/ui/class-names';
import { Switch } from '../../../shared/ui/Switch';
import { formatStatusTiming, STATUS_REASON_MESSAGES } from '../domain/status-copy';
import type { StatusPendingAction } from '../hooks/use-business-status';
import type { OwnerBusinessStatus } from '../schemas/business-status.schema';
import { BusinessStatusBadge } from './BusinessStatusBadge';

interface BusinessStatusCardProps {
  status: OwnerBusinessStatus;
  pendingAction: StatusPendingAction;
  actionError: string | null;
  actionSuccess: string | null;
  onToggleClosedToday: () => void;
  onTogglePause: () => void;
  now?: Date;
  timeZone?: string;
}

export function BusinessStatusCard({
  status,
  pendingAction,
  actionError,
  actionSuccess,
  onToggleClosedToday,
  onTogglePause,
  now,
  timeZone,
}: BusinessStatusCardProps) {
  const timing = formatStatusTiming(status, now, timeZone);
  const isBusy = pendingAction !== null;

  return (
    <section
      aria-labelledby="business-status-heading"
      className="overflow-hidden rounded-card border border-line/25 bg-surface shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line/20 bg-sand/45 p-5 sm:p-6">
        <div className="flex flex-col items-start gap-2">
          <h2 id="business-status-heading" className="caps-label text-muted-strong">
            Así te ven los vecinos ahora
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <BusinessStatusBadge state={status.state} />
            {timing && (
              <p
                className={cx(
                  'text-sm font-medium text-ink tabular-nums',
                  timing.emphasized && 'font-bold',
                )}
              >
                {timing.text}
              </p>
            )}
          </div>

          <p className="text-sm text-muted-strong">{STATUS_REASON_MESSAGES[status.reason]}</p>

          {status.isPaused && status.closedToday && (
            <p className="rounded-field bg-surface px-3.5 py-2.5 text-sm text-ink">
              También marcaste «Hoy no abro». Si reactivás el negocio hoy, seguirá figurando como
              «Hoy no abre» hasta mañana.
            </p>
          )}
        </div>

        <Link
          to="/horarios"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4 transition-opacity hover:opacity-80"
        >
          {status.reason === 'no_hours' ? 'Cargar horarios' : 'Editar horarios'}
        </Link>
      </div>

      <div className="divide-y divide-line/20">
        <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">Hoy no abro</p>
            <p className="mt-0.5 text-xs text-muted">
              Cierra tu negocio solo por hoy. Mañana vuelve a tu horario normal.
            </p>
          </div>
          <Switch
            checked={status.closedToday}
            label="Hoy no abro"
            disabled={isBusy}
            onChange={onToggleClosedToday}
          />
        </div>

        <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">Pausar mi negocio</p>
            <p className="mt-0.5 text-xs text-muted">
              Lo oculta temporalmente del listado hasta que decidas reactivarlo.
            </p>
          </div>
          <Switch
            checked={status.isPaused}
            label="Pausar mi negocio"
            disabled={isBusy}
            onChange={onTogglePause}
          />
        </div>
      </div>

      {(actionError || actionSuccess) && (
        <div className="flex flex-col gap-2 border-t border-line/20 px-5 py-4 sm:px-6">
          {actionError && (
            <div
              role="alert"
              className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink"
            >
              {actionError}
            </div>
          )}

          {actionSuccess && (
            <div
              role="status"
              className="rounded-field bg-mint px-4 py-3 text-sm font-bold text-ink"
            >
              {actionSuccess}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
