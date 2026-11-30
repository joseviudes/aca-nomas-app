import type { OpeningHours } from '../../modules/opening-hours/domain/opening-hours.types.js';
import type { PaginationQuery } from '../pagination/pagination.js';

// Lo que el listado necesita de cada negocio guardado. Es el dato tal como está en la base: la
// clave de la foto, no la URL (D-14), y el horario, no el estado calculado (D-22).
export interface BusinessListEntry {
  slug: string;
  name: string;
  photoKey: string | null;
  category: { slug: string; name: string };
  // Pausa, "hoy no abro" y turnos, en la forma que recibe isOpenNow (horas `HH:mm`, fecha `AAAA-MM-DD`).
  openingHours: OpeningHours;
  // Zona horaria IANA de la localidad del negocio (D-12).
  timezone: string;
}

export interface BusinessListPage {
  items: BusinessListEntry[];
  // Todos los negocios que cumplen los filtros, no solo los de esta página (D-25).
  total: number;
}

// Lo que la ficha (US-08) necesita del negocio guardado. Como en el listado, la clave de la foto y
// no la URL (D-14). Con el horario, no el estado calculado (D-22), igual que el listado (US-09).
// Los canales y los pagos se suman con US-10 y US-17.
export interface BusinessDetailEntry {
  slug: string;
  name: string;
  description: string | null;
  photoKey: string | null;
  category: { slug: string; name: string };
  // Pausa, "hoy no abro" y turnos, en la forma que recibe isOpenNow.
  openingHours: OpeningHours;
  // Zona horaria IANA de la localidad del negocio (D-12).
  timezone: string;
}

// Los filtros que el repositorio resuelve en la base. El estado "abierto ahora" no está acá: no se
// guarda (D-22), así que lo calcula el servicio con isOpenNow (D-59). Cada filtro de la base que se
// sume (US-06) va acá y lo comparten findPage y findAll.
export interface BusinessListFilters {
  // US-02: texto a buscar en el nombre y en la descripción, ya sin espacios en los bordes. Ignora
  // mayúsculas y tildes ("cafe" encuentra "Café"). Sin él, no se filtra por texto. Se combina con
  // category: el negocio tiene que cumplir los dos.
  q?: string | undefined;
  // US-03: slug del rubro. Sin él, no se filtra por rubro. Un rubro que no existe no da error:
  // ningún negocio lo tiene, así que la lista queda vacía.
  category?: string | undefined;
}

// Qué página del listado pedir y con qué filtros.
export interface BusinessListCriteria extends PaginationQuery, BusinessListFilters {}

export interface BusinessRepository {
  // Ordenados por nombre. Una página fuera de rango devuelve items vacío, no un error.
  // El total cuenta solo los negocios que cumplen los filtros.
  findPage(criteria: BusinessListCriteria): Promise<BusinessListPage>;
  // US-04: todos los negocios que cumplen los filtros, sin paginar y en el mismo orden que findPage.
  // Lo usa el servicio cuando tiene que mirar el estado de cada negocio antes de paginar (D-59).
  findAll(filters: BusinessListFilters): Promise<BusinessListEntry[]>;
  // null si ningún negocio tiene ese slug.
  findBySlug(slug: string): Promise<BusinessDetailEntry | null>;
}
