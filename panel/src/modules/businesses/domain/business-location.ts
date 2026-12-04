export interface MapPoint {
  lat: number;
  lng: number;
}

export interface NullableMapPoint {
  lat: number | null;
  lng: number | null;
}

// Centro por defecto en Mantilla, Corrientes (D-20).
export const MANTILLA_CENTER: MapPoint = {
  lat: -28.7514,
  lng: -58.6531,
};

export const DEFAULT_MAP_ZOOM = 15;

// Valida el par de coordenadas de forma estricta: 0 es una coordenada válida (D-69).
export function hasCoordinates(point: {
  lat: number | null | undefined;
  lng: number | null | undefined;
}): point is MapPoint {
  return (
    typeof point.lat === 'number' &&
    typeof point.lng === 'number' &&
    Number.isFinite(point.lat) &&
    Number.isFinite(point.lng) &&
    point.lat >= -90 &&
    point.lat <= 90 &&
    point.lng >= -180 &&
    point.lng <= 180
  );
}

export function areLocationsEqual(a: NullableMapPoint, b: NullableMapPoint): boolean {
  return a.lat === b.lat && a.lng === b.lng;
}

// Solo para visualización en interfaz; nunca redondear el valor persistido (D-69).
export function formatCoordinates(lat: number, lng: number): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}
