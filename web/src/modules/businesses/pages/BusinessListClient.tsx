'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { cx } from '@/shared/ui/class-names';
import {
  BusinessFiltersModal,
  type BusinessFiltersDraft,
} from '../components/BusinessFiltersModal';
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
import { isDiscoveryMode } from '../domain/discovery-sections';
import { formatDistance, isOutsideNearbyCoverage } from '../domain/distance';
import { listHref } from '../domain/list-href';
import { useLocatedBusinessList } from '../hooks/use-located-business-list';
import { useVisitorLocation } from '../hooks/use-visitor-location';
import type { BusinessListItem, BusinessListResponse } from '../schemas/business-list.schema';
import type { Category } from '../schemas/category-list.schema';
import type { Locality } from '../schemas/locality-list.schema';

export type BusinessListClientProps = {
  initialResult: BusinessListResponse;
  page: number;
  locality?: string;
  activeLocality?: Locality;
  localities?: Locality[];
  categories?: Category[];
  category?: string;
  search?: string;
  openNow?: boolean;
  nowIso?: string;
};

const WIDE_LIST_GRID_CLASSES = 'grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3';
const SPLIT_LIST_GRID_CLASSES = 'grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4';

// Capa cliente del listado (D-31, D-61, US-07): coordina ubicación del visitante, filtros, listado
// y mapa. Usa BusinessListUiProvider cuando está montado en la página (evitando perder Lista/Mapa y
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

  const enableNearbyForLocality = useCallback((locality: string | undefined) => {
    hasSyncedLocalityRef.current = true;
    lastLocalityRef.current = locality;
    setIsNearbyEnabled(true);
  }, []);

  return (
    <BusinessListClientView
      {...props}
      ui={{
        viewMode,
        setViewMode,
        isNearbyEnabled,
        setIsNearbyEnabled,
        syncLocality,
        enableNearbyForLocality,
        location,
      }}
    />
  );
}

function BusinessListClientView({
  initialResult,
  page,
  locality,
  activeLocality,
  localities,
  categories,
  category,
  search,
  openNow,
  nowIso,
  ui,
}: BusinessListClientProps & { ui: BusinessListUiState }) {
  const router = useRouter();
  const [isFiltering, startFilterTransition] = useTransition();
  const { viewMode, setViewMode, isNearbyEnabled, setIsNearbyEnabled, syncLocality, location } = ui;
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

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

  const activeCategoryName = category
    ? (categories?.find((item) => item.slug === category)?.name ?? category)
    : undefined;
  const activeFiltersCount = (category ? 1 : 0) + (openNow ? 1 : 0) + (isNearbyActive ? 1 : 0);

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

  const handleApplyFilters = ({
    category: nextCategory,
    openNow: nextOpenNow,
    nearby: nextNearby,
  }: BusinessFiltersDraft) => {
    if (nextNearby !== isNearbyActive) {
      if (nextNearby) {
        setIsNearbyEnabled(true);
        if (coords === null) {
          requestLocation();
        }
      } else {
        setIsNearbyEnabled(false);
      }
    }

    if (nextCategory !== category || nextOpenNow !== Boolean(openNow)) {
      startFilterTransition(() => {
        router.push(listHref({ locality, category: nextCategory, search, openNow: nextOpenNow }), {
          scroll: false,
        });
      });
    }
  };

  const handleRequestLocationFromBanner = () => {
    setIsNearbyEnabled(true);
    requestLocation();
  };

  const handleClearAllFilters = () => {
    setIsNearbyEnabled(false);
    if (category || openNow) {
      startFilterTransition(() => {
        router.push(listHref({ locality, search }), { scroll: false });
      });
    }
  };

  const isListBusy = isUpdating || isFiltering;
  const shouldGroupByStatus =
    viewMode === 'list' && isDiscoveryMode({ search, category, openNow, page });
  const now = useMemo(() => {
    if (!nowIso) return undefined;
    const parsed = new Date(nowIso);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  }, [nowIso]);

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
      <section aria-busy={isListBusy} className="flex flex-col gap-4 sm:gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 sm:flex-1">
            <BusinessListHeader
              total={result.total}
              localityName={activeLocality?.name}
              activeCategoryName={activeCategoryName}
              openNow={openNow}
              isNearbyActive={isNearbyActive}
              onClearFilters={handleClearAllFilters}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => setIsFiltersOpen(true)}
              aria-expanded={isFiltersOpen}
              aria-haspopup="dialog"
              className={cx(
                'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-[transform,background-color,border-color,color] duration-150 motion-safe:active:scale-[0.98]',
                activeFiltersCount > 0
                  ? 'border-brand bg-mint text-brand dark:border-brand-light/40 dark:text-mint-light'
                  : 'border-line/35 bg-surface text-ink hover:border-brand/40 hover:bg-mint hover:text-brand dark:hover:border-brand-light/40 dark:hover:text-mint-light',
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
                <path d="M4 6h16M7 12h10M10 18h4" />
              </svg>
              <span>Filtros</span>
              {activeFiltersCount > 0 && (
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-brand text-xs font-extrabold text-accent tabular-nums">
                  {activeFiltersCount}
                </span>
              )}
            </button>
            <MapViewToggle view={viewMode} onChange={setViewMode} />
          </div>
        </div>
        {isListBusy && (
          <div
            role="status"
            className="inline-flex items-center gap-2 self-start rounded-full border border-brand/25 bg-mint/70 px-3.5 py-1.5 text-xs font-semibold text-brand dark:border-brand-light/30 dark:text-mint-light"
          >
            <span
              aria-hidden="true"
              className="size-3.5 rounded-full border-2 border-brand/30 border-t-brand motion-safe:animate-spin"
            />
            <span>Actualizando comercios…</span>
          </div>
        )}
        <div
          className={cx(
            'grid grid-cols-1 gap-6 transition-opacity duration-200',
            isListBusy && 'opacity-60',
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
              groupedByStatus={shouldGroupByStatus}
              now={now}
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
      <BusinessFiltersModal
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        categories={categories ?? []}
        category={category}
        openNow={Boolean(openNow)}
        isNearbyActive={isNearbyActive}
        isNearbyDisabled={isRetrying || status === 'unavailable'}
        isRetryingLocation={isRetrying}
        onApply={handleApplyFilters}
      />
    </div>
  );
}
