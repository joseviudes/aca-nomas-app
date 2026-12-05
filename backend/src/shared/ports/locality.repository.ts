import type { PaginationQuery } from '../pagination/pagination.js';

// Una localidad tal como está guardada, con el conteo de negocios activos (no pausados).
export interface LocalityEntry {
  slug: string;
  name: string;
  province: string;
  latitude: number;
  longitude: number;
  businessCount: number;
}

export interface LocalityPage {
  items: LocalityEntry[];
  // Todas las localidades cargadas, no solo las de esta página (D-25).
  total: number;
}

export interface LocalityRepository {
  // Ordenadas por provincia y luego por nombre. Una página fuera de rango devuelve items vacío.
  findPage(pagination: PaginationQuery): Promise<LocalityPage>;
}
