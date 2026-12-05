'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { cx } from '@/shared/ui/class-names';
import { BusinessList } from '../components/BusinessList';
import { BusinessListHeader } from '../components/BusinessListHeader';
import {
  type BusinessListUiState,
  useOptionalBusinessListUi,
} from '../components/BusinessListUiProvider';
import { ListPagination } from '../components/ListPagination';
import { LocationBanner } from '../components/LocationBanner';
import { MapViewToggle, type ListViewMode } from '../components/MapViewToggle';
import { NearbyCoverageBanner } from '../components/NearbyCoverageBanner';
import { PublicBusinessMap } from '../components/PublicBusinessMap';
import { formatDistance, isOutsideNearbyCoverage } from '../domain/distance';
import { useLocatedBusinessList } from '../hooks/use-located-business-list';
import { useVisitorLocation } from '../hooks/use-visitor-location';
import type { BusinessListItem, BusinessListResponse } from '../schemas/business-list.schema';
import type { Locality } from '../schemas/locality-list.schema';

export type BusinessListClientProps = {
  initialResult: BusinessListResponse;
  page: number;
  locality?: string;
  activeLocality?: Locality;
  localities?: Locality[];
  category?: string;
  search?: string;
  openNow?: boolean;
};

const WIDE_LIST_GRID_CLASSES = 'grid grid-cols-1 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3';
const SPLIT_LIST_GRID_CLASSES = 'grid grid-cols-1 sm:grid-cols-2 sm:gap-4';

// Capa cliente del listado (D-31, D-61, US-07): coordina ubicación del visitante, listado y mapa.
// Usa BusinessListUiProvider cuando está montado en la página (evitando perder Lista/Mapa y
// ubicación al cambiar filtros) y cae a estado local si se renderiza aislado en pruebas.
export function BusinessListClient(props: BusinessListClientProps) {
  const sharedUi = useOptionalBusinessListUi();
  if (sharedUi) {
    return <BusinessListClientView {...props} ui={sharedUi} />;
  }
  return <BusinessListClientWithLocalUi {...props} />;
}

function BusinessListClientWithLocalUi(props: BusinessListClientProps) {
  const [viewMode, setViewMode] = useState<ListViewMode>('list');
  const [isNearbyEnabled, setIsNearbyEnabled] = useState(!props.locality);
  const location = useVisitorLocation();
  const hasSyncedLocalityRef = useRef(false);
  const lastLocalityRef = useRef<string | undefined>(props.locality);

  const syncLocality = useCallback((locality: string | undefined) => {
    if (!hasSyncedLocalityRef.current) {
      hasSyncedLocalityRef.current = true;
      lastLocalityRef.current = locality;
      if (locality) {
        setIsNearbyEnabled(false);
      }
      return;
    }

    if (locality !== lastLocalityRef.current) {
      lastLocalityRef.current = locality;
      if (locality) {
        setIsNearbyEnabled(false);
      }
    }
  }, []);

  return (
    <BusinessListClientView
      {...props}
      ui={{ viewMode, setViewMode, isNearbyEnabled, setIsNearbyEnabled, syncLocality, location }}
    />
  );
}

function BusinessListClientView({
  initialResult,
  page,
  locality,
  activeLocality,
  localities,
  category,
  search,
  openNow,
  ui,
}: BusinessListClientProps & { ui: BusinessListUiState }) {
  const { viewMode, setViewMode, isNearbyEnabled, setIsNearbyEnabled, syncLocality, location } = ui;
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  useEffect(() => {
    syncLocality(locality);
  }, [syncLocality, locality]);

  const { status, coords, isRetrying, wasRetriedAfterDenial, requestLocation } = location;
  const activeCoords = isNearbyEnabled ? coords : null;
  const { result, isUpdating, hasLocatedResult } = useLocatedBusinessList({
    initialResult,
    page,
    locality,
    category,
    search,
    openNow,
    coords: activeCoords,
  });
  const isNearbyActive = isNearbyEnabled && hasLocatedResult;
  const quickLocalities = localities?.filter((item) => item.slug !== locality).slice(0, 4);
  const mapCenter = activeLocality
    ? { lat: activeLocality.lat, lng: activeLocality.lng }
    : undefined;

  // Limpia la selección si el negocio desaparece tras cambiar filtros o paginación.
  const activeSelectedSlug =
    selectedSlug && result.data.some((business) => business.slug === selectedSlug)
      ? selectedSlug
      : null;

  const getDistanceLabel = (business: BusinessListItem) =>
    business.distanceFormatted ?? formatDistance(business.distanceMeters);

  const handleSelectFromList = (slug: string) => {
    setSelectedSlug(slug);
    setViewMode('map');
  };

  const handleToggleNearby = () => {
    if (isNearbyEnabled && coords !== null) {
      setIsNearbyEnabled(false);
      return;
    }

    if (!isNearbyEnabled) {
      setIsNearbyEnabled(true);
      if (coords === null) {
        requestLocation();
      }
      return;
    }

    requestLocation();
  };

  const handleRequestLocationFromBanner = () => {
    setIsNearbyEnabled(true);
    requestLocation();
  };

  return (
    <div className="flex flex-col gap-5">
      <LocationBanner
        status={status}
        isRetrying={isRetrying}
        wasRetriedAfterDenial={wasRetriedAfterDenial}
        onRequestLocation={handleRequestLocationFromBanner}
      />
      {isNearbyActive && isOutsideNearbyCoverage(result.data) && (
        <NearbyCoverageBanner
          localityName={activeLocality?.name}
          quickLocalities={quickLocalities}
          onExploreLocality={() => setIsNearbyEnabled(false)}
        />
      )}
      {/* Títulos en orden: h1 de la ruta, h2 con la cantidad y h3 por negocio. */}
      <section aria-busy={isUpdating} className="flex flex-col gap-4 sm:gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <BusinessListHeader total={result.total} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleNearby}
              aria-pressed={isNearbyActive}
              disabled={isRetrying || status === 'unavailable'}
              className={cx(
                'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-[transform,background-color,border-color,color] duration-150 motion-safe:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50',
                isNearbyActive
                  ? 'border-brand bg-mint text-brand'
                  : 'border-line/35 bg-surface text-ink hover:border-brand/40 hover:bg-mint hover:text-brand',
              )}
            >
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4 shrink-0"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3m0 14v3M2 12h3m14 0h3" />
              </svg>
              {isRetrying ? 'Ubicando…' : 'Cerca mío'}
            </button>
            <MapViewToggle view={viewMode} onChange={setViewMode} />
          </div>
        </div>
        {isUpdating && (
          <p role="status" className="sr-only">
            Actualizando negocios cercanos…
          </p>
        )}
        <div
          className={cx(
            'grid grid-cols-1 gap-6',
            viewMode === 'map' && 'lg:grid-cols-[minmax(0,1fr)_minmax(22rem,28rem)] lg:items-start',
          )}
        >
          <div className={cx(viewMode === 'map' && 'hidden lg:block')}>
            <BusinessList
              businesses={result.data}
              showLocality={!locality}
              selectedSlug={activeSelectedSlug}
              selectOnCardClick={viewMode === 'map'}
              onSelectBusiness={handleSelectFromList}
              gridClassName={viewMode === 'map' ? SPLIT_LIST_GRID_CLASSES : WIDE_LIST_GRID_CLASSES}
              getDistanceLabel={getDistanceLabel}
            />
          </div>
          <div className={cx(viewMode === 'list' ? 'hidden' : 'lg:sticky lg:top-20')}>
            <PublicBusinessMap
              businesses={result.data}
              selectedSlug={activeSelectedSlug}
              onSelectSlug={setSelectedSlug}
              visitorCoords={activeCoords}
              getDistanceLabel={getDistanceLabel}
              center={mapCenter}
              localityName={activeLocality?.name}
            />
          </div>
        </div>
      </section>
      <ListPagination
        page={result.page}
        limit={result.limit}
        total={result.total}
        locality={locality}
        category={category}
        search={search}
        openNow={openNow}
      />
    </div>
  );
}
