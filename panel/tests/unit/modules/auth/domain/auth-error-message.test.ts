import { describe, expect, it } from 'vitest';
import { getRegisterErrorMessage } from '../../../../../src/modules/auth/domain/auth-error-message';
import { ApiError } from '../../../../../src/shared/api/api-error';

describe('getRegisterErrorMessage', () => {
  it('traduce EMAIL_TAKEN a un mensaje claro en español', () => {
    const error = new ApiError(409, 'EMAIL_TAKEN', 'Internal backend message');

    const message = getRegisterErrorMessage(error);

    expect(message).toContain('Ya existe una cuenta');
    expect(message).not.toContain('Internal backend message');
  });

  it('traduce VALIDATION_ERROR a un mensaje para revisar los datos', () => {
    const error = new ApiError(400, 'VALIDATION_ERROR', 'Validation failed');

    const message = getRegisterErrorMessage(error);

    expect(message).toContain('Revisá los datos');
    expect(message).not.toContain('Validation failed');
  });

  it('traduce NETWORK_ERROR a un mensaje de problema de conexión', () => {
    const error = ApiError.network();

    const message = getRegisterErrorMessage(error);

    expect(message).toContain('conectar con el servidor');
  });

  it('devuelve un mensaje genérico para otros códigos o errores desconocidos sin exponer el mensaje crudo', () => {
    const unknownApiError = new ApiError(500, 'INTERNAL_ERROR', 'Raw SQL error detail');
    const genericError = new Error('Unexpected runtime crash');

    expect(getRegisterErrorMessage(unknownApiError)).not.toContain('Raw SQL error detail');
    expect(getRegisterErrorMessage(genericError)).not.toContain('Unexpected runtime crash');
    expect(getRegisterErrorMessage(unknownApiError)).toContain('No pudimos crear tu cuenta');
  });
});
