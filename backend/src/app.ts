// Primero, para que todo esquema, incluido el de env, valide con los mensajes en español.
import './config/zod.js';
import cookieParser from 'cookie-parser';
import express, { type Express, type RequestHandler } from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import type { AuthController } from './modules/auth/controllers/auth.controller.js';
import type { AdminBusinessController } from './modules/businesses/controllers/admin-business.controller.js';
import type { BusinessController } from './modules/businesses/controllers/business.controller.js';
import type { OwnerBusinessController } from './modules/businesses/controllers/owner-business.controller.js';
import type { OwnerHoursController } from './modules/businesses/controllers/owner-hours.controller.js';
import type { OwnerPhotoController } from './modules/businesses/controllers/owner-photo.controller.js';
import type { FavoriteController } from './modules/favorites/controllers/favorite.controller.js';
import type { LocalityController } from './modules/localities/controllers/locality.controller.js';
import type { ReviewController } from './modules/reviews/controllers/review.controller.js';
import { createApiRouter } from './routes.js';
import { createCors } from './shared/middlewares/cors.js';
import { errorHandler } from './shared/middlewares/error-handler.js';
import { notFound } from './shared/middlewares/not-found.js';
import { requestLogger } from './shared/middlewares/request-logger.js';

export interface AppOptions {
  // Swagger UI y /api/openapi.json. Por defecto, en todos los entornos menos producción (D-34).
  apiDocs?: boolean;
  // Cantidad de proxies inversos delante de la API (0 desactiva trust proxy).
  trustProxy?: number;
  // Los arma container.ts (D-06). Sin ellos, la app arranca sin esas rutas (por ejemplo, en pruebas).
  authController?: AuthController;
  adminBusinessController?: AdminBusinessController;
  businessController?: BusinessController;
  ownerBusinessController?: OwnerBusinessController;
  ownerHoursController?: OwnerHoursController;
  ownerPhotoController?: OwnerPhotoController;
  localityController?: LocalityController;
  favoriteController?: FavoriteController;
  reviewController?: ReviewController;
  // Carpeta de fotos del driver local (D-14): se sirve en /uploads. Con Supabase no se pasa.
  localUploads?: { directory: string } | undefined;
  requireAuth?: RequestHandler;
  requireOwnerRole?: RequestHandler;
  requireAdminRole?: RequestHandler;
  requireBusinessOwner?: RequestHandler;
  loginRateLimit?: RequestHandler;
  registerRateLimit?: RequestHandler;
}

export function createApp({
  apiDocs = env.NODE_ENV !== 'production',
  trustProxy = env.TRUST_PROXY,
  authController,
  adminBusinessController,
  businessController,
  ownerBusinessController,
  ownerHoursController,
  ownerPhotoController,
  localityController,
  favoriteController,
  reviewController,
  localUploads,
  requireAuth,
  requireOwnerRole,
  requireAdminRole,
  requireBusinessOwner,
  loginRateLimit,
  registerRateLimit,
}: AppOptions = {}): Express {
  const app = express();

  if (trustProxy > 0) {
    app.set('trust proxy', trustProxy);
  }

  app.use(requestLogger);
  // Encabezados de seguridad (D-10). Con Swagger activo se desactiva la política de contenido, porque
  // Swagger UI carga recursos propios que bloquearía; en producción, donde no hay Swagger, queda activa.
  app.use(helmet({ contentSecurityPolicy: apiDocs ? false : undefined }));
  // Antes de las rutas: responde las preflight (OPTIONS) sin que lleguen al 404.
  app.use(createCors(env.CORS_ORIGINS));
  // Las fotos del driver local. helmet manda Cross-Origin-Resource-Policy: same-origin, y entonces
  // la web (3001) y el panel (3002) no podrían mostrar una imagen que viene de la API (3000).
  if (localUploads) {
    app.use(
      '/uploads',
      express.static(localUploads.directory, {
        index: false,
        setHeaders: (res) => res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'),
      }),
    );
  }
  app.use(express.json());
  // Lee la cookie de sesión (D-10) y la deja en req.cookies.
  app.use(cookieParser());

  // Quien abre localhost:3000 en el navegador busca Swagger: lo lleva a /api/docs. Solo donde
  // Swagger está activo; en producción, `/` sigue siendo un 404 como cualquier otra ruta.
  if (apiDocs) {
    app.get('/', (_req, res) => {
      res.redirect('/api/docs/');
    });
  }

  app.use(
    '/api',
    createApiRouter({
      apiDocs,
      authController,
      adminBusinessController,
      businessController,
      ownerBusinessController,
      ownerHoursController,
      ownerPhotoController,
      localityController,
      favoriteController,
      reviewController,
      requireAuth,
      requireOwnerRole,
      requireAdminRole,
      requireBusinessOwner,
      loginRateLimit,
      registerRateLimit,
    }),
  );

  // Siempre al final: primero el 404 y después el manejador de errores.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
