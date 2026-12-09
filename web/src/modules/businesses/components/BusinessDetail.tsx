import { FavoriteButton } from '@/modules/favorites';
import { cx } from '@/shared/ui/class-names';
import { statusText } from '../domain/business-status-text';
import type { BusinessDetail as BusinessDetailData } from '../schemas/business-detail.schema';
import { BusinessPaymentTags } from './BusinessPaymentTags';
import { BusinessPhoto } from './BusinessPhoto';
import { BusinessStatusBadge } from './BusinessStatusBadge';
import { RatingBadge } from './RatingBadge';
import { WeeklySchedule } from './WeeklySchedule';

type BusinessDetailProps = {
  business: BusinessDetailData;
  // Hora del servidor al armar la ficha: el texto "Cierra en 40 min" se calcula con ella, nunca
  // con el reloj del navegador, para que la página llegue armada igual que la pidió la API.
  now: Date;
};

// Bloque superior de la ficha: foto protagonista, estado en vivo, rubro, nombre y descripción.
export function BusinessDetailHeader({ business, now }: BusinessDetailProps) {
  // El estado lo decide la API; la web solo dice cuándo cambia, en la hora de la localidad.
  const line = statusText(business.status, now, business.schedule.timezone);

  return (
    <section className="overflow-hidden rounded-card border border-line/20 bg-surface shadow-card motion-safe:animate-fade-up">
      <BusinessPhoto
        photoUrl={business.photoUrl}
        businessName={business.name}
        categorySlug={business.category.slug}
        categoryName={business.category.name}
        variant="detail"
      >
        {/* La etiqueta de estado va sobre la foto protagonista en todos los anchos. */}
        <div className="absolute top-3.5 left-3.5">
          <BusinessStatusBadge state={business.status.state} />
        </div>
        <FavoriteButton
          slug={business.slug}
          businessName={business.name}
          className="absolute top-3.5 right-3.5 z-10"
        />
      </BusinessPhoto>

      <div className="flex min-w-0 flex-col gap-2 p-5 break-words sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <p className="self-start rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-brand uppercase dark:text-mint-light">
            {business.category.name} · {business.locality.name}
          </p>
          {business.ratingAverage !== null && business.ratingCount > 0 && (
            <a
              href="#calificaciones"
              className="inline-flex w-fit items-center gap-1 rounded-full transition-opacity duration-150 hover:opacity-80"
            >
              <RatingBadge
                ratingAverage={business.ratingAverage}
                ratingCount={business.ratingCount}
              />
            </a>
          )}
        </div>
        <h1 className="font-display text-3xl leading-tight font-bold text-balance md:text-4xl">
          {business.name}
        </h1>
        {/* Sin línea si está en pausa o falta el dato: la etiqueta ya dice el estado. */}
        {line && (
          <p
            className={cx(
              'text-base tabular-nums',
              line.emphasized ? 'font-bold text-brand dark:text-brand-light' : 'text-muted-strong',
            )}
          >
            {line.text}
          </p>
        )}
        {business.description && (
          <p className="max-w-prose text-base leading-relaxed text-muted-strong">
            {business.description}
          </p>
        )}
      </div>
    </section>
  );
}

// Bloque secundario de la ficha: medios de pago, entregas y horario semanal completo.
export function BusinessDetailBody({ business }: { business: BusinessDetailData }) {
  return (
    <div className="flex min-w-0 flex-col gap-5 rounded-card border border-line/20 bg-surface p-5 shadow-card sm:p-6">
      <BusinessPaymentTags
        paymentMethods={business.paymentMethods}
        offersDelivery={business.offersDelivery}
        embedded
      />
      <WeeklySchedule schedule={business.schedule} embedded />
    </div>
  );
}

// Composición completa para usos aislados y pruebas unitarias.
export function BusinessDetail({ business, now }: BusinessDetailProps) {
  return (
    <article className="flex flex-col gap-5">
      <BusinessDetailHeader business={business} now={now} />
      <BusinessDetailBody business={business} />
    </article>
  );
}
