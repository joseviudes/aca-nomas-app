import { Card } from '@/shared/ui/Card';
import {
  type PaymentMethod,
  hasPaymentOrDeliveryInfo,
  paymentMethodLabel,
  uniquePaymentMethods,
} from '../domain/business-payment';

type BusinessPaymentTagsProps = {
  paymentMethods: readonly PaymentMethod[];
  offersDelivery: boolean;
  embedded?: boolean;
};

// Etiquetas informativas de medios de pago y entregas en la ficha (US-17).
// Si el negocio no cargó medios de pago ni ofrece entregas, no se muestra la sección vacía.
export function BusinessPaymentTags({
  paymentMethods,
  offersDelivery,
  embedded = false,
}: BusinessPaymentTagsProps) {
  const methods = uniquePaymentMethods(paymentMethods);

  if (!hasPaymentOrDeliveryInfo(methods, offersDelivery)) {
    return null;
  }

  const content = (
    <>
      <h2
        id="pagos-entregas-titulo"
        className={
          embedded
            ? 'text-[11px] font-bold tracking-wider text-muted uppercase'
            : 'font-display text-2xl leading-none font-bold md:text-3xl'
        }
      >
        Pagos y entregas
      </h2>
      <ul className={embedded ? 'mt-2.5 flex flex-wrap gap-1.5' : 'mt-4 flex flex-wrap gap-2'}>
        {methods.map((method) => (
          <li
            key={method}
            className="inline-flex items-center rounded-full border border-line/30 bg-paper px-3.5 py-1.5 text-sm font-semibold text-ink"
          >
            {paymentMethodLabel(method)}
          </li>
        ))}
        {offersDelivery && (
          <li className="inline-flex items-center rounded-full bg-brand px-3.5 py-1.5 text-sm font-semibold text-on-brand dark:bg-mint dark:text-mint-light">
            Hace entregas
          </li>
        )}
      </ul>
    </>
  );

  if (embedded) {
    return (
      <section aria-labelledby="pagos-entregas-titulo" className="border-t border-line/20 pt-5">
        {content}
      </section>
    );
  }

  return (
    <Card as="section" tone="mint" aria-labelledby="pagos-entregas-titulo">
      {content}
    </Card>
  );
}
