'use client';

import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import { DEFAULT_MAP_ZOOM, toMapPinState } from '../domain/map-bounds';
import type { BusinessState } from '../schemas/business-list.schema';

// Leaflet depende del DOM del navegador: se carga solo en el cliente para no romper el SSR (D-45).
const DynamicLeafletMap = dynamic(
  () => import('@/shared/ui/LeafletMap').then((mod) => mod.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        className="flex h-48 items-center justify-center bg-mint text-sm font-bold text-brand"
      >
        Cargando mapa…
      </div>
    ),
  },
);

export type BusinessLocationMapProps = {
  slug: string;
  name: string;
  state: BusinessState;
  lat: number;
  lng: number;
  localityName?: string;
};

// Mini-mapa interactivo para la columna lateral de la ficha pública.
export function BusinessLocationMap({
  slug,
  name,
  state,
  lat,
  lng,
  localityName,
}: BusinessLocationMapProps) {
  const center = useMemo(() => ({ lat, lng }), [lat, lng]);
  const markers = useMemo(
    () => [
      {
        id: slug,
        label: name,
        lat,
        lng,
        state: toMapPinState(state),
      },
    ],
    [slug, name, lat, lng, state],
  );

  return (
    <section
      aria-label={`Ubicación de ${name}`}
      className="overflow-hidden rounded-card border border-line/20 bg-surface shadow-card"
    >
      <div className="relative z-0 isolate h-48 w-full bg-mint">
        <DynamicLeafletMap
          center={center}
          zoom={DEFAULT_MAP_ZOOM + 1}
          markers={markers}
          selectedId={slug}
          ariaLabel={`Mapa con la ubicación de ${name}`}
        />
      </div>
      <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
        <span className="font-bold text-ink">
          {localityName ? `Ubicación en ${localityName}` : 'Ubicación del local'}
        </span>
        <span className="text-muted">Arrastrá o hacé zoom para ver la zona</span>
      </div>
    </section>
  );
}
