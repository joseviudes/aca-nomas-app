import { z } from 'zod';
import { MAX_PAGE_SIZE, paginationQuerySchema } from '../../../shared/pagination/pagination.js';

// Una localidad disponible en el directorio. El slug es el valor que se manda como ?locality=
// a GET /api/businesses; lat y lng son el centro de referencia para centrar el mapa.
export const localitySchema = z
  .object({
    slug: z.string(),
    name: z.string(),
    province: z.string(),
    lat: z.number().min(-90).max(90).meta({
      description: 'Latitud de referencia de la localidad, de -90 a 90',
    }),
    lng: z.number().min(-180).max(180).meta({
      description: 'Longitud de referencia de la localidad, de -180 a 180',
    }),
    businessCount: z.number().int().min(0).meta({
      description: 'Cantidad de negocios activos (no pausados) en la localidad',
    }),
  })
  .meta({ id: 'Locality' });

export type Locality = z.infer<typeof localitySchema>;

// Toda lista de la API sale paginada (D-25). Con 20 por página por defecto entran todas en la primera.
export const localityListQuerySchema = paginationQuerySchema;

export type LocalityListQuery = z.infer<typeof localityListQuerySchema>;

export const localityListResponseSchema = z
  .object({
    data: z.array(localitySchema),
    page: z.number().int().min(1),
    limit: z.number().int().min(1).max(MAX_PAGE_SIZE),
    total: z.number().int().min(0).meta({ description: 'Localidades que hay cargadas' }),
  })
  .meta({
    id: 'LocalityListResponse',
    // Lo que devuelve ?limit=2 con el seed: ordenadas por provincia y nombre.
    example: {
      data: [
        {
          slug: 'bella-vista',
          name: 'Bella Vista',
          province: 'Corrientes',
          lat: -28.5082,
          lng: -59.0445,
          businessCount: 3,
        },
        {
          slug: 'corrientes-capital',
          name: 'Corrientes Capital',
          province: 'Corrientes',
          lat: -27.4692,
          lng: -58.8306,
          businessCount: 4,
        },
      ],
      page: 1,
      limit: 2,
      total: 4,
    },
  });

export type LocalityListResponse = z.infer<typeof localityListResponseSchema>;
