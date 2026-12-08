import type { PaymentMethod } from '../schemas/business-detail.schema';

export type { PaymentMethod };

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  card: 'Tarjeta',
  // Valor legado unificado en Transferencia para coincidir con el panel.
  mercado_pago: 'Transferencia',
};

// Unifica el valor legado "mercado_pago" en "transfer".
export function normalizePaymentMethod(
  method: PaymentMethod,
): Exclude<PaymentMethod, 'mercado_pago'> {
  return method === 'mercado_pago' ? 'transfer' : method;
}

export function paymentMethodLabel(method: PaymentMethod): string {
  return PAYMENT_METHOD_LABELS[normalizePaymentMethod(method)];
}

// Normaliza valores legados y elimina duplicados respetando el orden original.
export function uniquePaymentMethods(methods: readonly PaymentMethod[]): PaymentMethod[] {
  const seen = new Set<PaymentMethod>();
  const result: PaymentMethod[] = [];

  for (const method of methods) {
    const normalized = normalizePaymentMethod(method);
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    result.push(normalized);
  }

  return result;
}

export function hasPaymentOrDeliveryInfo(
  paymentMethods: readonly PaymentMethod[],
  offersDelivery: boolean,
): boolean {
  return offersDelivery || paymentMethods.length > 0;
}
