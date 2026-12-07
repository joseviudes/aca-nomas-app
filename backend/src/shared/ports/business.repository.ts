import type { OpeningHours } from '../../modules/opening-hours/domain/opening-hours.types.js';
import type { ChannelType, PaymentMethod } from '../contract/constants.js';

// Lo que el listado necesita de cada negocio guardado. Es el dato tal como está en la base: la
// clave de la foto, no la URL (D-14), y el horario, no el estado calculado (D-22).
export interface BusinessListEntry {
  slug: string;
  name: string;
  photoKey: string | null;
  category: { slug: string; name: string };
  locality: { slug: string; name: string; province: string };
  // Pausa, "hoy no abro" y turnos, en la forma que recibe isOpenNow (horas `HH:mm`, fecha `AAAA-MM-DD`).
  openingHours: OpeningHours;
  // Zona horaria IANA de la localidad del negocio (D-12).
  timezone: string;
  // US-06: posición del negocio, para la distancia. La base los guarda juntos (D-22): los dos o ninguno.
  latitude: number | null;
  longitude: number | null;
  offersDelivery: boolean;
  ratingAverage: number | null;
  ratingCount: number;
}

// Un canal de contacto como está guardado, con su interruptor de visibilidad (RN-06). Decidir cuáles
// salen en la ficha pública es del servicio, no del repositorio.
export interface ContactChannelEntry {
  type: ChannelType;
  value: string;
  isPublic: boolean;
}

// Lo que la ficha (US-08) necesita del negocio guardado. Como en el listado, la clave de la foto y
// no la URL (D-14). Con el horario, no el estado calculado (D-22), igual que el listado (US-09).
export interface BusinessDetailEntry {
  slug: string;
  name: string;
  description: string | null;
  photoKey: string | null;
  category: { slug: string; name: string };
  locality: { slug: string; name: string; province: string };
  // Pausa, "hoy no abro" y turnos, en la forma que recibe isOpenNow.
  openingHours: OpeningHours;
  // Zona horaria IANA de la localidad del negocio (D-12).
  timezone: string;
  // US-10: posición del negocio, para "Cómo llegar". Los dos o ninguno (D-22). Hasta US-18 solo
  // los carga el seed.
  latitude: number | null;
  longitude: number | null;
  // US-16: todos los canales cargados, también los ocultos.
  channels: ContactChannelEntry[];
  // US-17
  paymentMethods: PaymentMethod[];
  offersDelivery: boolean;
  ratingAverage: number | null;
  ratingCount: number;
}

// Los filtros que el repositorio resuelve en la base. El estado "abierto ahora" no está acá: no se
// guarda (D-22), así que lo calcula el servicio con isOpenNow (D-59). Tampoco están la ubicación del
// visitante ni el orden: la distancia y el orden también los resuelve el servicio (D-61).
export interface BusinessListFilters {
  // US-02: texto a buscar en el nombre y en la descripción, ya sin espacios en los bordes. Ignora
  // mayúsculas y tildes ("cafe" encuentra "Café"). Sin él, no se filtra por texto. Se combina con
  // category: el negocio tiene que cumplir los dos.
  q?: string | undefined;
  // US-03: slug del rubro. Sin él, no se filtra por rubro. Un rubro que no existe no da error:
  // ningún negocio lo tiene, así que la lista queda vacía.
  category?: string | undefined;
  // Slug de la localidad. Sin él, devuelve negocios de todas las localidades.
  locality?: string | undefined;
}

export interface BusinessRepository {
  // Todos los negocios que cumplen los filtros, sin paginar y sin un orden en particular: el
  // servicio necesita el estado y la distancia de cada uno para ordenar y paginar (D-59, D-61).
  findAll(filters: BusinessListFilters): Promise<BusinessListEntry[]>;
  // null si ningún negocio tiene ese slug.
  findBySlug(slug: string): Promise<BusinessDetailEntry | null>;
  // US-14: id del dueño del negocio. null si ningún negocio tiene ese slug.
  findOwnerIdBySlug(slug: string): Promise<string | null>;
}
