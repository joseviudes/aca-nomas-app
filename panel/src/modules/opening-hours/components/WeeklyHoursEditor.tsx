import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { cx } from '../../../shared/ui/class-names';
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
    <div className="flex flex-col gap-4">
      {days.map((day) => {
        const isToday = today === day.dayOfWeek;
        const isOpen = day.shifts.length > 0;
        const dayLabel = DAY_LABELS[day.dayOfWeek];
        const headingId = `day-heading-${day.dayOfWeek}`;
        const error = dayErrors[day.dayOfWeek];

        return (
          <Card
            key={day.dayOfWeek}
            as="article"
            tone={isToday ? 'mint' : 'surface'}
            aria-labelledby={headingId}
            aria-current={isToday ? 'date' : undefined}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 id={headingId} className="text-lg font-bold text-ink">
                  {dayLabel}
                </h2>
                {isToday && (
                  <span className="caps-label rounded-full bg-accent px-2.5 py-1 text-ink">
                    Hoy
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOpen}
                  aria-label={`${dayLabel} abierto`}
                  disabled={disabled}
                  onClick={() => onToggleDay(day.dayOfWeek)}
                  className={cx(
                    'inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border px-3.5 text-sm font-bold',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    isOpen ? 'border-brand bg-brand text-paper' : 'border-line bg-paper text-ink',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cx(
                      'inline-flex h-5 w-9 items-center rounded-full p-0.5',
                      isOpen ? 'justify-end bg-accent' : 'justify-start bg-line',
                    )}
                  >
                    <span className="h-4 w-4 rounded-full bg-surface" />
                  </span>
                  <span>{isOpen ? 'Abierto' : 'Cerrado'}</span>
                </button>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onRequestCopyDay(day.dayOfWeek)}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-3 text-sm font-bold text-brand underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Copiar a todos
                </button>
              </div>
            </div>

            {!isOpen ? (
              <p className="text-sm font-bold text-muted-strong">Cerrado</p>
            ) : (
              <div className="flex flex-col gap-3">
                {day.shifts.map((shift, shiftIndex) => {
                  const opensId = `day-${day.dayOfWeek}-shift-${shiftIndex}-opens`;
                  const closesId = `day-${day.dayOfWeek}-shift-${shiftIndex}-closes`;

                  return (
                    <div
                      key={shiftIndex}
                      className="flex flex-col gap-3 sm:flex-row sm:items-end lg:gap-4"
                    >
                      <div className="grid flex-1 grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1.5">
                          <label htmlFor={opensId} className="text-sm font-bold text-ink">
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
                            className="min-h-12 w-full rounded-field border border-line bg-surface px-3 text-base text-ink disabled:cursor-not-allowed disabled:opacity-50"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label htmlFor={closesId} className="text-sm font-bold text-ink">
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
                            className="min-h-12 w-full rounded-field border border-line bg-surface px-3 text-base text-ink disabled:cursor-not-allowed disabled:opacity-50"
                          />
                        </div>
                      </div>

                      {shiftIndex === 1 && (
                        <Button
                          variant="secondary"
                          disabled={disabled}
                          onClick={() => onRemoveSecondShift(day.dayOfWeek, shiftIndex)}
                          className="w-full sm:w-auto"
                        >
                          Quitar
                        </Button>
                      )}
                    </div>
                  );
                })}

                {day.shifts.length < MAX_SHIFTS_PER_DAY && (
                  <div>
                    <Button
                      variant="secondary"
                      disabled={disabled}
                      onClick={() => onAddSecondShift(day.dayOfWeek)}
                      className="w-full sm:w-auto"
                    >
                      + Agregar turno
                    </Button>
                  </div>
                )}
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-field bg-alert px-3.5 py-2.5 text-sm font-bold text-ink"
              >
                {error}
              </p>
            )}
          </Card>
        );
      })}
    </div>
  );
}
