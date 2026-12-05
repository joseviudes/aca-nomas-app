import type { BusinessListItem, BusinessState } from '../schemas/business-list.schema';
import { statusLabel } from './business-status';

export interface MapPoint {
  lat: number;
  lng: number;
}

export type MapPinState = 'open' | 'closed';

export interface BusinessMapMarker {
  id: string;
  label: string;
  lat: number;
  lng: number;
  state: MapPinState;
}

// Centro por defecto de Mantilla, Corrientes (D-20, mismo punto que el seed del backend).
export const MANTILLA_CENTER: MapPoint = { lat: -28.7514, lng: -58.6531 };
export const DEFAULT_MAP_ZOOM = 15;
export const MAX_VISITOR_BOUNDS_DISTANCE_KM = 20;

const EARTH_RADIUS_KM = 6371;

// Valida que ambas coordenadas sean números finitos en rango geográfico; 0 es una coordenada válida.
export function hasCoordinates<
  T extends { lat: number | null | undefined; lng: number | null | undefined },
>(item: T): item is T & MapPoint {
  return (
    typeof item.lat === 'number' &&
    Number.isFinite(item.lat) &&
    item.lat >= -90 &&
    item.lat <= 90 &&
    typeof item.lng === 'number' &&
    Number.isFinite(item.lng) &&
    item.lng >= -180 &&
    item.lng <= 180
  );
}

// Extrae las coordenadas del enlace de Google Maps (`destination=lat,lng`) que arma la API (D-67).
// Valida el rango geográfico con hasCoordinates, donde 0 es una coordenada válida.
export function parseDirectionsCoords(directionsUrl: string | null): MapPoint | null {
  if (!directionsUrl) return null;

  try {
    const url = new URL(directionsUrl);
    if (url.protocol !== 'https:') return null;
    const destination = url.searchParams.get('destination');
    if (!destination) return null;

    const parts = destination.split(',');
    if (parts.length !== 2) return null;

    const rawLat = parts[0].trim();
    const rawLng = parts[1].trim();
    if (!rawLat || !rawLng) return null;

    const point = { lat: Number(rawLat), lng: Number(rawLng) };
    return hasCoordinates(point) ? point : null;
  } catch {
    return null;
  }
}

// El mapa distingue dos estados visuales de pin: abierto vs. cerrado/no disponible (US-07).
export function toMapPinState(state: BusinessState): MapPinState {
  return state === 'open' ? 'open' : 'closed';
}

export function toBusinessMapMarkers(businesses: BusinessListItem[]): BusinessMapMarker[] {
  return businesses.filter(hasCoordinates).map((business) => ({
    id: business.slug,
    label: `${business.name} — ${statusLabel(business.status.state)}`,
    lat: business.lat,
    lng: business.lng,
    state: toMapPinState(business.status.state),
  }));
}

function distanceKm(a: MapPoint, b: MapPoint): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const haversine =
    sinLat * sinLat + Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(haversine)));
}

// Incluye al visitante en el encuadre solo si está cerca del área de los negocios (<= 20 km),
// para evitar alejar el zoom al resto del país si consulta desde otra localidad.
export function shouldIncludeVisitorInBounds(
  visitor: { lat: number | null | undefined; lng: number | null | undefined } | null | undefined,
  points: MapPoint[],
  maxDistanceKm = MAX_VISITOR_BOUNDS_DISTANCE_KM,
): boolean {
  if (!visitor || !hasCoordinates(visitor)) {
    return false;
  }

  const references = points.length > 0 ? points : [MANTILLA_CENTER];
  return references.some((point) => distanceKm(visitor, point) <= maxDistanceKm);
}
