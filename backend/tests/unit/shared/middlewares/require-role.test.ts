import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { ForbiddenError, UnauthorizedError } from '../../../../src/shared/errors/http-errors.js';
import { createRequireRole } from '../../../../src/shared/middlewares/require-role.js';

function runMiddleware(role?: 'owner' | 'admin' | 'customer') {
  const middleware = createRequireRole('owner', 'admin');
  const req = (role ? { user: { id: 'user-1', role } } : {}) as Request;
  const res = {} as Response;
  const next = vi.fn();

  middleware(req, res, next);
  return next;
}

describe('createRequireRole', () => {
  it('calls next with 401 UNAUTHORIZED when req.user is missing', () => {
    const next = runMiddleware();

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0]?.[0];
    expect(error).toBeInstanceOf(UnauthorizedError);
    expect(error).toMatchObject({ statusCode: 401, code: 'UNAUTHORIZED' });
  });

  it('calls next with 403 FORBIDDEN when the role is not allowed', () => {
    const next = runMiddleware('customer');

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0]?.[0];
    expect(error).toBeInstanceOf(ForbiddenError);
    expect(error).toMatchObject({ statusCode: 403, code: 'FORBIDDEN' });
  });

  it.each(['owner', 'admin'] as const)('allows requests with role %s', (role) => {
    const next = runMiddleware(role);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });
});
