import { ConflictError, UnauthorizedError } from '../../../shared/errors/http-errors.js';

// 409 con un code estable: el frontend decide según `EMAIL_TAKEN`, nunca según el mensaje.
export class EmailTakenError extends ConflictError {
  constructor() {
    super('Ya existe una cuenta con ese email', 'EMAIL_TAKEN');
  }
}

// 401 del login. Es el mismo error y el mismo mensaje si el email no existe o si la contraseña no
// coincide: así nadie puede averiguar qué emails tienen cuenta (US-13).
export class InvalidCredentialsError extends UnauthorizedError {
  constructor() {
    super('El email o la contraseña no son correctos', 'INVALID_CREDENTIALS');
  }
}
