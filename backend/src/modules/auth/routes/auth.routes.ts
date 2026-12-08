import { Router, type RequestHandler } from 'express';
import { validate } from '../../../shared/middlewares/validate.js';
import type { AuthController } from '../controllers/auth.controller.js';
import { loginBodySchema, registerBodySchema } from '../schemas/auth.schema.js';

export interface AuthRouterMiddlewares {
  // Limita los intentos de registro por IP. Va antes de validar: también cuenta cuerpos inválidos.
  registerRateLimit: RequestHandler;
  // Limita los intentos de login (D-10). Va antes de validar: también cuenta los cuerpos inválidos.
  loginRateLimit: RequestHandler;
  // Exige sesión: 401 si falta o venció.
  requireAuth: RequestHandler;
}

export function createAuthRouter(
  controller: AuthController,
  { registerRateLimit, loginRateLimit, requireAuth }: AuthRouterMiddlewares,
): Router {
  const router = Router();

  router.post(
    '/register',
    registerRateLimit,
    validate({ body: registerBodySchema }),
    controller.register,
  );
  router.post('/login', loginRateLimit, validate({ body: loginBodySchema }), controller.login);
  router.post('/logout', controller.logout);
  router.get('/me', requireAuth, controller.me);

  return router;
}
