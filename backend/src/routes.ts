import { Router, type RequestHandler } from 'express';
import swaggerUi from 'swagger-ui-express';
import { container } from './container.js';
import type { AuthController } from './modules/auth/controllers/auth.controller.js';
import { createAuthRouter } from './modules/auth/routes/auth.routes.js';
import type { AdminBusinessController } from './modules/businesses/controllers/admin-business.controller.js';
import type { BusinessController } from './modules/businesses/controllers/business.controller.js';
import type { OwnerBusinessController } from './modules/businesses/controllers/owner-business.controller.js';
import type { OwnerHoursController } from './modules/businesses/controllers/owner-hours.controller.js';
import type { OwnerPhotoController } from './modules/businesses/controllers/owner-photo.controller.js';
import { createAdminBusinessesRouter } from './modules/businesses/routes/admin-businesses.routes.js';
import { createBusinessesRouter } from './modules/businesses/routes/businesses.routes.js';
import { createCategoriesRouter } from './modules/businesses/routes/categories.routes.js';
import {
  createMeRouter,
  createOwnerBusinessesRouter,
} from './modules/businesses/routes/owner-businesses.routes.js';
import { createOwnerHoursRouter } from './modules/businesses/routes/owner-hours.routes.js';
import { createOwnerPhotoRouter } from './modules/businesses/routes/owner-photo.routes.js';
import type { FavoriteController } from './modules/favorites/controllers/favorite.controller.js';
import { createFavoritesRouter } from './modules/favorites/routes/favorites.routes.js';
import type { LocalityController } from './modules/localities/controllers/locality.controller.js';
import { createLocalitiesRouter } from './modules/localities/routes/localities.routes.js';
import type { ReviewController } from './modules/reviews/controllers/review.controller.js';
import { createReviewsRouter } from './modules/reviews/routes/reviews.routes.js';
import { createOpenApiDocument } from './openapi.js';

export interface ApiRouterOptions {
  // Swagger UI en /api/docs y la especificación en /api/openapi.json (D-34).
  apiDocs: boolean;
  // Los arma container.ts. Son opcionales para poder armar la app en pruebas que no usan la base.
  authController?: AuthController;
  adminBusinessController?: AdminBusinessController;
  businessController?: BusinessController;
  ownerBusinessController?: OwnerBusinessController;
  ownerHoursController?: OwnerHoursController;
  ownerPhotoController?: OwnerPhotoController;
  localityController?: LocalityController;
  favoriteController?: FavoriteController;
  reviewController?: ReviewController;
  requireAuth?: RequestHandler;
  requireOwnerRole?: RequestHandler;
  requireAdminRole?: RequestHandler;
  requireBusinessOwner?: RequestHandler;
  loginRateLimit?: RequestHandler;
  registerRateLimit?: RequestHandler;
}

// Registro central de rutas (D-23): cada módulo suma su router acá y app.ts lo monta bajo /api.
export function createApiRouter({
  apiDocs,
  authController = container.authController,
  adminBusinessController = container.adminBusinessController,
  businessController = container.businessController,
  ownerBusinessController = container.ownerBusinessController,
  ownerHoursController = container.ownerHoursController,
  ownerPhotoController = container.ownerPhotoController,
  localityController = container.localityController,
  favoriteController = container.favoriteController,
  reviewController = container.reviewController,
  requireAuth = container.requireAuth,
  requireOwnerRole = container.requireOwnerRole,
  requireAdminRole = container.requireAdminRole,
  requireBusinessOwner = container.requireBusinessOwner,
  loginRateLimit = container.loginRateLimit,
  registerRateLimit = container.registerRateLimit,
}: ApiRouterOptions): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  router.use(
    '/auth',
    createAuthRouter(authController, { requireAuth, loginRateLimit, registerRateLimit }),
  );
  router.use(
    '/admin/businesses',
    createAdminBusinessesRouter(adminBusinessController, { requireAuth, requireAdminRole }),
  );
  router.use('/businesses', createBusinessesRouter(businessController));
  router.use(
    '/businesses',
    createOwnerBusinessesRouter(ownerBusinessController, {
      requireAuth,
      requireOwnerRole,
      requireBusinessOwner,
    }),
  );
  router.use(
    '/businesses',
    createOwnerHoursRouter(ownerHoursController, {
      requireAuth,
      requireOwnerRole,
      requireBusinessOwner,
    }),
  );
  router.use(
    '/businesses',
    createOwnerPhotoRouter(ownerPhotoController, {
      requireAuth,
      requireOwnerRole,
      requireBusinessOwner,
    }),
  );
  router.use('/businesses', createReviewsRouter(reviewController, { requireAuth }));
  router.use('/me', createMeRouter(ownerBusinessController, { requireAuth, requireOwnerRole }));
  router.use('/favorites', createFavoritesRouter(favoriteController, { requireAuth }));
  router.use('/categories', createCategoriesRouter(container.categoryController));
  router.use('/localities', createLocalitiesRouter(localityController));

  if (apiDocs) {
    // Se arma una sola vez al levantar el servidor, no en cada request.
    const document = createOpenApiDocument();
    router.get('/openapi.json', (_req, res) => {
      res.json(document);
    });
    router.use(
      '/docs',
      swaggerUi.serve,
      swaggerUi.setup(document, { customSiteTitle: 'AcáNomás API' }),
    );
  }

  return router;
}
