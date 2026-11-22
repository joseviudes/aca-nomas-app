import { ApiError } from '../../../shared/api/api-error';

// Traduce el error a un mensaje para el usuario según `error.code`, nunca usando `error.message` (D-30).
export function getRegisterErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'EMAIL_TAKEN':
        return 'Ya existe una cuenta registrada con ese correo electrónico.';
      case 'VALIDATION_ERROR':
        return 'Revisá los datos ingresados: el correo debe ser válido y la contraseña tener entre 8 y 72 caracteres.';
      case 'NETWORK_ERROR':
        return 'No se pudo conectar con el servidor. Verificá tu conexión e intentá de nuevo.';
    }
  }

  return 'No pudimos crear tu cuenta en este momento. Intentá de nuevo en unos minutos.';
}
