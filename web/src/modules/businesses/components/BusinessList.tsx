import { hasCoordinates } from '../domain/map-bounds';
import type { BusinessListItem } from '../schemas/business-list.schema';
import { BusinessCard } from './BusinessCard';

// En el celular, filas separadas por una línea (sin espacio entre ellas); desde sm, una grilla
// de tarjetas de dos, tres y cuatro columnas (docs/diseno.md, sección 9).
export const BUSINESS_GRID_CLASSES =
  'grid grid-cols-1 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4';

export function BusinessList({
  businesses,
  getDistanceLabel,
  selectedSlug = null,
  onSelectBusiness,
  gridClassName = BUSINESS_GRID_CLASSES,
}: {
  businesses: BusinessListItem[];
  getDistanceLabel?: (business: BusinessListItem) => string | null;
  selectedSlug?: string | null;
  onSelectBusiness?: (slug: string) => void;
  gridClassName?: string;
}) {
  return (
    <ul className={gridClassName}>
      {businesses.map((business) => (
        <li key={business.slug}>
          <BusinessCard
            business={business}
            distanceLabel={getDistanceLabel?.(business)}
            isSelected={selectedSlug === business.slug}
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
