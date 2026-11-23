import { describe, expect, it } from 'vitest';
import { getRegisterErrorMessage } from '../../../../../src/modules/auth/domain/auth-error-message';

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
