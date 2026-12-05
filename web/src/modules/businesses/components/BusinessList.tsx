import { hasCoordinates } from '../domain/map-bounds';
import type { BusinessListItem } from '../schemas/business-list.schema';
import { BusinessCard } from './BusinessCard';

// En el celular, filas separadas por una línea (sin espacio entre ellas); desde sm, una grilla
// de tarjetas de dos, tres y cuatro columnas (docs/diseno.md, sección 9).
export const BUSINESS_GRID_CLASSES =
  'grid grid-cols-1 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4';

export function BusinessList({
  businesses,
  getDistanceLabel,
  showLocality = false,
  selectedSlug = null,
  selectOnCardClick = false,
  onSelectBusiness,
  gridClassName = BUSINESS_GRID_CLASSES,
}: {
  businesses: BusinessListItem[];
  getDistanceLabel?: (business: BusinessListItem) => string | null;
  showLocality?: boolean;
  selectedSlug?: string | null;
  selectOnCardClick?: boolean;
  onSelectBusiness?: (slug: string) => void;
  gridClassName?: string;
}) {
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
