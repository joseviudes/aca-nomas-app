import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { errorResponse } from '../../../shared/openapi/common.schemas.js';
import { paginationQuerySchema } from '../../../shared/pagination/pagination.js';
import { businessSlugParamsSchema } from '../../businesses/schemas/business.schema.js';
import {
  ownReviewResponseSchema,
  reviewItemSchema,
  reviewListResponseSchema,
  upsertReviewBodySchema,
} from '../schemas/review.schema.js';

const unauthorized = errorResponse('No hay sesión o venció (UNAUTHORIZED)', {
  error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión', details: [] },
});

const businessNotFound = errorResponse('No existe un negocio con ese slug (BUSINESS_NOT_FOUND)', {
  error: { code: 'BUSINESS_NOT_FOUND', message: 'No se encontró el negocio', details: [] },
});

const security = [{ sessionCookie: [] }];
const tags = ['Reseñas'];

export const reviewsPaths: ZodOpenApiPathsObject = {
  '/businesses/{slug}/reviews': {
    get: {
      tags,
      summary: 'Lista las reseñas públicas de un negocio',
      description:
        'Público, sin sesión. Devuelve las reseñas paginadas ordenadas de la más reciente a la ' +
        'más antigua, junto con el promedio (ratingAverage) y total de calificaciones (ratingCount). ' +
        'El autor se muestra anonimizado en authorLabel.',
      requestParams: { path: businessSlugParamsSchema, query: paginationQuerySchema },
      responses: {
        '200': {
          description: 'Una página con las reseñas del negocio',
          content: { 'application/json': { schema: reviewListResponseSchema } },
        },
        '400': errorResponse('page o limit no son válidos (VALIDATION_ERROR)'),
        '404': businessNotFound,
      },
    },
    put: {
      tags,
      summary: 'Crea o actualiza la reseña del usuario con sesión para un negocio',
      description:
        'Un usuario puede dejar una única calificación por negocio: si ya tenía una, la actualiza. ' +
        'El dueño de un negocio no puede calificar su propio negocio (403 CANNOT_REVIEW_OWN_BUSINESS).',
      security,
      requestParams: { path: businessSlugParamsSchema },
      requestBody: { content: { 'application/json': { schema: upsertReviewBodySchema } } },
      responses: {
        '200': {
          description: 'Reseña creada o actualizada',
          content: { 'application/json': { schema: reviewItemSchema } },
        },
        '400': errorResponse('La calificación o el comentario no son válidos (VALIDATION_ERROR)'),
        '401': unauthorized,
        '403': errorResponse('No podés calificar tu propio negocio (CANNOT_REVIEW_OWN_BUSINESS)', {
          error: {
            code: 'CANNOT_REVIEW_OWN_BUSINESS',
            message: 'No podés calificar tu propio negocio',
            details: [],
          },
        }),
        '404': businessNotFound,
      },
    },
  },
  '/businesses/{slug}/reviews/me': {
    get: {
      tags,
      summary: 'Obtiene la reseña propia del usuario con sesión para un negocio',
      description:
        'Devuelve la calificación del usuario actual para el negocio indicado, o `{ review: null }` ' +
        'si todavía no calificó. Si el negocio no existe, responde 404.',
      security,
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '200': {
          description: 'Reseña propia del usuario o null si todavía no calificó',
          content: { 'application/json': { schema: ownReviewResponseSchema } },
        },
        '401': unauthorized,
        '404': businessNotFound,
      },
    },
    delete: {
      tags,
      summary: 'Elimina la reseña propia del usuario en un negocio',
      description:
        'Operación idempotente: responde 204 aunque el usuario no tuviera una reseña en ese negocio. ' +
        'Si el negocio no existe, responde 404.',
      security,
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '204': { description: 'Reseña eliminada' },
        '401': unauthorized,
        '404': businessNotFound,
      },
    },
  },
};
