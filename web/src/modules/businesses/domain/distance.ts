// Formato de distancia para el listado público (US-06).
const KILOMETER_FORMATTER = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

// Convierte metros en texto legible: metros enteros por debajo de 1 km ("350 m") y kilómetros con
// un decimal desde 1 km ("1,4 km"). Redondea antes de comparar el umbral para evitar "1000 m".
export function formatDistance(meters: number | null | undefined): string | null {
  if (meters === null || meters === undefined || !Number.isFinite(meters) || meters < 0) {
    return null;
  }

  const roundedMeters = Math.round(meters);
  if (roundedMeters < 1000) {
    return `${roundedMeters} m`;
  }

  const kilometers = roundedMeters / 1000;
  return `${KILOMETER_FORMATTER.format(kilometers)} km`;
}

// Combina el rubro y la distancia en la línea secundaria de la tarjeta ("Panadería · 350 m").
export function formatBusinessCategoryMeta(
  categoryName: string,
  distanceLabel?: string | null,
): string {
  const trimmedDistance = distanceLabel?.trim();
  return trimmedDistance ? `${categoryName} · ${trimmedDistance}` : categoryName;
}
