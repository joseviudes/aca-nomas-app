import Link from 'next/link';
import { FavoriteButton } from '@/modules/favorites';
import { cx } from '@/shared/ui/class-names';
import { businessDetailPath } from '../domain/business-display';
import { statusText } from '../domain/business-status-text';
import { formatBusinessCategoryMeta } from '../domain/distance';
import type { BusinessListItem } from '../schemas/business-list.schema';
import { BusinessPhoto } from './BusinessPhoto';
import { BusinessStatusBadge } from './BusinessStatusBadge';
import { RatingBadge } from './RatingBadge';

const DEFAULT_TIME_ZONE = 'America/Argentina/Buenos_Aires';

// Negocio del listado (US-01). En modo lista, tocar la tarjeta o "Ver ficha →" abre la ficha.
// Cuando el mapa está activo (`selectOnCardClick`), tocar el cuerpo de la tarjeta enfoca ese
// negocio en el mapa y "Ver ficha →" sigue abriendo la ficha.
export function BusinessCard({
  business,
  distanceLabel,
  showLocality = false,
  isSelected = false,
  selectOnCardClick = false,
  onSelect,
  now,
}: {
  business: BusinessListItem;
  distanceLabel?: string | null;
  showLocality?: boolean;
  isSelected?: boolean;
  selectOnCardClick?: boolean;
  onSelect?: () => void;
  now?: Date;
}) {
  const canSelectFromBody = Boolean(selectOnCardClick && onSelect);
  const detailHref = businessDetailPath(business.slug);
  const statusLine = now ? statusText(business.status, now, DEFAULT_TIME_ZONE) : null;

  return (
    <article
      className={cx(
        'relative flex h-full flex-col overflow-hidden rounded-card border motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-200',
        isSelected
          ? 'border-2 border-brand bg-mint shadow-card'
          : 'border-line/20 bg-surface shadow-card sm:hover:-translate-y-0.5 sm:hover:border-brand/35 sm:hover:shadow-card-hover',
      )}
    >
      <div className="group relative flex flex-1 cursor-pointer flex-col items-stretch">
        {/* Capa interactiva superpuesta: enfoca el mapa en modo mapa o abre la ficha en modo lista,
            sin anidar el <h3> dentro de un <a> ni de un <button>. */}
        {canSelectFromBody ? (
          <button
            type="button"
            onClick={onSelect}
            aria-label={`Enfocar ${business.name} en el mapa`}
            className="absolute inset-0 z-10 cursor-pointer rounded-t-card focus-visible:-outline-offset-2"
          />
        ) : (
          <Link
            href={detailHref}
            aria-label={`Abrir ficha de ${business.name}`}
            className="absolute inset-0 z-10 rounded-t-card focus-visible:-outline-offset-2"
          />
        )}
        <BusinessPhoto
          photoUrl={business.photoUrl}
          businessName={business.name}
          categorySlug={business.category.slug}
          categoryName={business.category.name}
          variant="card"
        >
          <div className="absolute top-3 left-3">
            <BusinessStatusBadge state={business.status.state} />
          </div>
        </BusinessPhoto>
        <div className="flex min-w-0 flex-1 flex-col gap-1 p-4 pb-3 break-words sm:p-3.5 sm:pb-2.5">
          <p className="text-xs font-semibold text-muted tabular-nums sm:text-sm">
            {formatBusinessCategoryMeta(business.category.name, distanceLabel)}
          </p>
          <h3 className="font-display text-lg leading-snug font-bold text-ink">{business.name}</h3>
          <RatingBadge
            ratingAverage={business.ratingAverage}
            ratingCount={business.ratingCount}
            className="mt-0.5"
          />
          {statusLine && (
            <p
              className={cx(
                'text-xs tabular-nums',
                statusLine.emphasized ? 'font-bold text-ink' : 'text-muted',
              )}
            >
              {statusLine.text}
            </p>
          )}
          {showLocality && (
            <p className="text-xs font-medium text-muted">{business.locality.name}</p>
          )}
          {typeof business.offersDelivery === 'boolean' && (
            <span
              className={cx(
                'mt-1 w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold',
                business.offersDelivery
                  ? 'bg-mint text-brand dark:text-mint-light'
                  : 'bg-paper text-muted',
              )}
            >
              {business.offersDelivery ? 'Hace envíos' : 'Solo en local'}
            </span>
          )}
        </div>
      </div>

      {/* Pie integrado de la tarjeta: "Ver ficha →" en todos los anchos y acción rápida de mapa. */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-line/15 px-3.5 py-2.5">
        <Link
          href={detailHref}
          aria-label={`Ver ficha de ${business.name}`}
          className="group/link inline-flex items-center gap-1 py-1 text-sm font-bold text-brand dark:text-brand-light"
        >
          Ver ficha
          <span
            aria-hidden="true"
            className="inline-block motion-safe:transition-transform motion-safe:duration-200 group-hover/link:translate-x-1"
          >
            →
          </span>
        </Link>
        {onSelect && (
          <button
            type="button"
            onClick={onSelect}
            aria-pressed={isSelected}
            aria-label={`Ver ${business.name} en el mapa`}
            className="inline-flex cursor-pointer items-center rounded-full border border-line/25 bg-paper px-3 py-1 text-xs font-semibold text-brand transition-[transform,background-color,border-color] duration-150 hover:border-brand/40 hover:bg-mint motion-safe:active:scale-[0.98] sm:text-sm dark:text-brand-light dark:hover:border-brand-light/40"
          >
            Ver en el mapa
          </button>
        )}
      </div>
      <FavoriteButton
        slug={business.slug}
        businessName={business.name}
        className="absolute top-3 right-3 z-20"
      />
    </article>
  );
}
