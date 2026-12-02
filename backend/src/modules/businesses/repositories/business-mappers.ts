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
