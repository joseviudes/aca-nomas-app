import { cx } from '../../../shared/ui/class-names';
import { CopyIcon } from '../../../shared/ui/PanelIcons';
import { Switch } from '../../../shared/ui/Switch';
import { DAY_LABELS, MAX_SHIFTS_PER_DAY } from '../domain/weekly-hours';
import type { DayOfWeek, DaySchedule, Shift } from '../schemas/opening-hours.schema';

type WeeklyHoursEditorProps = {
  days: readonly DaySchedule[];
  today: DayOfWeek | null;
  dayErrors: Partial<Record<DayOfWeek, string>>;
  disabled?: boolean;
  onToggleDay: (dayOfWeek: DayOfWeek) => void;
  onUpdateShift: (
    dayOfWeek: DayOfWeek,
    shiftIndex: number,
    field: keyof Shift,
    value: string,
  ) => void;
  onAddSecondShift: (dayOfWeek: DayOfWeek) => void;
  onRemoveSecondShift: (dayOfWeek: DayOfWeek, shiftIndex: number) => void;
  onRequestCopyDay: (dayOfWeek: DayOfWeek) => void;
};

export function WeeklyHoursEditor({
  days,
  today,
  dayErrors,
  disabled = false,
  onToggleDay,
  onUpdateShift,
  onAddSecondShift,
  onRemoveSecondShift,
  onRequestCopyDay,
}: WeeklyHoursEditorProps) {
  return (
    <section
      aria-label="Horario semanal"
      className="overflow-hidden rounded-card border border-line/25 bg-surface shadow-card"
    >
      <div className="divide-y divide-line/20">
        {days.map((day) => {
          const isToday = today === day.dayOfWeek;
          const isOpen = day.shifts.length > 0;
          const dayLabel = DAY_LABELS[day.dayOfWeek];
          const headingId = `day-heading-${day.dayOfWeek}`;
          const error = dayErrors[day.dayOfWeek];

          return (
            <article
              key={day.dayOfWeek}
              aria-labelledby={headingId}
              aria-current={isToday ? 'date' : undefined}
              className={cx(
                'flex flex-col gap-3 px-4 py-4 transition-colors sm:px-6',
                isToday ? 'bg-mint/35' : !isOpen && 'bg-paper/40',
              )}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
                <div className="flex shrink-0 items-center justify-between sm:w-44">
                  <div className="flex items-center gap-2">
                    <h2 id={headingId} className="font-display text-base font-bold text-ink">
                      {dayLabel}
                    </h2>
                    {isToday && (
                      <span className="rounded-[5px] bg-accent px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-accent-ink uppercase">
                        Hoy
                      </span>
                    )}
                  </div>

                  <Switch
                    checked={isOpen}
                    label={`${dayLabel} abierto`}
                    disabled={disabled}
                    onChange={() => onToggleDay(day.dayOfWeek)}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  {!isOpen ? (
                    <p className="flex min-h-11 items-center text-sm text-muted">Cerrado</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {day.shifts.map((shift, shiftIndex) => {
                        const opensId = `day-${day.dayOfWeek}-shift-${shiftIndex}-opens`;
                        const closesId = `day-${day.dayOfWeek}-shift-${shiftIndex}-closes`;

                        return (
                          <div key={shiftIndex} className="flex flex-wrap items-center gap-2">
                            <div className="inline-flex items-center gap-1.5">
                              <label htmlFor={opensId} className="sr-only">
                                Desde
                              </label>
                              <input
                                id={opensId}
                                type="time"
                                value={shift.opensAt}
                                disabled={disabled}
                                onChange={(event) =>
                                  onUpdateShift(
                                    day.dayOfWeek,
                                    shiftIndex,
                                    'opensAt',
                                    event.target.value,
                                  )
                                }
                                className="min-h-12 rounded-field border border-line/45 bg-surface px-3 text-base font-medium text-ink tabular-nums disabled:cursor-not-allowed disabled:opacity-50"
                              />
                              <span className="text-xs text-muted">a</span>
                              <label htmlFor={closesId} className="sr-only">
                                Hasta
                              </label>
                              <input
                                id={closesId}
                                type="time"
                                value={shift.closesAt}
                                disabled={disabled}
                                onChange={(event) =>
                                  onUpdateShift(
                                    day.dayOfWeek,
                                    shiftIndex,
                                    'closesAt',
                                    event.target.value,
                                  )
                                }
                                className="min-h-12 rounded-field border border-line/45 bg-surface px-3 text-base font-medium text-ink tabular-nums disabled:cursor-not-allowed disabled:opacity-50"
                              />
                            </div>

                            {shiftIndex === 1 && (
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() => onRemoveSecondShift(day.dayOfWeek, shiftIndex)}
                                className="inline-flex min-h-11 cursor-pointer items-center rounded-field px-3 text-xs font-semibold text-muted transition-colors hover:bg-sand/50 hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Quitar
                              </button>
                            )}

                            {shiftIndex === 0 && day.shifts.length < MAX_SHIFTS_PER_DAY && (
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() => onAddSecondShift(day.dayOfWeek)}
                                className="inline-flex min-h-11 cursor-pointer items-center rounded-field px-3 text-xs font-semibold text-brand transition-colors hover:bg-mint/40 hover:underline disabled:cursor-not-allowed disabled:opacity-50 dark:text-brand-light"
                              >
                                + 2° turno
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 sm:w-36 sm:justify-end">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onRequestCopyDay(day.dayOfWeek)}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-field px-2.5 text-xs font-semibold text-muted-strong transition-colors hover:bg-sand/40 hover:text-brand disabled:cursor-not-allowed disabled:opacity-50 dark:hover:text-brand-light"
                  >
                    <CopyIcon />
                    <span>Copiar a todos</span>
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-field bg-alert px-3.5 py-2.5 text-sm font-bold text-ink"
                >
                  {error}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
