import { describe, expect, it } from 'vitest';
import {
  registerFormSchema,
  registerResponseSchema,
} from '../../../../../src/modules/auth/schemas/auth.schema';

describe('registerFormSchema', () => {
  it('valida datos correctos y pasa el email a minúsculas sin espacios', () => {
    const result = registerFormSchema.parse({
      email: '  Duena@Ejemplo.com ',
      password: 'una-clave-segura',
    });

    expect(result).toEqual({
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });
  });

  it('rechaza un email vacío o con formato inválido con mensaje en español', () => {
    const empty = registerFormSchema.safeParse({ email: '   ', password: 'una-clave-segura' });
    const invalid = registerFormSchema.safeParse({
      email: 'correo-invalido',
      password: 'una-clave-segura',
    });

    expect(empty.success).toBe(false);
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.message).toContain('correo');
    }
  });

  it('rechaza una contraseña de menos de 8 caracteres', () => {
    const result = registerFormSchema.safeParse({
      email: 'duena@ejemplo.com',
      password: '1234567',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('8 caracteres');
    }
  });

  it('rechaza una contraseña de más de 72 caracteres', () => {
    const result = registerFormSchema.safeParse({
      email: 'duena@ejemplo.com',
      password: 'a'.repeat(73),
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('72 caracteres');
    }
  });
});

describe('registerResponseSchema', () => {
  it('acepta una respuesta con id y email válidos', () => {
    expect(
      registerResponseSchema.parse({
        id: 'b3f1c2d4-0000-4000-8000-000000000000',
        email: 'duena@ejemplo.com',
      }),
    ).toEqual({
      id: 'b3f1c2d4-0000-4000-8000-000000000000',
      email: 'duena@ejemplo.com',
    });
  });
});
