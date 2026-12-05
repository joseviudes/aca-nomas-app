import type { RequestHandler } from 'express';
import { UnauthorizedError } from '../errors/http-errors.js';
import type { SessionCookie } from '../http/session-cookie.js';
import type { AuthenticatedUser, TokenService } from '../ports/token.service.js';

// Después de requireAuth, la request trae al usuario de la sesión.
declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser;
  }
}

// Exige sesión en los endpoints del panel (US-14): sin cookie, con un token alterado o vencido,
// responde 401 UNAUTHORIZED sin distinguir el motivo. Si pasa, deja al usuario en `req.user`.
export function createRequireAuth(
  sessionCookie: SessionCookie,
  tokens: TokenService,
): RequestHandler {
  return (req, _res, next) => {
    const token = sessionCookie.read(req);
    const user = token ? tokens.verify(token) : null;
    if (!user) {
      next(new UnauthorizedError());
      return;
    }

    req.user = user;
    next();
  };
}
