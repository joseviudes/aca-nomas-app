import { Router, type RequestHandler } from 'express';
import swaggerUi from 'swagger-ui-express';
import { container } from './container.js';
import type { AuthController } from './modules/auth/controllers/auth.controller.js';
import { createAuthRouter } from './modules/auth/routes/auth.routes.js';
import { createBusinessesRouter } from './modules/businesses/routes/businesses.routes.js';
import { createCategoriesRouter } from './modules/businesses/routes/categories.routes.js';
import { createOpenApiDocument } from './openapi.js';

export interface ApiRouterOptions {
  // Swagger UI en /api/docs y la especificación en /api/openapi.json (D-34).
  apiDocs: boolean;
  // Los arma container.ts. Son opcionales para poder armar la app en pruebas que no usan la base.
  authController?: AuthController;
  requireAuth?: RequestHandler;
  loginRateLimit?: RequestHandler;
}

// Registro central de rutas (D-23): cada módulo suma su router acá y app.ts lo monta bajo /api.
export function createApiRouter({
  apiDocs,
  authController = container.authController,
  requireAuth = container.requireAuth,
  loginRateLimit = container.loginRateLimit,
}: ApiRouterOptions): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  router.use('/auth', createAuthRouter(authController, { requireAuth, loginRateLimit }));
  router.use('/businesses', createBusinessesRouter(container.businessController));
  router.use('/categories', createCategoriesRouter(container.categoryController));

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
