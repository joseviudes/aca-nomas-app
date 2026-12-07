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

  it('acepta role owner o customer y rechaza admin', () => {
    expect(
      registerBodySchema.parse({
        email: 'cliente@ejemplo.com',
        password: 'una-clave-segura',
        role: 'customer',
      }).role,
    ).toBe('customer');
    expect(
      registerBodySchema.parse({
        email: 'duena@ejemplo.com',
        password: 'una-clave-segura',
        role: 'owner',
      }).role,
    ).toBe('owner');
    expect(
      registerBodySchema.safeParse({
        email: 'admin@ejemplo.com',
        password: 'una-clave-segura',
        role: 'admin',
      }).success,
    ).toBe(false);
  });
});

describe('registerResponseSchema', () => {
  it('valida la respuesta pública con id, email y role', () => {
    expect(
      registerResponseSchema.parse({
        id: 'user-1',
        email: 'duena@ejemplo.com',
        role: 'owner',
      }),
    ).toEqual({
      id: 'user-1',
      email: 'duena@ejemplo.com',
      role: 'owner',
    });
  });
});
