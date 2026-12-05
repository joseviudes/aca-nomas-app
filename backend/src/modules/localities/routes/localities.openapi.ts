import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { errorResponse } from '../../../shared/openapi/common.schemas.js';
import { localityListQuerySchema, localityListResponseSchema } from '../schemas/locality.schema.js';

// Documentación de las localidades (D-34), con los mismos esquemas Zod que validan la ruta.
// Se registra en src/openapi.ts. Las rutas van sin /api.
export const localitiesPaths: ZodOpenApiPathsObject = {
  '/localities': {
    get: {
      tags: ['Localidades'],
      summary: 'Lista las localidades disponibles en el directorio, paginadas',
      description:
        'Público, sin sesión. Devuelve las localidades ordenadas por provincia y nombre, con sus ' +
        'coordenadas de referencia (lat y lng) y la cantidad de negocios activos (no pausados). ' +
        'El slug de cada localidad es el valor del parámetro locality de GET /api/businesses.',
      requestParams: { query: localityListQuerySchema },
      responses: {
        '200': {
          description: 'Una página de localidades',
          content: { 'application/json': { schema: localityListResponseSchema } },
        },
        '400': errorResponse('page o limit no son válidos (VALIDATION_ERROR)', {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Los datos enviados no son válidos',
            details: [
              {
                path: 'query.limit',
                message: 'Demasiado grande: se esperaba que número fuera <=100',
              },
            ],
          },
        }),
      },
    },
  },
};
