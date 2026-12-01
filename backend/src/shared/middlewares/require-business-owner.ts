import type { RequestHandler } from 'express';
import { UnauthorizedError } from '../errors/http-errors.js';
import type { BusinessOwnership } from '../ports/business-ownership.js';

// Para las rutas `/businesses/:slug/...` del panel (US-14): el negocio tiene que ser del usuario de
// la sesión. Va después de requireAuth. Si el negocio es de otro dueño responde 403 FORBIDDEN, y si
// no existe, 404 BUSINESS_NOT_FOUND.
export function createRequireBusinessOwner(ownership: BusinessOwnership): RequestHandler {
  return async (req, _res, next) => {
    // Defensa: sin requireAuth antes no hay usuario, y eso es un 401, no un 403.
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }

    try {
      await ownership.assertOwner(String(req.params['slug']), req.user.id);
      next();
    } catch (error) {
      next(error);
    }
  };
}
