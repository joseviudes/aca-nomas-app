import { describe, expect, it } from 'vitest';
import {
  getLoginErrorMessage,
  getLogoutErrorMessage,
  getRegisterErrorMessage,
} from '../../../../../src/modules/auth/domain/auth-error-message';

describe('getRegisterErrorMessage', () => {
  it('traduce EMAIL_TAKEN a un mensaje claro en español', () => {
    expect(getRegisterErrorMessage('EMAIL_TAKEN')).toContain('Ya existe una cuenta');
  });

  it('traduce VALIDATION_ERROR a un mensaje para revisar los datos', () => {
    expect(getRegisterErrorMessage('VALIDATION_ERROR')).toContain('Revisá los datos');
  });

  it('traduce NETWORK_ERROR a un mensaje de problema de conexión', () => {
    expect(getRegisterErrorMessage('NETWORK_ERROR')).toContain('conectar con el servidor');
  });

  it('devuelve el mensaje genérico para un code desconocido o sin code', () => {
    expect(getRegisterErrorMessage('INTERNAL_ERROR')).toContain('No pudimos crear tu cuenta');
    expect(getRegisterErrorMessage(null)).toContain('No pudimos crear tu cuenta');
  });
});

describe('getLoginErrorMessage', () => {
  it('maps INVALID_CREDENTIALS to the generic credentials message', () => {
    expect(getLoginErrorMessage('INVALID_CREDENTIALS')).toBe(
      'El email o la contraseña no son correctos.',
    );
  });

  it('maps TOO_MANY_REQUESTS to the rate limit message', () => {
    expect(getLoginErrorMessage('TOO_MANY_REQUESTS')).toBe(
      'Demasiados intentos. Probá de nuevo en unos minutos.',
    );
  });

  it('maps VALIDATION_ERROR and NETWORK_ERROR to clear Spanish messages', () => {
    expect(getLoginErrorMessage('VALIDATION_ERROR')).toContain('Revisá los datos');
    expect(getLoginErrorMessage('NETWORK_ERROR')).toContain('conectar con el servidor');
  });

  it('returns the generic fallback for unknown or null codes', () => {
    expect(getLoginErrorMessage('INTERNAL_ERROR')).toContain('No pudimos iniciar sesión');
    expect(getLoginErrorMessage(null)).toContain('No pudimos iniciar sesión');
  });
});

describe('getLogoutErrorMessage', () => {
  it('maps NETWORK_ERROR to a connection error message', () => {
    expect(getLogoutErrorMessage('NETWORK_ERROR')).toContain('conectar con el servidor');
  });

  it('returns the generic fallback for unknown or null codes', () => {
    expect(getLogoutErrorMessage('INTERNAL_ERROR')).toContain('No pudimos cerrar tu sesión');
    expect(getLogoutErrorMessage(null)).toContain('No pudimos cerrar tu sesión');
  });
});
