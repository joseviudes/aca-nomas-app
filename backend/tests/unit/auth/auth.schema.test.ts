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
  it('normaliza name recortando espacios, convierte vacío en null y rechaza caracteres de control', () => {
    expect(
      registerBodySchema.parse({
        email: 'cliente@ejemplo.com',
        password: 'una-clave-segura',
        name: '  Lucía Gómez  ',
      }).name,
    ).toBe('Lucía Gómez');
    expect(
      registerBodySchema.parse({
        email: 'cliente@ejemplo.com',
        password: 'una-clave-segura',
        name: '   ',
      }).name,
    ).toBeNull();
    expect(
      registerBodySchema.safeParse({
        email: 'cliente@ejemplo.com',
        password: 'una-clave-segura',
        name: 'Lucía\nGómez',
      }).success,
    ).toBe(false);
    expect(
      registerBodySchema.safeParse({
        email: 'cliente@ejemplo.com',
        password: 'una-clave-segura',
        name: 'a'.repeat(81),
      }).success,
    ).toBe(false);
  });
});

describe('registerResponseSchema', () => {
  it('valida la respuesta pública con id, email, name y role', () => {
    expect(
      registerResponseSchema.parse({
        id: 'user-1',
        email: 'duena@ejemplo.com',
        name: 'Lucía Gómez',
        role: 'owner',
      }),
    ).toEqual({
      id: 'user-1',
      email: 'duena@ejemplo.com',
      name: 'Lucía Gómez',
      role: 'owner',
    });
  });
});
