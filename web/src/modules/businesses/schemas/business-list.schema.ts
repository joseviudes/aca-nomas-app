import { z } from 'zod';
import {
  BUSINESS_STATES,
  CONTROL_CHARACTERS_PATTERN,
  MAX_PAGE_SIZE,
  MAX_SEARCH_LENGTH,
} from '@/shared/api/contract/api-constants.generated';

// Respuesta de GET /businesses. Las constantes salen del contrato generado por backend (D-57).
export { BUSINESS_STATES, MAX_SEARCH_LENGTH };

export type BusinessState = (typeof BUSINESS_STATES)[number];

// El estado lo calcula la API (isOpenNow, HT-01): la web solo lo muestra.
export const businessStatusSchema = z.object({
  state: z.enum(BUSINESS_STATES),
  closesAt: z.iso.datetime().nullable(),
  nextOpeningAt: z.iso.datetime().nullable(),
});

export type BusinessStatus = z.infer<typeof businessStatusSchema>;

export const businessListItemSchema = z.object({
  slug: z.string(),
  name: z.string(),
  category: z.object({ slug: z.string(), name: z.string() }),
  locality: z.object({ slug: z.string(), name: z.string(), province: z.string() }),
  // Hasta US-19 no hay fotos: viene siempre en null.
  photoUrl: z.url().nullable(),
  status: businessStatusSchema,
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
  distanceMeters: z.number().nullable(),
  distanceFormatted: z.string().nullable(),
  offersDelivery: z.boolean().optional(),
  ratingAverage: z.number().nullable().default(null),
  ratingCount: z.number().int().min(0).default(0),
});

export type BusinessListItem = z.infer<typeof businessListItemSchema>;

// Lista paginada (D-25). El tope de limit es el MAX_PAGE_SIZE del backend.
export const businessListResponseSchema = z.object({
  data: z.array(businessListItemSchema),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(MAX_PAGE_SIZE),
  total: z.number().int().min(0),
});

export type BusinessListResponse = z.infer<typeof businessListResponseSchema>;

// El parámetro ?pagina= de la URL (D-44). Cualquier valor que no sea un entero desde 1 vuelve a
// la primera página: es un enlace que alguien escribió o copió mal, no un error para mostrar.
// Si llega repetido (?pagina=2&pagina=3), Next lo entrega como lista y vale el primero.
export const listPageParamSchema = z
  .preprocess((value) => (Array.isArray(value) ? value[0] : value), z.coerce.number().int().min(1))
  .catch(1);

// Caracteres de control (el byte 0, saltos de línea, tabulaciones). Nadie los escribe en una
// búsqueda, y la API los rechaza con 400 VALIDATION_ERROR.
export const CONTROL_CHARACTERS = new RegExp(CONTROL_CHARACTERS_PATTERN);

// El parámetro ?q= de la URL (US-02, D-44). Se recorta como hace la API, y uno vacío cuenta como
// sin búsqueda. Uno de más de MAX_SEARCH_LENGTH caracteres, con caracteres de control o que no es
// texto se ignora: es un enlace que alguien escribió o copió mal, y así la API nunca recibe un q
// que respondería con un 400 o un 500. No se pasa a minúsculas ni se le sacan las tildes: eso lo
// hace la API (D-55), y el campo muestra el texto como lo escribió el vecino.
// Si llega repetido (?q=a&q=b), Next lo entrega como lista y vale el primero.
export const listSearchParamSchema = z
  .preprocess(
    (value) => {
      const first = Array.isArray(value) ? value[0] : value;
      if (typeof first !== 'string') return first;
      const trimmed = first.trim();
      return trimmed === '' ? undefined : trimmed;
    },
    z
      .string()
      .max(MAX_SEARCH_LENGTH)
      .refine((text) => !CONTROL_CHARACTERS.test(text))
      .optional(),
  )
  .catch(undefined);

// El parámetro ?abierto= de la URL (US-04, D-44). Solo "si" (o "sí", sin distinguir mayúsculas ni
// espacios en los bordes) activa el filtro; cualquier otro valor se trata como desactivado sin
// mostrar error. Si llega repetido (?abierto=si&abierto=no), Next lo entrega como lista y vale el
// primero.
export const listOpenNowParamSchema = z
  .preprocess((value) => {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first !== 'string') return false;
    const normalized = first.trim().toLowerCase();
    return normalized === 'si' || normalized === 'sí';
  }, z.boolean())
  .catch(false);
