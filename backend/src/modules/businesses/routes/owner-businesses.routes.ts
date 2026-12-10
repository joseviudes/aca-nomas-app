import { Router, type RequestHandler } from 'express';
import { validate } from '../../../shared/middlewares/validate.js';
import { paginationQuerySchema } from '../../../shared/pagination/pagination.js';
import type { OwnerBusinessController } from '../controllers/owner-business.controller.js';
import { businessSlugParamsSchema } from '../schemas/business.schema.js';
import {
  createBusinessBodySchema,
  updateBusinessBodySchema,
} from '../schemas/owner-business.schema.js';

export interface OwnerBusinessesMiddlewares {
  // Exige sesión: 401 si falta o venció.
  requireAuth: RequestHandler;
  // Exige rol owner o admin: 403 si es una cuenta customer.
  requireOwnerRole: RequestHandler;
  // Exige que el negocio de la ruta sea del usuario de la sesión: 403 si es de otro, 404 si no existe.
  requireBusinessOwner: RequestHandler;
}

// Panel del dueño sobre los negocios. Se monta en /businesses desde src/routes.ts (D-23), junto al
// router público: los dos conviven porque no comparten método y ruta. Documentado en
// businesses.openapi.ts (D-34). Orden de los middlewares: requireAuth, requireOwnerRole,
// requireBusinessOwner, validate.
export function createOwnerBusinessesRouter(
  controller: OwnerBusinessController,
  { requireAuth, requireOwnerRole, requireBusinessOwner }: OwnerBusinessesMiddlewares,
): Router {
  const router = Router();

  router.post(
    '/',
    requireAuth,
    requireOwnerRole,
    validate({ body: createBusinessBodySchema }),
    controller.create,
  );

  router.patch(
    '/:slug',
    requireAuth,
    requireOwnerRole,
    requireBusinessOwner,
    validate({ params: businessSlugParamsSchema, body: updateBusinessBodySchema }),
    controller.update,
  );

  router.delete(
    '/:slug',
    requireAuth,
    requireOwnerRole,
    requireBusinessOwner,
    validate({ params: businessSlugParamsSchema }),
    controller.delete,
  );

  return router;
}

// Se monta en /me desde src/routes.ts: lo que es del usuario de la sesión.
export function createMeRouter(
  controller: OwnerBusinessController,
  {
    requireAuth,
    requireOwnerRole,
  }: Pick<OwnerBusinessesMiddlewares, 'requireAuth' | 'requireOwnerRole'>,
): Router {
  const router = Router();

  router.get(
    '/businesses',
    requireAuth,
    requireOwnerRole,
    validate({ query: paginationQuerySchema }),
    controller.listOwn,
  );

  return router;
}
