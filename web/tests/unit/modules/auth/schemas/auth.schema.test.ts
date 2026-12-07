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

  it('requires at least 8 characters for password in registerFormSchema', () => {
    const shortResult = registerFormSchema.safeParse({
      email: 'vecino@ejemplo.com',
      password: 'short',
    });
    expect(shortResult.success).toBe(false);

    const validResult = registerFormSchema.safeParse({
      email: 'vecino@ejemplo.com',
      password: 'password-segura',
    });
    expect(validResult.success).toBe(true);
  });

  it('rejects passwords longer than 72 characters', () => {
    const tooLong = 'a'.repeat(73);
    expect(loginFormSchema.safeParse({ email: 'a@b.com', password: tooLong }).success).toBe(false);
    expect(registerFormSchema.safeParse({ email: 'a@b.com', password: tooLong }).success).toBe(
      false,
    );
  });

  it('validates sessionUserSchema and registerResponseSchema with USER_ROLES', () => {
    const user = { id: 'u1', email: 'vecino@ejemplo.com', role: 'customer' };
    expect(sessionUserSchema.parse(user)).toEqual(user);
    expect(registerResponseSchema.parse(user)).toEqual(user);

    expect(sessionUserSchema.safeParse({ ...user, role: 'unknown' }).success).toBe(false);
  });
});
