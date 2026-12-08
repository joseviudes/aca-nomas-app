import { describe, expect, it } from 'vitest';
import {
  PAYMENT_METHOD_LABELS,
  hasPaymentOrDeliveryInfo,
  paymentMethodLabel,
  uniquePaymentMethods,
} from '@/modules/businesses/domain/business-payment';
import { PAYMENT_METHODS } from '@/shared/api/contract/api-constants.generated';

describe('business-payment', () => {
  it('defines a Spanish label for every payment method in the contract', () => {
    for (const method of PAYMENT_METHODS) {
      expect(PAYMENT_METHOD_LABELS[method]).toBeTruthy();
      expect(paymentMethodLabel(method)).toBe(PAYMENT_METHOD_LABELS[method]);
    }

    expect(paymentMethodLabel('cash')).toBe('Efectivo');
    expect(paymentMethodLabel('transfer')).toBe('Transferencia');
    expect(paymentMethodLabel('card')).toBe('Tarjeta');
    expect(paymentMethodLabel('mercado_pago')).toBe('Transferencia');
  });

  it('normalizes legacy mercado_pago to transfer and deduplicates preserving original order', () => {
    expect(
      uniquePaymentMethods(['cash', 'mercado_pago', 'cash', 'transfer', 'mercado_pago']),
    ).toEqual(['cash', 'transfer']);
    expect(uniquePaymentMethods(['transfer', 'mercado_pago'])).toEqual(['transfer']);
    expect(uniquePaymentMethods([])).toEqual([]);
  });

  it('detects when a business has payment or delivery info to display', () => {
    expect(hasPaymentOrDeliveryInfo([], false)).toBe(false);
    expect(hasPaymentOrDeliveryInfo(['cash'], false)).toBe(true);
    expect(hasPaymentOrDeliveryInfo([], true)).toBe(true);
    expect(hasPaymentOrDeliveryInfo(['transfer', 'card'], true)).toBe(true);
  });
});
