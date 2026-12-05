import { useEffect, useId } from 'react';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { DAY_LABELS } from '../domain/weekly-hours';
import type { DaySchedule } from '../schemas/opening-hours.schema';

type CopyDayDialogProps = {
  sourceDay: DaySchedule | null;
  onCancel: () => void;
  onConfirm: () => void;
};

function formatShiftSummary(day: DaySchedule): string {
  if (day.shifts.length === 0) {
    return 'Cerrado';
  }
  return day.shifts
    .map((shift) => `${shift.opensAt || '--:--'} a ${shift.closesAt || '--:--'}`)
    .join(' · ');
}

export function CopyDayDialog({ sourceDay, onCancel, onConfirm }: CopyDayDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!sourceDay) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCancel();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onCancel, sourceDay]);

  if (!sourceDay) {
    return null;
  }

  const dayLabel = DAY_LABELS[sourceDay.dayOfWeek];
  const summary = formatShiftSummary(sourceDay);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
      <Card
        as="section"
        tone="surface"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="flex w-full max-w-md flex-col gap-4 border border-line"
      >
        <div className="flex flex-col gap-2">
          <h2 id={titleId} className="font-display text-2xl leading-tight text-ink">
            ¿Copiar {dayLabel} a todos los días?
          </h2>
          <p id={descriptionId} className="text-sm text-muted">
            Vas a reemplazar el horario de los otros seis días con el de {dayLabel}:
          </p>
          <p className="rounded-field bg-mint px-3.5 py-2.5 text-sm font-bold text-ink">
            {summary}
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={onCancel}
            className="w-full rounded-field! sm:w-auto"
          >
            Cancelar
          </Button>
          <Button variant="brand" onClick={onConfirm} className="w-full rounded-field! sm:w-auto">
            Sí, copiar a todos
          </Button>
        </div>
      </Card>
    </div>
  );
}
