import { describe, expect, it } from 'vitest';
import {
  loginFormSchema,
  registerFormSchema,
  registerResponseSchema,
  sessionUserSchema,
} from '../../../../../src/modules/auth/schemas/auth.schema';

describe('registerFormSchema', () => {
  it('validates registration data, trims name, and normalizes email', () => {
    const result = registerFormSchema.parse({
      name: '  María López  ',
      email: '  Duena@Ejemplo.com ',
      password: 'una-clave-segura',
    });

    expect(result).toEqual({
      name: 'María López',
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });
  });

  it('rejects empty, too short, or too long names', () => {
    const empty = registerFormSchema.safeParse({
      name: '   ',
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });
    const tooShort = registerFormSchema.safeParse({
      name: 'A',
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });
    const tooLong = registerFormSchema.safeParse({
      name: 'a'.repeat(81),
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });

    expect(empty.success).toBe(false);
    expect(tooShort.success).toBe(false);
    expect(tooLong.success).toBe(false);
    if (!empty.success) {
      expect(empty.error.issues[0]?.message).toBe('Ingresá tu nombre');
    }
    if (!tooLong.success) {
      expect(tooLong.error.issues[0]?.message).toContain('80 caracteres');
    }
  });

  it('rejects empty or invalid email with a Spanish error message', () => {
    const empty = registerFormSchema.safeParse({
      name: 'María López',
      email: '   ',
      password: 'una-clave-segura',
    });
    const invalid = registerFormSchema.safeParse({
      name: 'María López',
      email: 'correo-invalido',
      password: 'una-clave-segura',
    });

    expect(empty.success).toBe(false);
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.message).toContain('correo');
    }
  });

  it('rejects a password shorter than 8 characters', () => {
    const result = registerFormSchema.safeParse({
      name: 'María López',
      email: 'duena@ejemplo.com',
      password: '1234567',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('8 caracteres');
    }
  });

  it('rejects a password longer than 72 characters', () => {
    const result = registerFormSchema.safeParse({
      name: 'María López',
      email: 'duena@ejemplo.com',
      password: 'a'.repeat(73),
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('72 caracteres');
    }
  });
});

describe('loginFormSchema', () => {
  it('normalizes email and accepts short non-empty passwords', () => {
    const result = loginFormSchema.parse({
      email: '  Duena@Ejemplo.com ',
      password: 'abc',
    });

    expect(result).toEqual({
      email: 'duena@ejemplo.com',
      password: 'abc',
    });
  });

  it('rejects empty or invalid email', () => {
    expect(loginFormSchema.safeParse({ email: '  ', password: 'abc' }).success).toBe(false);
    expect(loginFormSchema.safeParse({ email: 'invalido', password: 'abc' }).success).toBe(false);
  });

  it('rejects empty password or password exceeding 72 characters', () => {
    const empty = loginFormSchema.safeParse({ email: 'duena@ejemplo.com', password: '' });
    const tooLong = loginFormSchema.safeParse({
      email: 'duena@ejemplo.com',
      password: 'a'.repeat(73),
    });

    expect(empty.success).toBe(false);
    expect(tooLong.success).toBe(false);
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

describe('sessionUserSchema', () => {
  it('accepts owner and admin roles with nullable name', () => {
    expect(
      sessionUserSchema.parse({
        id: 'b3f1c2d4-0000-4000-8000-000000000000',
        email: 'duena@ejemplo.com',
        name: 'María',
        role: 'owner',
      }),
    ).toEqual({
      id: 'b3f1c2d4-0000-4000-8000-000000000000',
      email: 'duena@ejemplo.com',
      name: 'María',
      role: 'owner',
    });

    expect(
      sessionUserSchema.parse({
        id: 'b3f1c2d4-0000-4000-8000-000000000001',
        email: 'admin@ejemplo.com',
        name: null,
        role: 'admin',
      }),
    ).toEqual({
      id: 'b3f1c2d4-0000-4000-8000-000000000001',
      email: 'admin@ejemplo.com',
      name: null,
      role: 'admin',
    });
  });

  it('rejects unknown roles or invalid email', () => {
    expect(
      sessionUserSchema.safeParse({
        id: '123',
        email: 'duena@ejemplo.com',
        name: null,
        role: 'guest',
      }).success,
    ).toBe(false);

    expect(
      sessionUserSchema.safeParse({
        id: '123',
        email: 'no-es-email',
        name: null,
        role: 'owner',
      }).success,
    ).toBe(false);
  });
});
