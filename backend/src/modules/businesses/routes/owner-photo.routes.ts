import { Router } from 'express';
import { MAX_PHOTO_SIZE_BYTES } from '../../../shared/contract/constants.js';
import { createFileUpload } from '../../../shared/middlewares/upload-file.js';
import { validate } from '../../../shared/middlewares/validate.js';
import type { OwnerPhotoController } from '../controllers/owner-photo.controller.js';
import { businessSlugParamsSchema } from '../schemas/business.schema.js';
import { PHOTO_FIELD_NAME } from '../schemas/owner-photo.schema.js';
import type { OwnerBusinessesMiddlewares } from './owner-businesses.routes.js';

// Foto del negocio del dueño (US-19). Se monta en /businesses desde src/routes.ts (D-23). Documentado
// en owner-photo.openapi.ts (D-34). El archivo se lee al final: sin sesión o con un negocio ajeno,
// el cuerpo ni se toca.
export function createOwnerPhotoRouter(
  controller: OwnerPhotoController,
  { requireAuth, requireOwnerRole, requireBusinessOwner }: OwnerBusinessesMiddlewares,
): Router {
  const router = Router();

  router.put(
    '/:slug/photo',
    requireAuth,
    requireOwnerRole,
    requireBusinessOwner,
    validate({ params: businessSlugParamsSchema }),
    createFileUpload(PHOTO_FIELD_NAME, MAX_PHOTO_SIZE_BYTES),
    controller.upload,
  );

  return router;
}
