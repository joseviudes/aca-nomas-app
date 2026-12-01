'use client';

import { BusinessList } from '../components/BusinessList';
import { BusinessListHeader } from '../components/BusinessListHeader';
import { ListPagination } from '../components/ListPagination';
import { LocationBanner } from '../components/LocationBanner';
import { formatDistance } from '../domain/distance';
import { useLocatedBusinessList } from '../hooks/use-located-business-list';
import { useVisitorLocation } from '../hooks/use-visitor-location';
import type { BusinessListResponse } from '../schemas/business-list.schema';

export type BusinessListClientProps = {
  initialResult: BusinessListResponse;
  page: number;
  category?: string;
  search?: string;
  openNow?: boolean;
};

// Capa cliente del listado (D-31, D-61): pide la ubicación del visitante en el navegador y
// coordina el aviso de ubicación y la re-consulta del listado sin guardar coordenadas en la URL.
export function BusinessListClient({
  initialResult,
  page,
  category,
  search,
  openNow,
}: BusinessListClientProps) {
  const { status, coords, isRetrying, wasRetriedAfterDenial, requestLocation } =
    useVisitorLocation();
  const { result, isUpdating, hasLocatedResult } = useLocatedBusinessList({
    initialResult,
    page,
    category,
    search,
    openNow,
    coords,
  });

  return (
    <div className="flex flex-col gap-6">
      <LocationBanner
        status={status}
        isRetrying={isRetrying}
        wasRetriedAfterDenial={wasRetriedAfterDenial}
        onRequestLocation={requestLocation}
      />
      {/* Títulos en orden: h1 de la ruta, h2 con la cantidad y h3 por negocio. */}
      <section aria-busy={isUpdating} className="flex flex-col sm:gap-7">
        <BusinessListHeader total={result.total} hasLocation={hasLocatedResult} />
        {isUpdating && (
          <p role="status" className="sr-only">
            Actualizando negocios cercanos…
          </p>
        )}
        <BusinessList
          businesses={result.data}
          getDistanceLabel={(business) =>
            business.distanceFormatted ?? formatDistance(business.distanceMeters)
          }
        />
      </section>
      <ListPagination
        page={result.page}
        limit={result.limit}
        total={result.total}
        category={category}
        search={search}
        openNow={openNow}
      />
    </div>
  );
}
