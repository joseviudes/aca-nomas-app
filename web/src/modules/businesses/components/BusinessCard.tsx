import Link from 'next/link';
import { cx } from '@/shared/ui/class-names';
import { businessDetailPath } from '../domain/business-display';
import { formatBusinessCategoryMeta } from '../domain/distance';
import type { BusinessListItem } from '../schemas/business-list.schema';
import { BusinessPhoto } from './BusinessPhoto';
import { BusinessStatusBadge } from './BusinessStatusBadge';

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
}: {
  business: BusinessListItem;
  distanceLabel?: string | null;
  showLocality?: boolean;
  isSelected?: boolean;
  selectOnCardClick?: boolean;
  onSelect?: () => void;
}) {
  const canSelectFromBody = Boolean(selectOnCardClick && onSelect);
  const detailHref = businessDetailPath(business.slug);

  return (
    <article
      className={cx(
        'flex h-full flex-col sm:overflow-hidden sm:rounded-card sm:border motion-safe:sm:transition-[transform,box-shadow,border-color] motion-safe:sm:duration-200',
        isSelected
          ? 'rounded-card border-2 border-brand bg-mint p-2.5 sm:border-2 sm:border-brand sm:bg-mint sm:p-0'
          : 'sm:border-line/20 sm:bg-surface sm:shadow-card sm:hover:-translate-y-0.5 sm:hover:border-brand/35 sm:hover:shadow-card-hover',
      )}
    >
      <div
        className={cx(
          'group relative flex flex-1 cursor-pointer items-center gap-3 border-b border-mint py-3 sm:flex-col sm:items-stretch sm:gap-0 sm:border-b-0 sm:py-0',
          isSelected && 'border-b-0 py-0',
        )}
      >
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
        <BusinessPhoto photoUrl={business.photoUrl} businessName={business.name} variant="card">
          <div className="absolute top-2.5 left-2.5 hidden sm:block">
            <BusinessStatusBadge state={business.status.state} />
          </div>
        </BusinessPhoto>
        <div className="flex min-w-0 flex-1 flex-col gap-1 break-words sm:p-3.5 sm:pb-2.5">
          <p className="text-sm font-medium text-muted tabular-nums">
            {formatBusinessCategoryMeta(business.category.name, distanceLabel)}
          </p>
          <h3 className="text-base leading-snug font-bold text-ink sm:text-lg">{business.name}</h3>
          {showLocality && (
            <p className="text-xs font-medium text-muted">{business.locality.name}</p>
          )}
          <div className="mt-0.5 sm:hidden">
            <BusinessStatusBadge state={business.status.state} />
          </div>
        </div>
      </div>

      {/* Pie integrado de la tarjeta: "Ver ficha →" en todos los anchos y acción rápida de mapa. */}
      <div className="mt-auto flex items-center justify-between gap-2 pt-2 sm:border-t sm:border-line/15 sm:px-3.5 sm:py-2.5">
        <Link
          href={detailHref}
          aria-label={`Ver ficha de ${business.name}`}
          className="group/link inline-flex items-center gap-1 py-1 text-sm font-bold text-brand"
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
            className="inline-flex cursor-pointer items-center rounded-full border border-line/25 bg-paper px-3 py-1 text-xs font-semibold text-brand transition-[transform,background-color,border-color] duration-150 hover:border-brand/40 hover:bg-mint motion-safe:active:scale-[0.98] sm:text-sm"
          >
            Ver en el mapa
          </button>
        )}
      </div>
    </article>
  );
}
