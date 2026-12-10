// Lo que los órdenes miran de cada negocio del listado. Es un pedazo de BusinessListItem: el orden
// se aplica sobre lo que ya calculó el servicio, sin volver a calcular el estado ni la distancia.
export interface SortableBusiness {
  slug: string;
  name: string;
  status: { state: string };
  distanceMeters: number | null;
  ratingAverage?: number | null;
  ratingCount?: number;
}

// Un orden del listado, como el comparador de Array.sort.
export type BusinessSortStrategy = (a: SortableBusiness, b: SortableBusiness) => number;

// Parámetros del promedio bayesiano (m y C): evita que un comercio con un solo voto perfecto
// supere a otro consolidado con muchos votos, y ubica a los negocios sin reseñas en el valor neutro.
export const BAYESIAN_PRIOR_WEIGHT = 5;
export const BAYESIAN_PRIOR_MEAN = 3.5;

export function weightedRatingScore(
  ratingAverage: number | null | undefined,
  ratingCount: number | undefined,
): number {
  if (ratingAverage == null || !ratingCount || ratingCount <= 0) {
    return BAYESIAN_PRIOR_MEAN;
  }
  return (
    (ratingCount * ratingAverage + BAYESIAN_PRIOR_WEIGHT * BAYESIAN_PRIOR_MEAN) /
    (ratingCount + BAYESIAN_PRIOR_WEIGHT)
  );
}

// Sin tildes ni mayúsculas ("Álamo" va con la A), como las lee el vecino. El slug es único y desempata
// dos negocios con el mismo nombre: así el orden es siempre el mismo y ninguno se repite ni se
// pierde entre páginas.
const nameCollator = new Intl.Collator('es', { sensitivity: 'base' });

// RF-05 sin ubicación: por nombre.
export const byName: BusinessSortStrategy = (a, b) =>
  nameCollator.compare(a.name, b.name) || a.slug.localeCompare(b.slug);

export const byWeightedRatingThenName: BusinessSortStrategy = (a, b) => {
  const scoreDiff =
    weightedRatingScore(b.ratingAverage, b.ratingCount) -
    weightedRatingScore(a.ratingAverage, a.ratingCount);
  if (scoreDiff !== 0) return scoreDiff;
  return byName(a, b);
};

// RF-05 (US-05): los abiertos primero y, dentro de cada grupo, los más cercanos. Si el visitante no
// mandó su ubicación, o el negocio no tiene coordenadas, no hay distancia: los que tienen distancia
// van antes y el resto se ordena por puntaje ponderado (estrellas + votos) y luego por nombre.
export const openFirstThenDistance: BusinessSortStrategy = (a, b) => {
  const openOrder = Number(b.status.state === 'open') - Number(a.status.state === 'open');
  if (openOrder !== 0) return openOrder;

  if (a.distanceMeters !== null && b.distanceMeters !== null) {
    return a.distanceMeters - b.distanceMeters || byWeightedRatingThenName(a, b);
  }
  if (a.distanceMeters !== null) return -1;
  if (b.distanceMeters !== null) return 1;
  return byWeightedRatingThenName(a, b);
};
