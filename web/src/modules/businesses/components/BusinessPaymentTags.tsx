import { Card } from '@/shared/ui/Card';
import {
  type PaymentMethod,
  hasPaymentOrDeliveryInfo,
  paymentMethodLabel,
  uniquePaymentMethods,
} from '../domain/business-payment';

type BusinessPaymentTagsProps = {
  paymentMethods?: readonly PaymentMethod[];
  offersDelivery?: boolean;
};

// Etiquetas informativas de medios de pago y entregas en la ficha (US-17).
// Si el negocio no cargó medios de pago ni ofrece entregas, no se muestra la sección vacía.
export function BusinessPaymentTags({
  paymentMethods = [],
  offersDelivery = false,
}: BusinessPaymentTagsProps) {
  const methods = uniquePaymentMethods(paymentMethods);

  if (!hasPaymentOrDeliveryInfo(methods, offersDelivery)) {
    return null;
  }

  return (
    <Card as="section" tone="mint" aria-labelledby="pagos-entregas-titulo">
      <h2 id="pagos-entregas-titulo" className="font-display text-3xl leading-none md:text-4xl">
        Pagos y entregas
      </h2>
      <ul className="mt-5 flex flex-wrap gap-2.5">
        {methods.map((method) => (
          <li
            key={method}
            className="inline-flex items-center rounded-full border border-ink bg-paper px-4 py-2 text-sm font-bold text-ink"
          >
            {paymentMethodLabel(method)}
          </li>
        ))}
        {offersDelivery && (
          <li className="inline-flex items-center rounded-full bg-brand px-4 py-2 text-sm font-bold text-paper">
            Hace entregas
          </li>
        )}
      </ul>
    </Card>
  );
}
