import { useState } from 'react';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { CopyDayDialog } from '../components/CopyDayDialog';
import { WeeklyHoursEditor } from '../components/WeeklyHoursEditor';
import { useWeeklyHours } from '../hooks/use-weekly-hours';
import type { DayOfWeek } from '../schemas/opening-hours.schema';

export function OpeningHoursPage() {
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

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6 pb-20 md:pb-0">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="caps-label text-brand">Horarios</span>
          <h1 className="mt-2 font-display text-4xl leading-none md:text-5xl">Cuándo abrís</h1>
        </div>

        {status === 'ready' && (
          <div className="fixed inset-x-0 bottom-[78px] z-10 border-t border-mint bg-paper px-5 py-3 md:static md:border-0 md:bg-transparent md:p-0">
            <Button
              variant="brand"
              disabled={isSaving}
              onClick={() => void save()}
              className="w-full md:w-auto"
            >
              {isSaving ? 'Guardando…' : 'Guardar horario'}
            </Button>
          </div>
        )}
      </div>

      {status === 'loading' && (
        <Card tone="surface" role="status">
          <p className="text-base text-muted">Cargando tu horario semanal…</p>
        </Card>
      )}

      {status === 'error' && (
        <Card tone="surface" role="alert" className="flex flex-col items-start gap-4">
          <p className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink">
            {loadError ?? 'No pudimos cargar tu horario semanal.'}
          </p>
          <Button variant="brand" onClick={retry}>
            Reintentar
          </Button>
        </Card>
      )}

      {status === 'empty' && (
        <Card tone="sand" className="flex flex-col items-start gap-4">
          <p className="text-base text-ink">
            Todavía no hay un negocio registrado en esta cuenta. Creá primero la ficha del negocio
            para configurar el horario semanal.
          </p>
          <Button variant="brand" onClick={retry}>
            Reintentar
          </Button>
        </Card>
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

          <Card tone="sand" as="section" className="flex flex-col gap-2 text-sm text-ink">
            <p className="font-bold">Cómo cargar tus horarios</p>
            <p>
              Podés cargar hasta dos turnos por día. Si un día queda apagado, los vecinos lo van a
              ver como cerrado.
            </p>
            <p>
              Para un turno que cierra después de la medianoche, cargá la hora de cierre del día
              siguiente (por ejemplo, de 20:00 a 02:00).
            </p>
          </Card>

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
