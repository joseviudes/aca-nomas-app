import { PAYMENT_METHODS } from '@/shared/api/contract/api-constants.generated';

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  card: 'Tarjeta',
  mercado_pago: 'Mercado Pago',
};

export function paymentMethodLabel(method: PaymentMethod): string {
  return PAYMENT_METHOD_LABELS[method];
}

// Elimina duplicados respetando el orden original para mostrar cada medio de pago una sola vez.
export function uniquePaymentMethods(methods: readonly PaymentMethod[]): PaymentMethod[] {
  const seen = new Set<PaymentMethod>();
  const result: PaymentMethod[] = [];

  for (const method of methods) {
    if (seen.has(method)) continue;
    seen.add(method);
    result.push(method);
  }

  return result;
}

export function hasPaymentOrDeliveryInfo(
  paymentMethods: readonly PaymentMethod[],
  offersDelivery: boolean,
): boolean {
  return offersDelivery || paymentMethods.length > 0;
}
