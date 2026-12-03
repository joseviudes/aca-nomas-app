import { Link } from 'react-router';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { cx } from '../../../shared/ui/class-names';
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

  const closedTodayLabel =
    pendingAction === 'closed_today'
      ? 'Actualizando…'
      : status.closedToday
        ? 'Deshacer «Hoy no abro»'
        : 'Hoy no abro';

  const pauseLabel =
    pendingAction === 'pause'
      ? 'Actualizando…'
      : status.isPaused
        ? 'Reactivar negocio'
        : 'Pausar mi negocio';

  return (
    <Card tone="sand" as="section" className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col items-start gap-2.5">
          <h2 className="caps-label text-muted-strong">Así te ven los vecinos ahora</h2>
          <BusinessStatusBadge state={status.state} />
          {timing && (
            <p className={cx('text-base text-ink', timing.emphasized && 'font-bold')}>
              {timing.text}
            </p>
          )}
          <p className="text-sm text-muted-strong">{STATUS_REASON_MESSAGES[status.reason]}</p>

          {status.reason === 'no_hours' && (
            <Link
              to="/horarios"
              className="inline-flex min-h-11 items-center text-sm font-bold text-brand underline"
            >
              Cargar horarios
            </Link>
          )}

          {status.isPaused && status.closedToday && (
            <p className="rounded-field bg-surface px-3.5 py-2.5 text-sm text-ink">
              También marcaste «Hoy no abro». Si reactivás el negocio hoy, seguirá figurando como
              «Hoy no abre» hasta mañana.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0 lg:flex-col">
          <Button
            variant={status.closedToday ? 'secondary' : 'primary'}
            disabled={isBusy}
            onClick={onToggleClosedToday}
            className={cx('w-full sm:w-auto', !status.closedToday && 'bg-alert! text-ink!')}
          >
            {closedTodayLabel}
          </Button>
          <Button
            variant={status.isPaused ? 'brand' : 'secondary'}
            disabled={isBusy}
            onClick={onTogglePause}
            className="w-full sm:w-auto"
          >
            {pauseLabel}
          </Button>
        </div>
      </div>

      {actionError && (
        <div role="alert" className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink">
          {actionError}
        </div>
      )}

      {actionSuccess && (
        <div role="status" className="rounded-field bg-mint px-4 py-3 text-sm font-bold text-ink">
          {actionSuccess}
        </div>
      )}
    </Card>
  );
}
