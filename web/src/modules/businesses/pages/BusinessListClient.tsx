'use client';

import { useState } from 'react';
import { cx } from '@/shared/ui/class-names';
import { BusinessList } from '../components/BusinessList';
import { BusinessListHeader } from '../components/BusinessListHeader';
import { ListPagination } from '../components/ListPagination';
import { LocationBanner } from '../components/LocationBanner';
import { MapViewToggle, type MobileListView } from '../components/MapViewToggle';
import { PublicBusinessMap } from '../components/PublicBusinessMap';
import { formatDistance } from '../domain/distance';
import { useLocatedBusinessList } from '../hooks/use-located-business-list';
import { useVisitorLocation } from '../hooks/use-visitor-location';
import type { BusinessListItem, BusinessListResponse } from '../schemas/business-list.schema';

export type BusinessListClientProps = {
  initialResult: BusinessListResponse;
  page: number;
  category?: string;
  search?: string;
  openNow?: boolean;
};

const SPLIT_LIST_GRID_CLASSES = 'grid grid-cols-1 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10';

// Capa cliente del listado (D-31, D-61, US-07): coordina ubicación del visitante, listado y mapa.
export function BusinessListClient({
  initialResult,
  page,
  category,
  search,
  openNow,
}: BusinessListClientProps) {
  const [mobileView, setMobileView] = useState<MobileListView>('list');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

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

  // Limpia la selección si el negocio desaparece tras cambiar filtros o paginación.
  const activeSelectedSlug =
    selectedSlug && result.data.some((business) => business.slug === selectedSlug)
      ? selectedSlug
      : null;

  const getDistanceLabel = (business: BusinessListItem) =>
    business.distanceFormatted ?? formatDistance(business.distanceMeters);

  const handleSelectFromList = (slug: string) => {
    setSelectedSlug(slug);
    setMobileView('map');
  };

  return (
    <div className="flex flex-col gap-6">
      <LocationBanner
        status={status}
        isRetrying={isRetrying}
        wasRetriedAfterDenial={wasRetriedAfterDenial}
        onRequestLocation={requestLocation}
      />
      {/* Títulos en orden: h1 de la ruta, h2 con la cantidad y h3 por negocio. */}
      <section aria-busy={isUpdating} className="flex flex-col gap-5 sm:gap-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <BusinessListHeader total={result.total} hasLocation={hasLocatedResult} />
          </div>
          <MapViewToggle view={mobileView} onChange={setMobileView} />
        </div>
        {isUpdating && (
          <p role="status" className="sr-only">
            Actualizando negocios cercanos…
          </p>
        )}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,28rem)] lg:items-start">
          <div className={cx(mobileView === 'map' && 'hidden lg:block')}>
            <BusinessList
              businesses={result.data}
              selectedSlug={activeSelectedSlug}
              onSelectBusiness={handleSelectFromList}
              gridClassName={SPLIT_LIST_GRID_CLASSES}
              getDistanceLabel={getDistanceLabel}
            />
          </div>
          <div className={cx(mobileView === 'list' && 'hidden lg:block', 'lg:sticky lg:top-6')}>
            <PublicBusinessMap
              businesses={result.data}
              selectedSlug={activeSelectedSlug}
              onSelectSlug={setSelectedSlug}
              visitorCoords={coords}
              getDistanceLabel={getDistanceLabel}
            />
          </div>
        </div>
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
