import { Router } from 'express';
import { validate } from '../../../shared/middlewares/validate.js';
import type { OwnerHoursController } from '../controllers/owner-hours.controller.js';
import { businessSlugParamsSchema } from '../schemas/business.schema.js';
import { updateOpeningHoursBodySchema } from '../schemas/owner-hours.schema.js';
import type { OwnerBusinessesMiddlewares } from './owner-businesses.routes.js';

// Horario, "hoy no abro", pausa y estado del dueño (US-21, US-23, US-24 y US-25). Se monta en
// /businesses desde src/routes.ts (D-23). Documentado en owner-hours.openapi.ts (D-34). Orden de los
// middlewares: requireAuth, requireBusinessOwner, validate.
export function createOwnerHoursRouter(
  controller: OwnerHoursController,
  { requireAuth, requireOwnerRole, requireBusinessOwner }: OwnerBusinessesMiddlewares,
): Router {
  const router = Router();
  const owner = [
    requireAuth,
    requireOwnerRole,
    requireBusinessOwner,
    validate({ params: businessSlugParamsSchema }),
  ];

  router.get('/:slug/opening-hours', ...owner, controller.getSchedule);
  router.put(
    '/:slug/opening-hours',
    requireAuth,
    requireOwnerRole,
    requireBusinessOwner,
    validate({ params: businessSlugParamsSchema, body: updateOpeningHoursBodySchema }),
    controller.saveSchedule,
  );
  router.get('/:slug/status', ...owner, controller.getStatus);
  router.put('/:slug/closed-today', ...owner, controller.markClosedToday);
  router.delete('/:slug/closed-today', ...owner, controller.clearClosedToday);
  router.put('/:slug/pause', ...owner, controller.pause);
  router.delete('/:slug/pause', ...owner, controller.resume);

  return router;
}
