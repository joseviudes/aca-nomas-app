import { z } from 'zod';
import { createDocument, type ZodOpenApiPathsObject } from 'zod-openapi';
import { authPaths } from './modules/auth/routes/auth.openapi.js';
import { adminBusinessesPaths } from './modules/businesses/routes/admin-businesses.openapi.js';
import { businessesPaths } from './modules/businesses/routes/businesses.openapi.js';
import { categoriesPaths } from './modules/businesses/routes/categories.openapi.js';
import { ownerHoursPaths } from './modules/businesses/routes/owner-hours.openapi.js';
import { ownerPhotoPaths } from './modules/businesses/routes/owner-photo.openapi.js';
import { favoritesPaths } from './modules/favorites/routes/favorites.openapi.js';
import { localitiesPaths } from './modules/localities/routes/localities.openapi.js';
import { reviewsPaths } from './modules/reviews/routes/reviews.openapi.js';
import { SESSION_COOKIE_NAME } from './shared/http/session-cookie.js';
import { errorResponseSchema } from './shared/openapi/common.schemas.js';

// Registro central de la documentación (D-34), igual que routes.ts para las rutas (D-23).
// Cada módulo exporta sus paths desde routes/<módulo>.openapi.ts y se suman acá.
// Las rutas van sin /api: el prefijo está en `servers`, como en app.ts.

const healthPaths: ZodOpenApiPathsObject = {
  '/health': {
    get: {
      tags: ['Salud'],
      summary: 'Comprueba que la API está levantada',
      responses: {
        '200': {
          description: 'La API responde',
          content: {
            'application/json': { schema: z.object({ status: z.literal('ok') }) },
          },
        },
      },
    },
  },
};

export function createOpenApiDocument() {
  return createDocument({
    openapi: '3.1.0',
    info: {
      title: 'AcáNomás API',
      version: '0.1.0',
      description:
        'API del directorio de negocios locales. Las reglas comunes (paginación, errores, fechas) están en docs/api.md.',
    },
    servers: [{ url: '/api' }],
    paths: {
      ...healthPaths,
      ...authPaths,
      ...adminBusinessesPaths,
      ...businessesPaths,
      ...ownerHoursPaths,
      ...ownerPhotoPaths,
      ...categoriesPaths,
      ...localitiesPaths,
      ...favoritesPaths,
      ...reviewsPaths,
    },
    // Se registra una vez y cada respuesta de error lo referencia.
    components: {
      schemas: { ErrorResponse: errorResponseSchema },
      // La sesión viaja en una cookie httpOnly que deja POST /auth/login (D-10).
      securitySchemes: {
        sessionCookie: { type: 'apiKey', in: 'cookie', name: SESSION_COOKIE_NAME },
      },
    },
  });
}
