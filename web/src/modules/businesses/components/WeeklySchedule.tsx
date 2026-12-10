import { Card } from '@/shared/ui/Card';
import { cx } from '@/shared/ui/class-names';
import { dayName, isToday, shiftsLabel } from '../domain/weekly-schedule';
import type { WeeklySchedule as WeeklyScheduleData } from '../schemas/business-detail.schema';

// Horario de la semana (US-09): banda mint con los 7 días en filas y hoy resaltado en brand
// (docs/mockup/web.md, sección 5). Se ve entera, sin desplegar, como en el mockup. Cada día es
// una fila y no una tabla, para que a 320 px no haya que desplazarse de costado (docs/diseno.md,
// sección 9). Las horas son las de la localidad, tal como las carga el dueño.
export function WeeklySchedule({
  schedule,
  embedded = false,
}: {
  schedule: WeeklyScheduleData;
  embedded?: boolean;
}) {
  const content = (
    <>
      <h2
        id="horario-titulo"
        className={
          embedded
            ? 'text-[11px] font-bold tracking-wider text-muted uppercase'
            : 'font-display text-2xl leading-none font-bold md:text-3xl'
        }
      >
        Horario
      </h2>
      <ul
        className={embedded ? 'mt-2.5 flex flex-col gap-1' : 'mt-4 flex flex-col gap-1.5 lg:w-1/2'}
      >
        {schedule.days.map((day) => {
          const today = isToday(day, schedule.today);
          return (
            <li
              key={day.dayOfWeek}
              // El lector de pantalla anuncia la fila de hoy sin depender del color.
              aria-current={today ? 'date' : undefined}
              // flex-wrap: a 320 px, "Miércoles", "Hoy" y un turno no entran en un renglón, y las
              // horas pasan abajo, alineadas a la derecha, en lugar de salirse de la fila.
              className={cx(
                'flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 rounded-field px-3 py-2 text-sm',
                today
                  ? 'bg-brand text-on-brand dark:bg-hero-dark'
                  : embedded
                    ? 'bg-paper/70 text-ink'
                    : 'bg-paper text-ink',
              )}
            >
              <span className="flex items-baseline gap-2 font-bold">
                {dayName(day.dayOfWeek)}
                {today && (
                  <span className="text-[11px] font-bold tracking-wider text-accent uppercase">
                    Hoy
                  </span>
                )}
              </span>
              <span className="ml-auto text-right tabular-nums">{shiftsLabel(day.shifts)}</span>
            </li>
          );
        })}
      </ul>
    </>
  );

  if (embedded) {
    return (
      <section aria-labelledby="horario-titulo" className="border-t border-line/20 pt-5">
        {content}
      </section>
    );
  }

  return (
    <Card as="section" tone="mint" aria-labelledby="horario-titulo">
      {content}
    </Card>
  );
}
