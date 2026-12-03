// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BusinessPaymentTags } from '@/modules/businesses/components/BusinessPaymentTags';

afterEach(() => {
  cleanup();
});

describe('BusinessPaymentTags', () => {
  it('renders nothing when there are no payment methods and delivery is false', () => {
    const { container } = render(
      <BusinessPaymentTags paymentMethods={[]} offersDelivery={false} />,
    );

    expect(container.firstChild).toBeNull();
  });

  it('renders deduplicated payment methods and the delivery pill', () => {
    render(
      <BusinessPaymentTags
        paymentMethods={['cash', 'transfer', 'cash', 'mercado_pago']}
        offersDelivery
      />,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Pagos y entregas' })).toBeTruthy();
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Efectivo',
      'Transferencia',
      'Mercado Pago',
      'Hace entregas',
    ]);
  });

  it('renders only the delivery pill when no payment methods are provided', () => {
    render(<BusinessPaymentTags paymentMethods={[]} offersDelivery />);

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Hace entregas',
    ]);
  });
});
