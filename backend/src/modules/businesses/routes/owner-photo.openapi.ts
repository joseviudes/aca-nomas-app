import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { errorResponse } from '../../../shared/openapi/common.schemas.js';
import { businessSlugParamsSchema } from '../schemas/business.schema.js';
import { uploadPhotoBodySchema, uploadPhotoResponseSchema } from '../schemas/owner-photo.schema.js';

// Documentación de la foto del negocio (US-19), con los mismos esquemas que usa la ruta (D-34).
// Se registra en src/openapi.ts. La ruta va sin /api.

const unauthorized = errorResponse('No hay sesión o venció (UNAUTHORIZED)', {
  error: { code: 'UNAUTHORIZED', message: 'Necesitás iniciar sesión', details: [] },
});

const forbidden = errorResponse('El negocio es de otro dueño (FORBIDDEN)', {
  error: { code: 'FORBIDDEN', message: 'El negocio es de otro dueño', details: [] },
});

const notFound = errorResponse('No existe un negocio con ese slug (BUSINESS_NOT_FOUND)', {
  error: { code: 'BUSINESS_NOT_FOUND', message: 'No se encontró el negocio', details: [] },
});

export const ownerPhotoPaths: ZodOpenApiPathsObject = {
  '/businesses/{slug}/photo': {
    put: {
      tags: ['Panel del dueño'],
      summary: 'Sube o reemplaza la foto del negocio',
      description:
        'Panel (US-19). Con sesión del dueño de ese negocio. Es multipart/form-data con un solo ' +
        'campo, `photo`, que lleva el archivo. Acepta JPG, PNG y WebP de hasta 5 MB. El servidor ' +
        'no se fía del nombre ni del Content-Type que declara el cliente: mira los primeros bytes ' +
        'del archivo, así que un .exe renombrado a .jpg se rechaza. Si el negocio ya tenía foto, ' +
        'la reemplaza y borra la anterior. Responde con photoUrl, la URL pública de la foto nueva ' +
        '(en desarrollo es del propio servidor y en staging y producción es la de Supabase ' +
        'Storage, D-14); es la misma que después sale como photoUrl en la ficha pública y en ' +
        'GET /api/me/businesses.',
      security: [{ sessionCookie: [] }],
      requestParams: { path: businessSlugParamsSchema },
      requestBody: {
        required: true,
        content: { 'multipart/form-data': { schema: uploadPhotoBodySchema } },
      },
      responses: {
        '200': {
          description: 'Foto guardada',
          content: { 'application/json': { schema: uploadPhotoResponseSchema } },
        },
        '400': errorResponse(
          'No vino el archivo en el campo `photo`, o la petición no es multipart/form-data (PHOTO_REQUIRED); o el multipart está mal armado (INVALID_MULTIPART)',
          {
            error: {
              code: 'PHOTO_REQUIRED',
              message: 'Falta la foto: mandala en el campo "photo"',
              details: [],
            },
          },
        ),
        '401': unauthorized,
        '403': forbidden,
        '404': notFound,
        '413': errorResponse('El archivo pesa más de 5 MB (FILE_TOO_LARGE)', {
          error: {
            code: 'FILE_TOO_LARGE',
            message: 'La foto no puede pesar más de 5 MB',
            details: [],
          },
        }),
        '415': errorResponse('El archivo no es JPG, PNG ni WebP (UNSUPPORTED_MEDIA_TYPE)', {
          error: {
            code: 'UNSUPPORTED_MEDIA_TYPE',
            message: 'La foto tiene que ser JPG, PNG o WebP',
            details: [],
          },
        }),
      },
    },
  },
};
