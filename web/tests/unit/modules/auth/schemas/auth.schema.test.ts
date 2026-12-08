import { describe, expect, it } from 'vitest';
import {
  loginFormSchema,
  registerFormSchema,
  registerResponseSchema,
  sessionUserSchema,
} from '@/modules/auth/schemas/auth.schema';

describe('auth.schema', () => {
  it('normalizes email by trimming and lowercasing in loginFormSchema', () => {
    const result = loginFormSchema.parse({
      email: '  Vecino@Ejemplo.COM  ',
      password: '123',
    });

    expect(result).toEqual({
      email: 'vecino@ejemplo.com',
      password: '123',
    });
  });

  it('requires name (min 2 chars) and password (min 8 chars) in registerFormSchema', () => {
    expect(
      registerFormSchema.safeParse({
        name: 'A',
        email: 'vecino@ejemplo.com',
        password: 'password-segura',
      }).success,
    ).toBe(false);

    expect(
      registerFormSchema.safeParse({
        name: 'Lucía Gómez',
        email: 'vecino@ejemplo.com',
        password: 'short',
      }).success,
    ).toBe(false);

    expect(
      registerFormSchema.parse({
        name: '  Lucía Gómez  ',
        email: 'vecino@ejemplo.com',
        password: 'password-segura',
      }),
    ).toEqual({
      name: 'Lucía Gómez',
      email: 'vecino@ejemplo.com',
      password: 'password-segura',
    });
  });

  it('rejects passwords longer than 72 characters', () => {
    const tooLong = 'a'.repeat(73);
    expect(loginFormSchema.safeParse({ email: 'a@b.com', password: tooLong }).success).toBe(false);
    expect(
      registerFormSchema.safeParse({ name: 'Lucía', email: 'a@b.com', password: tooLong }).success,
    ).toBe(false);
  });

  it('validates sessionUserSchema and registerResponseSchema with name default null and USER_ROLES', () => {
    const userWithName = {
      id: 'u1',
      name: 'Lucía Gómez',
      email: 'vecino@ejemplo.com',
      role: 'customer',
    };
    expect(sessionUserSchema.parse(userWithName)).toEqual(userWithName);
    expect(registerResponseSchema.parse(userWithName)).toEqual(userWithName);

    const legacyUser = { id: 'u2', email: 'legacy@ejemplo.com', role: 'customer' };
    expect(sessionUserSchema.parse(legacyUser)).toEqual({ ...legacyUser, name: null });
    expect(registerResponseSchema.parse(legacyUser)).toEqual({ ...legacyUser, name: null });

    expect(sessionUserSchema.safeParse({ ...userWithName, role: 'unknown' }).success).toBe(false);
  });
});
