import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error.js';
import { toErrorBody } from '../errors/error-response.js';

function isInvalidJson(err: unknown): boolean {
  return err instanceof SyntaxError && 'type' in err && err.type === 'entity.parse.failed';
}

// Detecta violaciones de restricción única de Prisma (P2002) sin acoplarse a la clase interna del cliente.
function isPrismaUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: unknown }).code === 'P2002'
  );
}

// Único lugar que arma respuestas de error. Express 5 trae acá también los errores de funciones async.
// Los cuatro parámetros son obligatorios: así Express lo reconoce como manejador de errores.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    // Un AppError 5xx es un dato o una configuración rota del servidor: hay que verlo en el log.
    if (err.statusCode >= 500) console.error(err);
    res.status(err.statusCode).json(toErrorBody(err.code, err.message, err.details));
    return;
  }

  if (isInvalidJson(err)) {
    res.status(400).json(toErrorBody('INVALID_JSON', 'El cuerpo no es un JSON válido'));
    return;
  }

  if (isPrismaUniqueConstraintError(err)) {
    res.status(409).json(toErrorBody('CONFLICT', 'Ya existe un registro con esos datos.'));
    return;
  }

  // Un error inesperado se registra completo, pero al cliente no se le muestra el detalle.
  console.error(err);
  res.status(500).json(toErrorBody('INTERNAL_ERROR', 'Error interno del servidor'));
};
