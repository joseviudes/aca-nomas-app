import type { RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { TooManyRequestsError } from '../errors/http-errors.js';

export interface RegisterRateLimitOptions {
  // Ventana en la que se cuentan los intentos de registro.
  windowMs: number;
  // Máximo de solicitudes permitidas por IP dentro de la ventana. La siguiente recibe 429.
  maxRequests: number;
}

// Límite de solicitudes de registro por IP para evitar creación masiva de cuentas.
// Cuenta todas las solicitudes (exitosas y fallidas) y responde 429 RATE_LIMITED.
export function createRegisterRateLimit({
  windowMs,
  maxRequests,
}: RegisterRateLimitOptions): RequestHandler {
  return rateLimit({
    windowMs,
    limit: maxRequests,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(
        new TooManyRequestsError(
          'Demasiados intentos de registro. Intenta de nuevo en unos minutos.',
          'RATE_LIMITED',
        ),
      );
    },
  });
}
