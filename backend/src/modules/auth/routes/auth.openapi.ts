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
        '400': errorResponse('Los datos enviados no son válidos (VALIDATION_ERROR)', {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Los datos enviados no son válidos',
            details: [
              {
                path: 'body.password',
                message: 'Demasiado pequeño: se esperaba que string tuviera >=8 caracteres',
              },
            ],
          },
        }),
        '409': errorResponse('Ya existe una cuenta con ese email (EMAIL_TAKEN)', {
          error: {
            code: 'EMAIL_TAKEN',
            message: 'Ya existe una cuenta con ese email',
            details: [],
          },
        }),
      },
    },
  },
};
