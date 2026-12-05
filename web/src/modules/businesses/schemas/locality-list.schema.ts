import { z } from 'zod';
import { MAX_PAGE_SIZE, SLUG_PATTERN_SOURCE } from '@/shared/api/contract/api-constants.generated';

// Respuesta de GET /localities. Las constantes salen del contrato generado por backend (D-57).
export const localitySchema = z.object({
  // El valor que se manda como ?locality= a GET /businesses y en la URL de la web.
  slug: z.string(),
  name: z.string(),
  province: z.string(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  businessCount: z.number().int().min(0),
});

export type Locality = z.infer<typeof localitySchema>;

// Lista paginada (D-25), ordenada por provincia y nombre. El tope de limit es MAX_PAGE_SIZE.
export const localityListResponseSchema = z.object({
  data: z.array(localitySchema),
  page: z.number().int().min(1),
  limit: z.number().int().min(1).max(MAX_PAGE_SIZE),
  total: z.number().int().min(0),
});

export type LocalityListResponse = z.infer<typeof localityListResponseSchema>;

// Mismo formato que valida la API para ?locality= (minúsculas, números y guiones).
const SLUG_PATTERN = new RegExp(SLUG_PATTERN_SOURCE);

// El parámetro ?locality= de la URL. Igual que la API, se recorta y se pasa a minúsculas. Un valor
// mal formado cuenta como "Todas las localidades": es un enlace mal copiado, no un error para
// mostrar, y así la API nunca recibe una localidad que respondería con un 400.
// Si llega repetido (?locality=a&locality=b), Next lo entrega como lista y vale el primero.
export const listLocalityParamSchema = z
  .preprocess(
    (value) => (Array.isArray(value) ? value[0] : value),
    z.string().trim().toLowerCase().regex(SLUG_PATTERN).optional(),
  )
  .catch(undefined);
