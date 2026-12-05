export interface Coordinates {
  lat: number;
  lng: number;
}

// Radio medio de la Tierra (IUGG). Con una esfera el error es de unos 0,5 % como mucho: de sobra
// para decir "a 350 m" o "a 1,2 km" dentro de una localidad.
const EARTH_RADIUS_METERS = 6_371_008.8;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

// Fórmula de Haversine (US-06): distancia en línea recta sobre la esfera, en metros enteros. No es
// el camino a pie ni en auto, y la tarjeta tampoco lo promete.
export function haversineMeters(from: Coordinates, to: Coordinates): number {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;
  // En puntos casi opuestos, el redondeo puede dejar `a` apenas por encima de 1 y sqrt(1 - a) daría NaN.
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return Math.round(EARTH_RADIUS_METERS * c);
}

// Por debajo de 1 km, en metros ("350 m"); desde 1 km, en kilómetros con un decimal y coma, como se
// lee en Argentina ("1,2 km"). Recibe los metros ya redondeados: 999 m sigue siendo "999 m", y no
// "1,0 km", porque el redondeo a kilómetros se hace sobre el valor entero que ve el visitante.
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
}
