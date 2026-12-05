// Traduce el code del error a un mensaje para el usuario, nunca usando `error.message` (D-30).
// Recibe solo el code: el hook decide si el error es un ApiError, así esta función queda pura.
// Con null (un error que no vino del http-client) o un code desconocido, da el mensaje genérico.
export function getRegisterErrorMessage(code: string | null): string {
  switch (code) {
    case 'EMAIL_TAKEN':
      return 'Ya existe una cuenta registrada con ese correo electrónico.';
    case 'VALIDATION_ERROR':
      return 'Revisá los datos ingresados: el correo debe ser válido y la contraseña tener entre 8 y 72 caracteres.';
    case 'NETWORK_ERROR':
      return 'No se pudo conectar con el servidor. Verificá tu conexión e intentá de nuevo.';
    default:
      return 'No pudimos crear tu cuenta en este momento. Intentá de nuevo en unos minutos.';
  }
}

export function getLoginErrorMessage(code: string | null): string {
  switch (code) {
    case 'INVALID_CREDENTIALS':
      return 'El email o la contraseña no son correctos.';
    case 'TOO_MANY_REQUESTS':
      return 'Demasiados intentos. Probá de nuevo en unos minutos.';
    case 'VALIDATION_ERROR':
      return 'Revisá los datos ingresados e intentá de nuevo.';
    case 'NETWORK_ERROR':
      return 'No se pudo conectar con el servidor. Verificá tu conexión e intentá de nuevo.';
    default:
      return 'No pudimos iniciar sesión en este momento. Intentá de nuevo en unos minutos.';
  }
}

export function getLogoutErrorMessage(code: string | null): string {
  switch (code) {
    case 'NETWORK_ERROR':
      return 'No se pudo conectar con el servidor. Verificá tu conexión e intentá de nuevo.';
    default:
      return 'No pudimos cerrar tu sesión en este momento. Intentá de nuevo.';
  }
}
