import { groupBusinessesByStatus } from '../domain/discovery-sections';
import { hasCoordinates } from '../domain/map-bounds';
import type { BusinessListItem } from '../schemas/business-list.schema';
import { BusinessCard } from './BusinessCard';

// En el celular, filas separadas por una línea (sin espacio entre ellas); desde sm, una grilla
// de tarjetas de dos, tres y cuatro columnas (docs/diseno.md, sección 9).
export const BUSINESS_GRID_CLASSES =
  'grid grid-cols-1 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4';

type BusinessListProps = {
  businesses: BusinessListItem[];
  getDistanceLabel?: (business: BusinessListItem) => string | null;
  showLocality?: boolean;
  selectedSlug?: string | null;
  selectOnCardClick?: boolean;
  onSelectBusiness?: (slug: string) => void;
  gridClassName?: string;
  groupedByStatus?: boolean;
  now?: Date;
};

type BusinessGridProps = Omit<BusinessListProps, 'groupedByStatus'> & {
  gridClassName: string;
};

function BusinessGrid({
  businesses,
  getDistanceLabel,
  showLocality = false,
  selectedSlug = null,
  selectOnCardClick = false,
  onSelectBusiness,
  gridClassName,
  now,
}: BusinessGridProps) {
  return (
    <ul className={gridClassName}>
      {businesses.map((business, index) => (
        <li
          key={business.slug}
          className="motion-safe:animate-fade-up"
          style={{ animationDelay: `${Math.min(index, 7) * 35}ms` }}
        >
          <BusinessCard
            business={business}
            distanceLabel={getDistanceLabel?.(business)}
            showLocality={showLocality}
            isSelected={selectedSlug === business.slug}
            selectOnCardClick={selectOnCardClick}
            now={now}
            onSelect={
              onSelectBusiness && hasCoordinates(business)
                ? () => onSelectBusiness(business.slug)
                : undefined
            }
          />
        </li>
      ))}
    </ul>
  );
}

export function BusinessList({
  businesses,
  getDistanceLabel,
  showLocality = false,
  selectedSlug = null,
  selectOnCardClick = false,
  onSelectBusiness,
  gridClassName = BUSINESS_GRID_CLASSES,
  groupedByStatus = false,
  now,
}: BusinessListProps) {
  if (groupedByStatus) {
    const { open, closed } = groupBusinessesByStatus(businesses);

    if (open.length > 0 && closed.length > 0) {
      return (
        <div className="flex flex-col gap-8">
          <section aria-labelledby="discovery-open-heading" className="flex flex-col gap-3.5">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-brand" />
              <h3
                id="discovery-open-heading"
                className="font-display text-base font-bold text-ink sm:text-lg"
              >
                Abiertos ahora
              </h3>
              <span className="text-xs font-semibold text-muted tabular-nums">({open.length})</span>
            </div>
            <BusinessGrid
              businesses={open}
              getDistanceLabel={getDistanceLabel}
              showLocality={showLocality}
              selectedSlug={selectedSlug}
              selectOnCardClick={selectOnCardClick}
              onSelectBusiness={onSelectBusiness}
              gridClassName={gridClassName}
              now={now}
            />
          </section>

          <section aria-labelledby="discovery-closed-heading" className="flex flex-col gap-3.5">
            <div className="flex items-center gap-2">
              <h3
                id="discovery-closed-heading"
                className="font-display text-base font-bold text-muted-strong sm:text-lg"
              >
                Cerrados en este momento
              </h3>
              <span className="text-xs font-semibold text-muted tabular-nums">
                ({closed.length})
              </span>
            </div>
            <BusinessGrid
              businesses={closed}
              getDistanceLabel={getDistanceLabel}
              showLocality={showLocality}
              selectedSlug={selectedSlug}
              selectOnCardClick={selectOnCardClick}
              onSelectBusiness={onSelectBusiness}
              gridClassName={gridClassName}
              now={now}
            />
          </section>
        </div>
      );
    }
  }

  return (
    <BusinessGrid
      businesses={businesses}
      getDistanceLabel={getDistanceLabel}
      showLocality={showLocality}
      selectedSlug={selectedSlug}
      selectOnCardClick={selectOnCardClick}
      onSelectBusiness={onSelectBusiness}
      gridClassName={gridClassName}
      now={now}
    />
  );
}
