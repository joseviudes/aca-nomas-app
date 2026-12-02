import type { Request, Response } from 'express';
import { describe, expect, it, vi } from 'vitest';
import { ForbiddenError, NotFoundError } from '../../../../src/shared/errors/http-errors.js';
import { createRequireBusinessOwner } from '../../../../src/shared/middlewares/require-business-owner.js';
import type { BusinessOwnership } from '../../../../src/shared/ports/business-ownership.js';

async function run(ownership: BusinessOwnership, user: Request['user']) {
  const req = { params: { slug: 'panaderia-la-espiga' }, user } as unknown as Request;
  const next = vi.fn();
  await createRequireBusinessOwner(ownership)(req, {} as Response, next);
  return next;
}

describe('requireBusinessOwner', () => {
  it('deja pasar si el servicio confirma que el negocio es del usuario', async () => {
    const assertOwner = vi.fn().mockResolvedValue(undefined);

    const next = await run({ assertOwner }, { id: 'user-1', role: 'owner' });

    expect(assertOwner).toHaveBeenCalledWith('panaderia-la-espiga', 'user-1');
    expect(next).toHaveBeenCalledExactlyOnceWith();
  });

  it('pasa el 403 del servicio cuando el negocio es de otro dueño', async () => {
    const forbidden = new ForbiddenError();

    const next = await run(
      { assertOwner: () => Promise.reject(forbidden) },
      { id: 'user-2', role: 'owner' },
    );

    expect(next).toHaveBeenCalledExactlyOnceWith(forbidden);
  });

  it('pasa el 404 del servicio cuando el negocio no existe', async () => {
    const notFound = new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND');

    const next = await run(
      { assertOwner: () => Promise.reject(notFound) },
      { id: 'user-1', role: 'owner' },
    );

    expect(next).toHaveBeenCalledExactlyOnceWith(notFound);
  });

  it('responde 401 si no hay usuario (faltó requireAuth antes) y no consulta al servicio', async () => {
    const assertOwner = vi.fn();

    const next = await run({ assertOwner }, undefined);

    expect(assertOwner).not.toHaveBeenCalled();
    expect(next.mock.calls[0]?.[0]).toMatchObject({ statusCode: 401, code: 'UNAUTHORIZED' });
  });
});
