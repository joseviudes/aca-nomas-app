import { describe, expect, it } from 'vitest';
import {
  registerBodySchema,
  registerResponseSchema,
} from '../../../src/modules/auth/schemas/auth.schema.js';

describe('registerBodySchema', () => {
  it('quita espacios alrededor y pasa el email a minúsculas', () => {
    const parsed = registerBodySchema.parse({
      email: '  Duena@Ejemplo.com  ',
      password: 'una-clave-segura',
    });

    expect(parsed.email).toBe('duena@ejemplo.com');
  });

  it('rechaza una contraseña de menos de 8 o más de 72 caracteres', () => {
    expect(
      registerBodySchema.safeParse({ email: 'duena@ejemplo.com', password: '1234567' }).success,
    ).toBe(false);
    expect(
      registerBodySchema.safeParse({
        email: 'duena@ejemplo.com',
        password: 'a'.repeat(73),
      }).success,
    ).toBe(false);
  });
});

describe('registerResponseSchema', () => {
  it('valida la respuesta pública con id y email', () => {
    expect(
      registerResponseSchema.parse({
        id: 'user-1',
        email: 'duena@ejemplo.com',
      }),
    ).toEqual({
      id: 'user-1',
      email: 'duena@ejemplo.com',
    });
  });
});
