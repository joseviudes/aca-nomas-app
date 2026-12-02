import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { UnauthorizedError } from '../../../../src/shared/errors/http-errors.js';
import { SessionCookie } from '../../../../src/shared/http/session-cookie.js';
import { createRequireAuth } from '../../../../src/shared/middlewares/require-auth.js';
import type { TokenService } from '../../../../src/shared/ports/token.service.js';

const sessionCookie = new SessionCookie({ secure: false, sameSite: 'lax', maxAgeMs: 1000 });

// Acepta un único token: el resto es inválido o vencido.
const tokens: TokenService = {
  sign: () => 'token-valido',
  verify: (token) => (token === 'token-valido' ? { id: 'user-1', role: 'owner' } : null),
};

function run(cookies: Record<string, string> | undefined) {
  const req = { cookies } as unknown as Request;
  const next = vi.fn();
  createRequireAuth(sessionCookie, tokens)(req, {} as Response, next);
  return { req, next };
}

describe('requireAuth', () => {
  it('deja pasar con una sesión válida y pone el usuario en req.user', () => {
    const { req, next } = run({ session: 'token-valido' });

    expect(req.user).toEqual({ id: 'user-1', role: 'owner' });
    expect(next).toHaveBeenCalledExactlyOnceWith();
  });

  it.each([
    ['no hay cookies', undefined],
    ['no hay cookie de sesión', { otra: 'cosa' }],
    ['la cookie está vacía', { session: '' }],
    ['el token es inválido o venció', { session: 'token-vencido' }],
  ])('responde 401 UNAUTHORIZED si %s', (_caso, cookies) => {
    const { req, next } = run(cookies);

    expect(req.user).toBeUndefined();
    const error = next.mock.calls[0]?.[0] as UnauthorizedError;
    expect(error).toBeInstanceOf(UnauthorizedError);
    expect(error).toMatchObject({ statusCode: 401, code: 'UNAUTHORIZED' });
  });
});
