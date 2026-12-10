export interface RatingSummary {
  ratingAverage: number | null;
  ratingCount: number;
}

// Redondea el promedio a 1 decimal y devuelve null cuando no hay calificaciones.
export function toRatingSummary(average: number | null, count: number): RatingSummary {
  if (count === 0 || average === null) {
    return { ratingAverage: null, ratingCount: 0 };
  }

  return {
    ratingAverage: Math.round(average * 10) / 10,
    ratingCount: count,
  };
}
