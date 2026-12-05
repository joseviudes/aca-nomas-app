import {
  LOCAL_TIME_PATTERN_SOURCE,
  MAX_SHIFTS_PER_DAY,
} from '../../../shared/api/contract/api-constants.generated';
import type { DayOfWeek, DaySchedule, Shift } from '../schemas/opening-hours.schema';

export { MAX_SHIFTS_PER_DAY };

export const DAY_LABELS: Record<DayOfWeek, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};

export const DEFAULT_FIRST_SHIFT: Shift = {
  opensAt: '09:00',
  closesAt: '18:00',
};

const MINUTES_PER_DAY = 24 * 60;
const AFTERNOON_SHIFT_START_MINUTES = 17 * 60;
const localTimeRegex = new RegExp(LOCAL_TIME_PATTERN_SOURCE);

export function isValidLocalTime(time: string): boolean {
  return localTimeRegex.test(time);
}

export function toMinutes(time: string): number {
  const [hoursText, minutesText] = time.split(':');
  return Number(hoursText) * 60 + Number(minutesText);
}

// Dos turnos se evalúan como intervalos semiabiertos [start, end). Si el cierre es menor o igual a
// la apertura, el turno cruza la medianoche (o dura 24 horas) y suma 1440 minutos al cierre.
export function shiftsOverlap(a: Shift, b: Shift): boolean {
  const aStart = toMinutes(a.opensAt);
  const aRawEnd = toMinutes(a.closesAt);
  const aEnd = aRawEnd <= aStart ? aRawEnd + MINUTES_PER_DAY : aRawEnd;

  const bStart = toMinutes(b.opensAt);
  const bRawEnd = toMinutes(b.closesAt);
  const bEnd = bRawEnd <= bStart ? bRawEnd + MINUTES_PER_DAY : bRawEnd;

  return aStart < bEnd && bStart < aEnd;
}

export function validateDayShifts(shifts: readonly Shift[]): string | null {
  if (shifts.length > MAX_SHIFTS_PER_DAY) {
    return 'Podés cargar hasta dos turnos por día.';
  }

  for (const shift of shifts) {
    if (!isValidLocalTime(shift.opensAt) || !isValidLocalTime(shift.closesAt)) {
      return 'Completá la hora de apertura y cierre en formato HH:mm.';
    }
  }

  if (shifts.length === 2 && shiftsOverlap(shifts[0], shifts[1])) {
    return 'Los turnos del mismo día no se pueden superponer.';
  }

  return null;
}

export function validateWeeklyDays(
  days: readonly DaySchedule[],
): Partial<Record<DayOfWeek, string>> {
  const errors: Partial<Record<DayOfWeek, string>> = {};

  for (const day of days) {
    const error = validateDayShifts(day.shifts);
    if (error !== null) {
      errors[day.dayOfWeek] = error;
    }
  }

  return errors;
}

export function normalizeWeeklyDays(days: readonly DaySchedule[]): DaySchedule[] {
  return [...days]
    .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
    .map((day) => ({
      dayOfWeek: day.dayOfWeek,
      shifts: [...day.shifts]
        .map((shift) => ({ opensAt: shift.opensAt, closesAt: shift.closesAt }))
        .sort((a, b) => a.opensAt.localeCompare(b.opensAt)),
    }));
}

export function createSecondShift(firstShift: Shift): Shift {
  if (isValidLocalTime(firstShift.opensAt) && isValidLocalTime(firstShift.closesAt)) {
    const start = toMinutes(firstShift.opensAt);
    const end = toMinutes(firstShift.closesAt);

    if (end > start && end <= AFTERNOON_SHIFT_START_MINUTES) {
      return { opensAt: '17:00', closesAt: '21:00' };
    }
  }

  return { opensAt: '', closesAt: '' };
}

export function copyDayToAll(days: readonly DaySchedule[], sourceDay: DayOfWeek): DaySchedule[] {
  const source = days.find((day) => day.dayOfWeek === sourceDay);
  if (!source) {
    return days.map((day) => ({
      dayOfWeek: day.dayOfWeek,
      shifts: day.shifts.map((shift) => ({ ...shift })),
    }));
  }

  return days.map((day) => ({
    dayOfWeek: day.dayOfWeek,
    shifts:
      day.dayOfWeek === sourceDay
        ? day.shifts.map((shift) => ({ ...shift }))
        : source.shifts.map((shift) => ({ ...shift })),
  }));
}

export function getOpeningHoursErrorMessage(code: string | null): string {
  switch (code) {
    case 'VALIDATION_ERROR':
      return 'Revisá los horarios cargados: hay turnos incompletos o superpuestos.';
    case 'UNAUTHORIZED':
      return 'Tu sesión venció. Volvé a ingresar para guardar los horarios.';
    case 'FORBIDDEN':
      return 'No tenés permisos para editar los horarios de este negocio.';
    case 'BUSINESS_NOT_FOUND':
      return 'No encontramos tu negocio. Actualizá la página e intentá de nuevo.';
    case 'NETWORK_ERROR':
      return 'No pudimos conectar con el servidor. Revisá tu conexión e intentá de nuevo.';
    case 'INVALID_RESPONSE':
      return 'Recibimos una respuesta inesperada del servidor. Intentá de nuevo en unos minutos.';
    default:
      return 'No pudimos procesar los horarios. Intentá de nuevo en unos minutos.';
  }
}
