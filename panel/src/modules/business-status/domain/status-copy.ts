import type {
  BusinessState,
  OwnerBusinessStatus,
  StatusReason,
} from '../schemas/business-status.schema';

export const DEFAULT_TIMEZONE = 'America/Argentina/Buenos_Aires';
export const SOON_MINUTES = 60;

const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;

export interface StatusTiming {
  text: string;
  emphasized: boolean;
}

export const STATUS_LABELS: Record<BusinessState, string> = {
  open: 'Abierto',
  closed: 'Cerrado',
  closed_today: 'Hoy no abre',
  paused: 'Pausado',
};

export const STATUS_REASON_MESSAGES: Record<StatusReason, string> = {
  within_hours: 'Estás dentro de tu horario semanal.',
  outside_hours: 'Estás fuera de tu horario semanal.',
  no_hours: 'Todavía no cargaste horarios para tu negocio.',
  closed_today: 'Marcaste «Hoy no abro». Mañana vuelve automáticamente a tu horario normal.',
  paused: 'Tu negocio está pausado. Seguirá así hasta que lo reactives.',
};

interface Moment {
  minutes: number;
  time: string;
  dayDiff: number;
  weekday: string;
}

function formatTime(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(instant);
}

function formatWeekday(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('es-AR', { timeZone, weekday: 'long' })
    .format(instant)
    .toLowerCase();
}

function localDayNumber(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(instant);
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Math.round(Date.UTC(part('year'), part('month') - 1, part('day')) / MS_PER_DAY);
}

function momentFrom(iso: string | null, now: Date, timeZone: string): Moment | null {
  if (iso === null) return null;
  const instant = new Date(iso);
  if (Number.isNaN(instant.getTime())) return null;

  const minutes = Math.ceil((instant.getTime() - now.getTime()) / MS_PER_MINUTE);
  if (minutes <= 0) return null;

  try {
    return {
      minutes,
      time: formatTime(instant, timeZone),
      dayDiff: localDayNumber(instant, timeZone) - localDayNumber(now, timeZone),
      weekday: formatWeekday(instant, timeZone),
    };
  } catch (error) {
    if (error instanceof RangeError) return null;
    throw error;
  }
}

function whenText(verb: string, moment: Moment): string {
  if (moment.dayDiff === 0) return `${verb} a las ${moment.time}`;
  if (moment.dayDiff === 1) return `${verb} mañana a las ${moment.time}`;
  const day = moment.dayDiff >= 7 ? `el próximo ${moment.weekday}` : `el ${moment.weekday}`;
  return `${verb} ${day} a las ${moment.time}`;
}

function soonOrWhen(
  verb: 'Cierra' | 'Abre',
  iso: string | null,
  now: Date,
  timeZone: string,
): StatusTiming | null {
  const moment = momentFrom(iso, now, timeZone);
  if (!moment) return null;
  if (moment.minutes <= SOON_MINUTES) {
    return { text: `${verb} en ${moment.minutes} min · ${moment.time}`, emphasized: true };
  }
  return { text: whenText(verb, moment), emphasized: false };
}

export function formatStatusTiming(
  status: OwnerBusinessStatus,
  now: Date = new Date(),
  timeZone: string = DEFAULT_TIMEZONE,
): StatusTiming | null {
  switch (status.state) {
    case 'open':
      if (status.closesAt === null) return { text: 'Abierto las 24 horas', emphasized: false };
      return soonOrWhen('Cierra', status.closesAt, now, timeZone);
    case 'closed':
      return soonOrWhen('Abre', status.nextOpeningAt, now, timeZone);
    case 'closed_today': {
      const moment = momentFrom(status.nextOpeningAt, now, timeZone);
      return moment ? { text: whenText('Vuelve', moment), emphasized: false } : null;
    }
    case 'paused':
      return null;
  }
}

export function getBusinessStatusErrorMessage(code: string | null): string {
  switch (code) {
    case 'NETWORK_ERROR':
      return 'No pudimos conectarnos con el servidor. Revisá tu conexión e intentá de nuevo.';
    case 'INVALID_RESPONSE':
      return 'Recibimos una respuesta inesperada del servidor. Intentá de nuevo en unos instantes.';
    case 'FORBIDDEN':
      return 'No tenés permiso para administrar este negocio.';
    case 'BUSINESS_NOT_FOUND':
      return 'No encontramos tu negocio. Volvé a intentarlo en unos instantes.';
    case 'UNAUTHORIZED':
      return 'Tu sesión venció. Volvé a ingresar.';
    default:
      return 'No pudimos actualizar el estado del negocio. Intentá de nuevo.';
  }
}
