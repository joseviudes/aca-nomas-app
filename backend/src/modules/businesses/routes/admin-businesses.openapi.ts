import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { errorResponse } from '../../../shared/openapi/common.schemas.js';
import {
  adminBusinessActionResponseSchema,
  adminBusinessListQuerySchema,
  adminBusinessListResponseSchema,
  rejectBusinessBodySchema,
} from '../schemas/admin-business.schema.js';
import { businessSlugParamsSchema } from '../schemas/business.schema.js';

const UNAUTHORIZED = errorResponse('No hay sesión o venció (UNAUTHORIZED)', {
  error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión', details: [] },
});

const FORBIDDEN = errorResponse('La cuenta no tiene rol de administrador (FORBIDDEN)', {
  error: { code: 'FORBIDDEN', message: 'No tenés permiso para esta acción', details: [] },
});

const NOT_FOUND = errorResponse('No existe un negocio con ese slug (BUSINESS_NOT_FOUND)', {
  error: { code: 'BUSINESS_NOT_FOUND', message: 'No se encontró el negocio', details: [] },
});

export const adminBusinessesPaths: ZodOpenApiPathsObject = {
  '/admin/businesses': {
    get: {
      tags: ['Administración'],
      summary: 'Lista comercios según su estado de moderación',
      description:
        'Solo para administradores. Filtra por status (pending por defecto, approved o rejected), ' +
        'ordenados del más reciente al más antiguo.',
      security: [{ sessionCookie: [] }],
      requestParams: { query: adminBusinessListQuerySchema },
      responses: {
        '200': {
          description: 'Listado de comercios en el estado pedido',
          content: { 'application/json': { schema: adminBusinessListResponseSchema } },
        },
        '400': errorResponse('El parámetro status no es válido (VALIDATION_ERROR)'),
        '401': UNAUTHORIZED,
        '403': FORBIDDEN,
      },
    },
  },
  '/admin/businesses/{slug}/approve': {
    post: {
      tags: ['Administración'],
      summary: 'Aprueba un comercio para su publicación pública',
      description:
        'Solo para administradores. Pasa approvalStatus a approved, limpia rejectionReason ' +
        'y envía un correo de confirmación al dueño.',
      security: [{ sessionCookie: [] }],
      requestParams: { path: businessSlugParamsSchema },
      responses: {
        '200': {
          description: 'Comercio aprobado',
          content: { 'application/json': { schema: adminBusinessActionResponseSchema } },
        },
        '401': UNAUTHORIZED,
        '403': FORBIDDEN,
        '404': NOT_FOUND,
      },
    },
  },
  '/admin/businesses/{slug}/reject': {
    post: {
      tags: ['Administración'],
      summary: 'Rechaza un comercio con motivo opcional',
      description:
        'Solo para administradores. Pasa approvalStatus a rejected, guarda el motivo opcional ' +
        'y envía un correo de aviso al dueño para que pueda corregir y reenviar.',
      security: [{ sessionCookie: [] }],
      requestParams: { path: businessSlugParamsSchema },
      requestBody: {
        required: false,
        content: { 'application/json': { schema: rejectBusinessBodySchema } },
      },
      responses: {
        '200': {
          description: 'Comercio rechazado',
          content: { 'application/json': { schema: adminBusinessActionResponseSchema } },
        },
        '400': errorResponse('El motivo de rechazo no es válido (VALIDATION_ERROR)'),
        '401': UNAUTHORIZED,
        '403': FORBIDDEN,
        '404': NOT_FOUND,
      },
    },
  },
};
