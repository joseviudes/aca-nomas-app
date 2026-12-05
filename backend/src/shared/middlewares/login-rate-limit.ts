import type { RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { TooManyRequestsError } from '../errors/http-errors.js';

export interface LoginRateLimitOptions {
  // Ventana en la que se cuentan los intentos fallidos.
  windowMs: number;
  // Intentos fallidos permitidos por IP dentro de la ventana. El siguiente recibe 429.
  maxFailedAttempts: number;
}

// Límite de intentos de login (D-10). Cuenta por IP solo los intentos que fallan (401 o 400): un
// login correcto no gasta intentos. Al pasarse responde 429 TOO_MANY_REQUESTS con el formato común
// y el encabezado Retry-After. El contador vive en memoria: se reinicia al reiniciar la API.
export function createLoginRateLimit({
  windowMs,
  maxFailedAttempts,
}: LoginRateLimitOptions): RequestHandler {
  return rateLimit({
    windowMs,
    limit: maxFailedAttempts,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new TooManyRequestsError());
    },
  });
}
