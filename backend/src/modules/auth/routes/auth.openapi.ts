import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { SESSION_COOKIE_NAME } from '../../../shared/http/session-cookie.js';
import { errorResponse } from '../../../shared/openapi/common.schemas.js';
import {
  loginBodySchema,
  registerBodySchema,
  registerResponseSchema,
  sessionUserSchema,
} from '../schemas/auth.schema.js';

export const authPaths: ZodOpenApiPathsObject = {
  '/auth/register': {
    post: {
      tags: ['Autenticación'],
      summary: 'Crea una cuenta de dueño o cliente',
      description:
        'Permite registrar una cuenta con rol owner (por defecto si no se envía role) o customer. ' +
        'El rol admin no se puede elegir desde el registro público y responde 400.',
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
  '/auth/login': {
    post: {
      tags: ['Autenticación'],
      summary: 'Inicia sesión y deja la cookie de sesión',
      description: `Si las credenciales son válidas, la respuesta trae la cookie httpOnly \`${SESSION_COOKIE_NAME}\` con un JWT de corta vida (D-10). El frontend no lee el token: el navegador lo manda solo, con \`credentials: 'include'\`. Después de varios intentos fallidos desde la misma IP, responde 429.`,
      requestBody: {
        content: { 'application/json': { schema: loginBodySchema } },
      },
      responses: {
        '200': {
          description: 'Sesión iniciada',
          headers: {
            'Set-Cookie': {
              description: `Cookie httpOnly \`${SESSION_COOKIE_NAME}\` con el JWT`,
              schema: { type: 'string' },
            },
          },
          content: { 'application/json': { schema: sessionUserSchema } },
        },
        '400': errorResponse('Los datos enviados no son válidos (VALIDATION_ERROR)', {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Los datos enviados no son válidos',
            details: [{ path: 'body.email', message: 'Dirección de correo inválida' }],
          },
        }),
        '401': errorResponse(
          'El email o la contraseña no son correctos (INVALID_CREDENTIALS). Es el mismo error si el email no existe',
          {
            error: {
              code: 'INVALID_CREDENTIALS',
              message: 'El email o la contraseña no son correctos',
              details: [],
            },
          },
        ),
        '429': errorResponse('Demasiados intentos de inicio de sesión (TOO_MANY_REQUESTS)', {
          error: {
            code: 'TOO_MANY_REQUESTS',
            message: 'Demasiados intentos. Probá de nuevo en unos minutos',
            details: [],
          },
        }),
      },
    },
  },
  '/auth/logout': {
    post: {
      tags: ['Autenticación'],
      summary: 'Cierra la sesión y borra la cookie',
      description:
        'Siempre responde 204, haya o no sesión: cerrar una sesión que ya no existe no es un error.',
      responses: {
        '204': { description: 'Sesión cerrada. La cookie de sesión se borra' },
      },
    },
  },
  '/auth/me': {
    get: {
      tags: ['Autenticación'],
      summary: 'Datos de la sesión actual',
      description: 'El panel lo usa para saber si hay sesión y proteger sus rutas (US-14).',
      security: [{ sessionCookie: [] }],
      responses: {
        '200': {
          description: 'Quién tiene la sesión abierta',
          content: { 'application/json': { schema: sessionUserSchema } },
        },
        '401': errorResponse('No hay sesión o venció (UNAUTHORIZED)', {
          error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión', details: [] },
        }),
      },
    },
  },
};
