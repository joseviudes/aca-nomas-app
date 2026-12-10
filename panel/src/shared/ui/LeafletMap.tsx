'use client';

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import { cx } from './class-names';

export interface LeafletMapMarker {
  id: string;
  label: string;
  lat: number;
  lng: number;
  state: 'open' | 'closed';
}

export interface LeafletMapProps {
  center: { lat: number; lng: number };
  zoom?: number;
  markers: LeafletMapMarker[];
  selectedId?: string | null;
  visitorLocation?: { lat: number; lng: number } | null;
  includeVisitorInBounds?: boolean;
  fitMarkers?: boolean;
  onMarkerSelect?: (id: string) => void;
  onMapClick?: (coords: { lat: number; lng: number }) => void;
  ariaLabel?: string;
  className?: string;
}

const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

// Pines dibujados con tokens de theme.css y sin sombras (D-38).
function createPinIcon(state: 'open' | 'closed', isSelected: boolean): L.DivIcon {
  const size = isSelected ? 26 : 20;
  const fill = state === 'open' ? 'var(--color-accent)' : 'var(--color-paper)';
  const border = state === 'open' ? 'var(--color-brand)' : 'var(--color-ink)';
  const ring = isSelected ? 'outline:3px solid var(--color-brand);outline-offset:2px;' : '';

  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${fill};border:2px solid ${border};${ring}"><span style="width:6px;height:6px;border-radius:9999px;background:${border};"></span></span>`,
  });
}

// Mapa genérico con Leaflet (D-13). Sin imports de Next ni de módulos de negocio para poder
// espejarlo en panel/ (US-18).
export function LeafletMap({
  center,
  zoom = 15,
  markers,
  selectedId = null,
  visitorLocation = null,
  includeVisitorInBounds = false,
  fitMarkers = true,
  onMarkerSelect,
  onMapClick,
  ariaLabel = 'Mapa interactivo',
  className,
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const onMarkerSelectRef = useRef(onMarkerSelect);
  const onMapClickRef = useRef(onMapClick);
  const lastBoundsKeyRef = useRef<string | null>(null);
  const initialCenterRef = useRef(center);
  const initialZoomRef = useRef(zoom);

  useEffect(() => {
    onMarkerSelectRef.current = onMarkerSelect;
    onMapClickRef.current = onMapClick;
  }, [onMarkerSelect, onMapClick]);

  // Inicializa Leaflet una sola vez y limpia con map.remove() para StrictMode de React 19.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = L.map(container, {
      center: [initialCenterRef.current.lat, initialCenterRef.current.lng],
      zoom: initialZoomRef.current,
      scrollWheelZoom: false,
    });

    L.tileLayer(OSM_TILE_URL, { attribution: OSM_ATTRIBUTION, maxZoom: 19 }).addTo(map);
    const layer = L.layerGroup().addTo(map);

    map.on('click', (event: L.LeafletMouseEvent) => {
      onMapClickRef.current?.({ lat: event.latlng.lat, lng: event.latlng.lng });
    });

    mapRef.current = map;
    layerRef.current = layer;

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            map.invalidateSize();
          })
        : null;
    resizeObserver?.observe(container);

    return () => {
      resizeObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      lastBoundsKeyRef.current = null;
    };
  }, []);

  // Sincroniza pines, marcador del visitante y encuadre del mapa.
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    for (const marker of markers) {
      const pin = L.marker([marker.lat, marker.lng], {
        icon: createPinIcon(marker.state, marker.id === selectedId),
        title: marker.label,
        alt: marker.label,
        keyboard: true,
        zIndexOffset: marker.id === selectedId ? 500 : 0,
      });

      pin.on('click', () => {
        onMarkerSelectRef.current?.(marker.id);
      });

      pin.addTo(layer);
    }

    if (visitorLocation) {
      L.circleMarker([visitorLocation.lat, visitorLocation.lng], {
        radius: 7,
        color: 'var(--color-surface)',
        weight: 2,
        fillColor: 'var(--color-brand)',
        fillOpacity: 1,
        interactive: false,
      }).addTo(layer);
    }

    const boundsPoints: Array<[number, number]> = markers.map((m) => [m.lat, m.lng]);
    if (visitorLocation && includeVisitorInBounds) {
      boundsPoints.push([visitorLocation.lat, visitorLocation.lng]);
    }

    const boundsKey = fitMarkers
      ? JSON.stringify([center.lat, center.lng, zoom, boundsPoints])
      : JSON.stringify([center.lat, center.lng, zoom]);
    if (lastBoundsKeyRef.current !== boundsKey) {
      lastBoundsKeyRef.current = boundsKey;
      if (!fitMarkers || boundsPoints.length === 0) {
        map.setView([center.lat, center.lng], zoom);
      } else if (boundsPoints.length === 1) {
        map.setView(boundsPoints[0], zoom);
      } else {
        map.fitBounds(L.latLngBounds(boundsPoints), { padding: [36, 36], maxZoom: 16 });
      }
    }
  }, [
    center.lat,
    center.lng,
    zoom,
    markers,
    selectedId,
    visitorLocation,
    includeVisitorInBounds,
    fitMarkers,
  ]);

  // Centra suavemente en el negocio seleccionado sin reajustar el zoom del usuario.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId || !fitMarkers) return;
    const selected = markers.find((marker) => marker.id === selectedId);
    if (selected) {
      map.panTo([selected.lat, selected.lng], { animate: true });
    }
  }, [selectedId, markers, fitMarkers]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabel}
      className={cx('h-full w-full bg-mint', className)}
    />
  );
}
