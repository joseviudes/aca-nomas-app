import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { errorResponse } from '../../../shared/openapi/common.schemas.js';
import { registerBodySchema, registerResponseSchema } from '../schemas/auth.schema.js';

export const authPaths: ZodOpenApiPathsObject = {
  '/auth/register': {
    post: {
      tags: ['Autenticación'],
      summary: 'Crea la cuenta de un dueño',
      requestBody: {
        content: { 'application/json': { schema: registerBodySchema } },
      },
      responses: {
        '201': {
          description: 'Cuenta creada',
          content: { 'application/json': { schema: registerResponseSchema } },
        },
        '400': errorResponse('VALIDATION_ERROR: los datos enviados no son válidos'),
        '409': errorResponse('EMAIL_TAKEN: ya existe una cuenta con ese email'),
      },
    },
  },
};
