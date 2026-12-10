import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { errorResponse } from '../../../shared/openapi/common.schemas.js';
import { paginationQuerySchema } from '../../../shared/pagination/pagination.js';
import { businessSlugParamsSchema } from '../../businesses/schemas/business.schema.js';
import {
  addFavoriteBodySchema,
  favoriteListResponseSchema,
  favoriteMutationResponseSchema,
} from '../schemas/favorite.schema.js';

const unauthorized = errorResponse('No hay sesión o venció (UNAUTHORIZED)', {
  error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión', details: [] },
});

const businessNotFound = errorResponse('No existe un negocio con ese slug (BUSINESS_NOT_FOUND)', {
  error: { code: 'BUSINESS_NOT_FOUND', message: 'No se encontró el negocio', details: [] },
});

const security = [{ sessionCookie: [] }];
const tags = ['Favoritos'];

export const favoritesPaths: ZodOpenApiPathsObject = {
  '/favorites': {
    get: {
      tags,
      summary: 'Lista los negocios guardados en favoritos por el usuario con sesión',
      description:
        'Devuelve los negocios favoritos ordenados por fecha de guardado descendente (los más ' +
        'recientes primero), paginados con page y limit.',
      security,
      requestParams: { query: paginationQuerySchema },
      responses: {
        '200': {
          description: 'Una página con los negocios favoritos del usuario',
          content: { 'application/json': { schema: favoriteListResponseSchema } },
        },
        '400': errorResponse('page o limit no son válidos (VALIDATION_ERROR)'),
        '401': unauthorized,
      },
    },
    post: {
      tags,
      summary: 'Guarda un negocio en favoritos',
      description:
        'Operación idempotente: si el negocio ya estaba guardado en favoritos, devuelve 201 con ' +
        'la fecha original sin duplicar el registro.',
      security,
      requestBody: { content: { 'application/json': { schema: addFavoriteBodySchema } } },
      responses: {
        '201': {
          description: 'Negocio guardado en favoritos',
          content: { 'application/json': { schema: favoriteMutationResponseSchema } },
        },
        '400': errorResponse('Los datos enviados no son válidos (VALIDATION_ERROR)'),
        '401': unauthorized,
        '404': businessNotFound,
      },
    },
  },
  '/favorites/{slug}': {
    delete: {
      tags,
      summary: 'Quita un negocio de favoritos',
      description:
        'Operación idempotente: responde 204 aunque el negocio no estuviera guardado. Si el ' +
        'negocio no existe, responde 404.',
      security,
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '204': { description: 'Negocio quitado de favoritos' },
        '401': unauthorized,
        '404': businessNotFound,
      },
    },
  },
};
