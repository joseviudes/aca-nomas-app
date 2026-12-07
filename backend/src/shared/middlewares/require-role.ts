import type { RequestHandler } from 'express';
import type { UserRole } from '../contract/constants.js';
import { ForbiddenError, UnauthorizedError } from '../errors/http-errors.js';

// Exige que la sesión pertenezca a alguno de los roles permitidos. Va siempre después de requireAuth.
export function createRequireRole(...allowedRoles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ForbiddenError('No tenés permiso para esta acción'));
      return;
    }

    next();
  };
}
