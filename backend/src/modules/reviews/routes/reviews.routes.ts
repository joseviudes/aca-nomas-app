import { Router, type RequestHandler } from 'express';
import { validate } from '../../../shared/middlewares/validate.js';
import { paginationQuerySchema } from '../../../shared/pagination/pagination.js';
import { businessSlugParamsSchema } from '../../businesses/schemas/business.schema.js';
import type { ReviewController } from '../controllers/review.controller.js';
import { upsertReviewBodySchema } from '../schemas/review.schema.js';

export interface ReviewsMiddlewares {
  requireAuth: RequestHandler;
}

// Se monta en /businesses desde src/routes.ts (D-23). Documentado en reviews.openapi.ts (D-34).
export function createReviewsRouter(
  controller: ReviewController,
  { requireAuth }: ReviewsMiddlewares,
): Router {
  const router = Router();

  router.get(
    '/:slug/reviews',
    validate({ params: businessSlugParamsSchema, query: paginationQuerySchema }),
    controller.list,
  );

  router.get(
    '/:slug/reviews/me',
    requireAuth,
    validate({ params: businessSlugParamsSchema }),
    controller.getOwn,
  );

  router.put(
    '/:slug/reviews',
    requireAuth,
    validate({ params: businessSlugParamsSchema, body: upsertReviewBodySchema }),
    controller.upsert,
  );

  router.delete(
    '/:slug/reviews/me',
    requireAuth,
    validate({ params: businessSlugParamsSchema }),
    controller.removeOwn,
  );

  return router;
}
