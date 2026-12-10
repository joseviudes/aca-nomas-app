import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../../shared/ui/Button';
import { cx } from '../../../shared/ui/class-names';
import { Switch } from '../../../shared/ui/Switch';
import { formatStatusTiming, STATUS_REASON_MESSAGES } from '../domain/status-copy';
import type { StatusChangesInput, StatusPendingAction } from '../hooks/use-business-status';
import type { BusinessState, OwnerBusinessStatus } from '../schemas/business-status.schema';

const HERO_STATUS_TITLES: Record<BusinessState, string> = {
  open: 'Abierto ahora',
  closed: 'Cerrado ahora',
  closed_today: 'Hoy no abre',
  paused: 'Pausado',
};

const HERO_SURFACE_STYLES: Record<BusinessState, string> = {
  open: 'border-brand/25 bg-mint/60',
  closed: 'border-line/25 bg-sand/55',
  closed_today: 'border-ink/20 bg-alert/35',
  paused: 'border-ink/20 bg-alert/35',
};

const HERO_DOT_STYLES: Record<BusinessState, string> = {
  open: 'bg-brand',
  closed: 'bg-muted-strong',
  closed_today: 'bg-ink',
  paused: 'bg-ink',
};

interface BusinessStatusCardProps {
  status: OwnerBusinessStatus;
  pendingAction: StatusPendingAction;
  actionError: string | null;
  actionSuccess: string | null;
  onSaveChanges: (changes: StatusChangesInput) => void;
  onClearFeedback?: () => void;
  now?: Date;
  timeZone?: string;
}

export function BusinessStatusCard({
  status,
  pendingAction,
  actionError,
  actionSuccess,
  onSaveChanges,
  onClearFeedback,
  now,
  timeZone,
}: BusinessStatusCardProps) {
  const [draft, setDraft] = useState({
    baseClosedToday: status.closedToday,
    basePaused: status.isPaused,
    closedToday: status.closedToday,
    isPaused: status.isPaused,
  });

  // Sincroniza el borrador automáticamente cada vez que el servidor devuelve un nuevo estado.
  const isSynced =
    draft.baseClosedToday === status.closedToday && draft.basePaused === status.isPaused;
  const draftClosedToday = isSynced ? draft.closedToday : status.closedToday;
  const draftPaused = isSynced ? draft.isPaused : status.isPaused;

  const hasChanges = draftClosedToday !== status.closedToday || draftPaused !== status.isPaused;
  const isBusy = pendingAction !== null;
  const timing = formatStatusTiming(status, now, timeZone);

  const handleToggleClosedToday = () => {
    setDraft({
      baseClosedToday: status.closedToday,
      basePaused: status.isPaused,
      closedToday: !draftClosedToday,
      isPaused: draftPaused,
    });
  };

  const handleTogglePause = () => {
    setDraft({
      baseClosedToday: status.closedToday,
      basePaused: status.isPaused,
      closedToday: draftClosedToday,
      isPaused: !draftPaused,
    });
  };

  const handleDiscard = () => {
    setDraft({
      baseClosedToday: status.closedToday,
      basePaused: status.isPaused,
      closedToday: status.closedToday,
      isPaused: status.isPaused,
    });
    onClearFeedback?.();
  };

  const handleSave = () => {
    if (!hasChanges || isBusy) return;
    onSaveChanges({
      closedToday: draftClosedToday,
      isPaused: draftPaused,
    });
  };

  return (
    <section
      aria-labelledby="business-status-heading"
      className="overflow-hidden rounded-card border border-line/25 bg-surface shadow-card"
    >
      <div className="border-b border-line/20 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="business-status-heading" className="caps-label text-muted-strong">
            Así te ven los vecinos ahora
          </h2>

          <Link
            to="/horarios"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4 transition-opacity hover:opacity-80 dark:text-brand-light"
          >
            Editar horarios
          </Link>
        </div>

        <div
          className={cx('mt-3 rounded-field border p-4 sm:p-5', HERO_SURFACE_STYLES[status.state])}
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={cx('size-3 shrink-0 rounded-full', HERO_DOT_STYLES[status.state])}
            />
            <p className="font-display text-2xl leading-tight font-bold text-ink sm:text-3xl">
              {HERO_STATUS_TITLES[status.state]}
            </p>
          </div>

          {timing && (
            <p
              className={cx(
                'mt-2 text-base font-medium text-ink tabular-nums',
                timing.emphasized && 'font-bold',
              )}
            >
              {timing.text}
            </p>
          )}

          <p className="mt-1.5 text-sm text-muted-strong">
            {STATUS_REASON_MESSAGES[status.reason]}
          </p>

          {status.reason === 'no_hours' && (
            <Link
              to="/horarios"
              className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4 transition-opacity hover:opacity-80 dark:text-brand-light"
            >
              Cargar horarios
            </Link>
          )}

          {status.isPaused && status.closedToday && (
            <p className="mt-3 rounded-field border border-line/20 bg-surface/85 px-3.5 py-2.5 text-sm text-ink">
              También marcaste «Hoy no abro». Si reactivás el negocio hoy, seguirá figurando como
              «Hoy no abre» hasta mañana.
            </p>
          )}
        </div>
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
            checked={draftClosedToday}
            label="Hoy no abro"
            disabled={isBusy}
            onChange={handleToggleClosedToday}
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
            checked={draftPaused}
            label="Pausar mi negocio"
            disabled={isBusy}
            onChange={handleTogglePause}
          />
        </div>
      </div>

      <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-t border-line/20 bg-paper/40 px-5 py-2.5 sm:px-6">
        <div className="min-w-0 flex-1">
          {actionError ? (
            <p
              role="alert"
              className="inline-flex rounded-field bg-alert/70 px-3 py-1.5 text-sm font-bold text-ink"
            >
              {actionError}
            </p>
          ) : hasChanges ? (
            <p className="text-sm font-medium text-muted-strong">Cambios sin guardar</p>
          ) : actionSuccess ? (
            <p role="status" className="text-sm font-semibold text-brand dark:text-brand-light">
              {actionSuccess}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {hasChanges && (
            <button
              type="button"
              onClick={handleDiscard}
              disabled={isBusy}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-field px-3 text-sm font-semibold text-muted-strong transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              Descartar
            </button>
          )}

          <Button
            type="button"
            variant="brand"
            disabled={!hasChanges || isBusy}
            onClick={handleSave}
            className="min-h-11 rounded-field!"
          >
            {isBusy && (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-4 animate-spin motion-reduce:animate-none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="9"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="opacity-25"
                />
                <path
                  d="M21 12a9 9 0 0 0-9-9"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
            <span>{isBusy ? 'Guardando...' : 'Guardar estado'}</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
