import { Router, type RequestHandler } from 'express';
import swaggerUi from 'swagger-ui-express';
import { container } from './container.js';
import type { AuthController } from './modules/auth/controllers/auth.controller.js';
import { createAuthRouter } from './modules/auth/routes/auth.routes.js';
import type { BusinessController } from './modules/businesses/controllers/business.controller.js';
import type { OwnerBusinessController } from './modules/businesses/controllers/owner-business.controller.js';
import type { OwnerHoursController } from './modules/businesses/controllers/owner-hours.controller.js';
import type { OwnerPhotoController } from './modules/businesses/controllers/owner-photo.controller.js';
import { createBusinessesRouter } from './modules/businesses/routes/businesses.routes.js';
import { createCategoriesRouter } from './modules/businesses/routes/categories.routes.js';
import {
  createMeRouter,
  createOwnerBusinessesRouter,
} from './modules/businesses/routes/owner-businesses.routes.js';
import { createOwnerHoursRouter } from './modules/businesses/routes/owner-hours.routes.js';
import { createOwnerPhotoRouter } from './modules/businesses/routes/owner-photo.routes.js';
import type { LocalityController } from './modules/localities/controllers/locality.controller.js';
import { createLocalitiesRouter } from './modules/localities/routes/localities.routes.js';
import { createOpenApiDocument } from './openapi.js';

export interface ApiRouterOptions {
  // Swagger UI en /api/docs y la especificación en /api/openapi.json (D-34).
  apiDocs: boolean;
  // Los arma container.ts. Son opcionales para poder armar la app en pruebas que no usan la base.
  authController?: AuthController;
  businessController?: BusinessController;
  ownerBusinessController?: OwnerBusinessController;
  ownerHoursController?: OwnerHoursController;
  ownerPhotoController?: OwnerPhotoController;
  localityController?: LocalityController;
  requireAuth?: RequestHandler;
  requireBusinessOwner?: RequestHandler;
  loginRateLimit?: RequestHandler;
}

// Registro central de rutas (D-23): cada módulo suma su router acá y app.ts lo monta bajo /api.
export function createApiRouter({
  apiDocs,
  authController = container.authController,
  businessController = container.businessController,
  ownerBusinessController = container.ownerBusinessController,
  ownerHoursController = container.ownerHoursController,
  ownerPhotoController = container.ownerPhotoController,
  localityController = container.localityController,
  requireAuth = container.requireAuth,
  requireBusinessOwner = container.requireBusinessOwner,
  loginRateLimit = container.loginRateLimit,
}: ApiRouterOptions): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  router.use('/auth', createAuthRouter(authController, { requireAuth, loginRateLimit }));
  router.use('/businesses', createBusinessesRouter(businessController));
  router.use(
    '/businesses',
    createOwnerBusinessesRouter(ownerBusinessController, { requireAuth, requireBusinessOwner }),
  );
  router.use(
    '/businesses',
    createOwnerHoursRouter(ownerHoursController, { requireAuth, requireBusinessOwner }),
  );
  router.use(
    '/businesses',
    createOwnerPhotoRouter(ownerPhotoController, { requireAuth, requireBusinessOwner }),
  );
  router.use('/me', createMeRouter(ownerBusinessController, { requireAuth }));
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
