import { Router, type RequestHandler } from 'express';
import { validate } from '../../../shared/middlewares/validate.js';
import type { AdminBusinessController } from '../controllers/admin-business.controller.js';
import {
  adminBusinessListQuerySchema,
  rejectBusinessBodySchema,
} from '../schemas/admin-business.schema.js';
import { businessSlugParamsSchema } from '../schemas/business.schema.js';

export interface AdminBusinessesMiddlewares {
  requireAuth: RequestHandler;
  requireAdminRole: RequestHandler;
}

// Moderación de comercios para administradores. Se monta en /admin/businesses desde src/routes.ts.
export function createAdminBusinessesRouter(
  controller: AdminBusinessController,
  { requireAuth, requireAdminRole }: AdminBusinessesMiddlewares,
): Router {
  const router = Router();

  router.get(
    '/',
    requireAuth,
    requireAdminRole,
    validate({ query: adminBusinessListQuerySchema }),
    controller.list,
  );

  router.post(
    '/:slug/approve',
    requireAuth,
    requireAdminRole,
    validate({ params: businessSlugParamsSchema }),
    controller.approve,
  );

  router.post(
    '/:slug/reject',
    requireAuth,
    requireAdminRole,
    validate({ params: businessSlugParamsSchema, body: rejectBusinessBodySchema }),
    controller.reject,
  );

  return router;
}
