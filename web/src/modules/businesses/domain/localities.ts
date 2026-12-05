import type { Locality } from '../schemas/locality-list.schema';
import { haversineKm, NEARBY_COVERAGE_MAX_KM } from './distance';

export type LocalityProvinceGroup = {
  province: string;
  localities: Locality[];
};

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

// Agrupa las localidades por provincia preservando el orden recibido de la API. Cuando hay texto de
// búsqueda, filtra por nombre de localidad o provincia sin distinguir mayúsculas ni tildes.
export function groupLocalitiesByProvince(
  localities: ReadonlyArray<Locality>,
  query?: string,
): LocalityProvinceGroup[] {
  const normalizedQuery = query ? normalizeText(query.trim()) : '';

  const filtered = normalizedQuery
    ? localities.filter(
        (locality) =>
          normalizeText(locality.name).includes(normalizedQuery) ||
          normalizeText(locality.province).includes(normalizedQuery),
      )
    : localities;

  const groups = new Map<string, Locality[]>();
  for (const locality of filtered) {
    const existing = groups.get(locality.province);
    if (existing) {
      existing.push(locality);
    } else {
      groups.set(locality.province, [locality]);
    }
  }

  return Array.from(groups, ([province, items]) => ({ province, localities: items }));
}

export function findActiveLocality(
  localities: ReadonlyArray<Locality>,
  slug?: string,
): Locality | undefined {
  if (!slug) return undefined;
  return localities.find((locality) => locality.slug === slug);
}

export function formatLocalityBusinessCount(count: number): string {
  return count === 1 ? '1 comercio' : `${count} comercios`;
}

// Devuelve la localidad más cercana al visitante dentro del radio máximo (por defecto 25 km),
// o null si la lista está vacía o ninguna localidad queda dentro de cobertura.
export function findNearestLocality(
  localities: ReadonlyArray<Locality>,
  visitorCoords: { lat: number; lng: number },
  maxDistanceKm = NEARBY_COVERAGE_MAX_KM,
): Locality | null {
  let nearest: Locality | null = null;
  let minDistance = Number.POSITIVE_INFINITY;

  for (const locality of localities) {
    const distance = haversineKm(visitorCoords, { lat: locality.lat, lng: locality.lng });
    if (distance <= maxDistanceKm && distance < minDistance) {
      minDistance = distance;
      nearest = locality;
    }
  }

  return nearest;
}
