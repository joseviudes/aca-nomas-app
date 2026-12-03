import type { DayOfWeek, OpeningHours } from '../../opening-hours/domain/opening-hours.types.js';
import type { ChannelType, PaymentMethod } from '../../../shared/contract/constants.js';
import { PAYMENT_METHODS } from '../../../shared/contract/constants.js';
import type { ContactChannelEntry } from '../../../shared/ports/business.repository.js';

// Lo que comparten los repositorios de negocios para leer canales y medios de pago de la base.

// Siempre en el mismo orden (whatsapp y después instagram, el del enum de la base).
export const CHANNELS_SELECT = {
  select: { type: true, value: true, isPublic: true },
  orderBy: { type: 'asc' },
} as const;

export function toChannelEntries(
  rows: { type: ChannelType; value: string; isPublic: boolean }[],
): ContactChannelEntry[] {
  return rows.map(({ type, value, isPublic }) => ({ type, value, isPublic }));
}

const isPaymentMethod = (value: unknown): value is PaymentMethod =>
  PAYMENT_METHODS.some((method) => method === value);

// La columna es JSONB y la base solo asegura que sea una lista (D-22). Lo que no sea un medio de
// pago conocido, por ejemplo uno que se sacó del contrato, no llega a la API.
export function toPaymentMethods(value: unknown): PaymentMethod[] {
  return Array.isArray(value) ? value.filter(isPaymentMethod) : [];
}

// PostgreSQL devuelve TIME y DATE como Date en UTC (1970-01-01T08:00:00Z, 2026-11-17T00:00:00Z).
// isOpenNow trabaja con las horas y la fecha locales tal como se guardaron, sin zona.
const toTime = (value: Date): string => value.toISOString().slice(11, 16);
const toDate = (value: Date): string => value.toISOString().slice(0, 10);

// Al revés, para guardar: una hora `HH:mm` y una fecha `AAAA-MM-DD` se escriben como Date en UTC, que
// es como PostgreSQL entrega y recibe TIME y DATE (sin zona: lo guardado es la hora local tal cual).
export const fromTime = (value: string): Date => new Date(`1970-01-01T${value}:00.000Z`);
export const fromDate = (value: string): Date => new Date(`${value}T00:00:00.000Z`);

// Lo que hay que leer de la base para saber el estado y el horario de un negocio. Lo comparten el
// listado y la ficha: así los dos calculan el estado con los mismos datos.
export const OPENING_HOURS_SELECT = {
  isPaused: true,
  closedTodayDate: true,
  locality: { select: { timezone: true } },
  openingHours: { select: { dayOfWeek: true, opensAt: true, closesAt: true } },
} as const;

export interface OpeningHoursRow {
  isPaused: boolean;
  closedTodayDate: Date | null;
  openingHours: { dayOfWeek: number; opensAt: Date; closesAt: Date }[];
}

export function toOpeningHours(row: OpeningHoursRow): OpeningHours {
  return {
    isPaused: row.isPaused,
    closedTodayDate: row.closedTodayDate ? toDate(row.closedTodayDate) : null,
    shifts: row.openingHours.map((shift) => ({
      // La base solo acepta de 1 a 7 (opening_hours_day_of_week_check).
      dayOfWeek: shift.dayOfWeek as DayOfWeek,
      opensAt: toTime(shift.opensAt),
      closesAt: toTime(shift.closesAt),
    })),
  };
}
