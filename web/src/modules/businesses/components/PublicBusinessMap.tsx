'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useMemo } from 'react';
import { Card } from '@/shared/ui/Card';
import { businessDetailPath } from '../domain/business-display';
import { formatBusinessCategoryMeta } from '../domain/distance';
import {
  DEFAULT_MAP_ZOOM,
  MANTILLA_CENTER,
  shouldIncludeVisitorInBounds,
  toBusinessMapMarkers,
  type MapPoint,
} from '../domain/map-bounds';
import type { BusinessListItem } from '../schemas/business-list.schema';
import { BusinessStatusBadge } from './BusinessStatusBadge';

// Leaflet depende del DOM del navegador: se carga solo en el cliente para no romper el SSR (D-45).
const DynamicLeafletMap = dynamic(
  () => import('@/shared/ui/LeafletMap').then((mod) => mod.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        className="flex h-full min-h-80 items-center justify-center rounded-card bg-mint text-sm font-bold text-brand dark:text-mint-light"
      >
        Cargando mapa…
      </div>
    ),
  },
);

function SelectedBusinessPreview({
  business,
  distanceLabel,
  onClose,
}: {
  business: BusinessListItem;
  distanceLabel?: string | null;
  onClose: () => void;
}) {
  return (
    <Card
      tone="surface"
      as="article"
      className="border border-line/25 p-4 shadow-card motion-safe:animate-fade-up md:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div>
            <BusinessStatusBadge state={business.status.state} />
          </div>
          <h3 className="text-base leading-tight font-bold text-ink">{business.name}</h3>
          <p className="text-sm text-muted">
            {formatBusinessCategoryMeta(business.category.name, distanceLabel)}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar vista previa"
          className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line text-sm font-bold text-ink"
        >
          ×
        </button>
      </div>
      <div className="mt-4">
        <Link
          href={businessDetailPath(business.slug)}
          className="group inline-flex min-h-11 items-center justify-center gap-1 rounded-full bg-accent px-5 text-sm font-bold text-accent-ink transition-[transform,opacity] duration-150 hover:opacity-90 motion-safe:active:scale-[0.98]"
        >
          Ver ficha{' '}
          <span className="inline-block motion-safe:transition-transform motion-safe:duration-200 group-hover:translate-x-1">
            →
          </span>
        </Link>
      </div>
    </Card>
  );
}

export interface PublicBusinessMapProps {
  businesses: BusinessListItem[];
  selectedSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
  visitorCoords?: { lat: number; lng: number } | null;
  getDistanceLabel?: (business: BusinessListItem) => string | null;
  center?: MapPoint;
  localityName?: string;
}

// Mapa público del listado (US-07): muestra pines según estado, leyenda accesible y vista previa.
export function PublicBusinessMap({
  businesses,
  selectedSlug,
  onSelectSlug,
  visitorCoords = null,
  getDistanceLabel,
  center = MANTILLA_CENTER,
  localityName,
}: PublicBusinessMapProps) {
  const markers = useMemo(() => toBusinessMapMarkers(businesses), [businesses]);
  const includeVisitor = useMemo(
    () => shouldIncludeVisitorInBounds(visitorCoords, markers),
    [visitorCoords, markers],
  );
  const selectedBusiness = selectedSlug
    ? (businesses.find((business) => business.slug === selectedSlug) ?? null)
    : null;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative z-0 isolate h-[60dvh] min-h-80 overflow-hidden rounded-card border border-line/25 bg-mint shadow-card lg:h-[calc(100dvh-11rem)] lg:min-h-[28rem]">
        <DynamicLeafletMap
          center={center}
          zoom={DEFAULT_MAP_ZOOM}
          markers={markers}
          selectedId={selectedBusiness?.slug ?? null}
          visitorLocation={visitorCoords}
          includeVisitorInBounds={includeVisitor}
          onMarkerSelect={(slug) => onSelectSlug(slug)}
          ariaLabel={localityName ? `Mapa de negocios en ${localityName}` : 'Mapa de negocios'}
        />
      </div>

      <div
        aria-label="Referencias del mapa"
        className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-ink"
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-3 w-3 rounded-full border-2 border-brand bg-accent"
          />
          Abierto
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-3 w-3 rounded-full border-2 border-ink bg-paper"
          />
          Cerrado
        </span>
      </div>

      {markers.length === 0 && (
        <p role="status" className="rounded-field bg-sand px-4 py-3 text-sm text-ink">
          Ninguno de estos negocios tiene ubicación cargada en el mapa.
        </p>
      )}

      {selectedBusiness && (
        <SelectedBusinessPreview
          business={selectedBusiness}
          distanceLabel={getDistanceLabel?.(selectedBusiness)}
          onClose={() => onSelectSlug(null)}
        />
      )}
    </div>
  );
}
