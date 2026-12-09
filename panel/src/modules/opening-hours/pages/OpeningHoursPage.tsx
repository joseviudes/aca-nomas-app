import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../../shared/ui/Button';
import { useOptionalOwnerBusinessContext } from '../../business-status';
import { CopyDayDialog } from '../components/CopyDayDialog';
import { WeeklyHoursEditor } from '../components/WeeklyHoursEditor';
import { useWeeklyHours } from '../hooks/use-weekly-hours';
import type { DayOfWeek } from '../schemas/opening-hours.schema';

export function OpeningHoursPage() {
  const ownerBusiness = useOptionalOwnerBusinessContext();
  const {
    status,
    days,
    today,
    dayErrors,
    loadError,
    saveError,
    saveSuccess,
    isSaving,
    toggleDay,
    updateShift,
    addSecondShift,
    removeSecondShift,
    applyCopyDayToAll,
    save,
    retry,
  } = useWeeklyHours();

  const [copySourceDay, setCopySourceDay] = useState<DayOfWeek | null>(null);
  const selectedSourceDay =
    copySourceDay === null ? null : (days.find((day) => day.dayOfWeek === copySourceDay) ?? null);

  function handleConfirmCopy() {
    if (copySourceDay === null) {
      return;
    }
    applyCopyDayToAll(copySourceDay);
    setCopySourceDay(null);
  }

  async function handleSave() {
    const saved = await save();
    if (saved) {
      ownerBusiness?.retry();
    }
  }

  return (
    <div className="flex flex-col gap-6 pb-20 md:pb-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="caps-label text-muted-strong">Horarios</span>
          <h1 className="mt-0.5 font-display text-3xl leading-tight font-bold tracking-tight text-ink">
            Cuándo abrís
          </h1>
          <p className="mt-1 text-sm text-muted">
            Activá los días que trabajás y definí uno o dos turnos por día.
          </p>
        </div>

        {status === 'ready' && (
          <div className="fixed inset-x-0 bottom-[74px] z-20 border-t border-line/20 bg-paper/95 px-5 py-3 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0">
            <Button
              variant="brand"
              disabled={isSaving}
              onClick={() => void handleSave()}
              className="w-full rounded-field! px-4! text-sm! font-semibold! md:w-auto"
            >
              {isSaving ? 'Guardando…' : 'Guardar horario'}
            </Button>
          </div>
        )}
      </div>

      {status === 'loading' && (
        <div
          role="status"
          className="rounded-card border border-line/25 bg-surface p-6 shadow-card"
        >
          <p className="text-base text-muted">Cargando tu horario semanal…</p>
        </div>
      )}

      {status === 'error' && (
        <div
          role="alert"
          className="flex flex-col items-start gap-4 rounded-card border border-line/25 bg-surface p-6 shadow-card"
        >
          <p className="w-full rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink">
            {loadError ?? 'No pudimos cargar tu horario semanal.'}
          </p>
          <Button variant="brand" onClick={retry} className="rounded-field!">
            Reintentar
          </Button>
        </div>
      )}

      {status === 'empty' && (
        <div className="flex flex-col items-start gap-4 rounded-card border border-line/25 bg-sand/50 p-6 shadow-card">
          <p className="text-base text-ink">
            Todavía no hay un negocio registrado en esta cuenta. Creá primero la ficha del negocio
            para configurar el horario semanal.
          </p>
          <Link
            to="/mi-ficha"
            className="inline-flex min-h-11 items-center justify-center rounded-field bg-brand px-5 text-base font-bold text-on-brand transition-opacity hover:opacity-90 dark:bg-accent dark:text-accent-ink"
          >
            Crear mi ficha
          </Link>
        </div>
      )}

      {status === 'ready' && (
        <>
          {saveError && (
            <div
              role="alert"
              className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink"
            >
              {saveError}
            </div>
          )}

          {saveSuccess && (
            <div
              role="status"
              className="rounded-field bg-mint px-4 py-3 text-sm font-bold text-ink"
            >
              {saveSuccess}
            </div>
          )}

          <WeeklyHoursEditor
            days={days}
            today={today}
            dayErrors={dayErrors}
            disabled={isSaving}
            onToggleDay={toggleDay}
            onUpdateShift={updateShift}
            onAddSecondShift={addSecondShift}
            onRemoveSecondShift={removeSecondShift}
            onRequestCopyDay={setCopySourceDay}
          />

          <p className="px-1 text-xs text-muted">
            Tip: si un día puntual no podés abrir, no hace falta borrar tu horario — usá{' '}
            <strong className="font-semibold text-ink">«Hoy no abro»</strong> desde{' '}
            <Link
              to="/"
              className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4 dark:text-brand-light"
            >
              Inicio
            </Link>
            . Para turnos que pasan la medianoche, cargá la hora de cierre del día siguiente (por
            ejemplo, 20:00 a 02:00).
          </p>

          <CopyDayDialog
            sourceDay={selectedSourceDay}
            onCancel={() => setCopySourceDay(null)}
            onConfirm={handleConfirmCopy}
          />
        </>
      )}
    </div>
  );
}
