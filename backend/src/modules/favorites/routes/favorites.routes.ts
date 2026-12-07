import { Router, type RequestHandler } from 'express';
import { validate } from '../../../shared/middlewares/validate.js';
import { paginationQuerySchema } from '../../../shared/pagination/pagination.js';
import { businessSlugParamsSchema } from '../../businesses/schemas/business.schema.js';
import type { FavoriteController } from '../controllers/favorite.controller.js';
import { addFavoriteBodySchema } from '../schemas/favorite.schema.js';

export interface FavoritesMiddlewares {
  requireAuth: RequestHandler;
}

// Se monta en /favorites desde src/routes.ts (D-23). Documentado en favorites.openapi.ts (D-34).
export function createFavoritesRouter(
  controller: FavoriteController,
  { requireAuth }: FavoritesMiddlewares,
): Router {
  const router = Router();

  router.get('/', requireAuth, validate({ query: paginationQuerySchema }), controller.list);
  router.post('/', requireAuth, validate({ body: addFavoriteBodySchema }), controller.add);
  router.delete(
    '/:slug',
    requireAuth,
    validate({ params: businessSlugParamsSchema }),
    controller.remove,
  );

  return router;
}
