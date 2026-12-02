import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import cookieParser from 'cookie-parser';
import express from 'express';
import jwt from 'jsonwebtoken';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { JwtTokenService } from '../../../src/infrastructure/auth/jwt-token.service.js';
import { ForbiddenError, NotFoundError } from '../../../src/shared/errors/http-errors.js';
import { SessionCookie } from '../../../src/shared/http/session-cookie.js';
import { errorHandler } from '../../../src/shared/middlewares/error-handler.js';
import { createRequireAuth } from '../../../src/shared/middlewares/require-auth.js';
import { createRequireBusinessOwner } from '../../../src/shared/middlewares/require-business-owner.js';
import type { BusinessOwnership } from '../../../src/shared/ports/business-ownership.js';

// Prueba el acceso al panel (US-14) con una ruta mínima armada igual que las reales: requireAuth y,
// después, requireBusinessOwner. Los negocios del panel todavía no tienen rutas propias.
const SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';

// Dos dueños, cada uno con su negocio.
const OWNERS = new Map([
  ['panaderia-la-espiga', 'user-1'],
  ['cafe-del-centro', 'user-2'],
]);

const ownership: BusinessOwnership = {
  assertOwner(slug, userId) {
    const ownerId = OWNERS.get(slug);
    if (ownerId === undefined) {
      return Promise.reject(new NotFoundError('No se encontró el negocio', 'BUSINESS_NOT_FOUND'));
    }
    if (ownerId !== userId) return Promise.reject(new ForbiddenError());
    return Promise.resolve();
  },
};

interface ErrorBody {
  error: { code: string };
}

describe('acceso al panel: sesión y dueño del negocio', () => {
  const tokens = new JwtTokenService(SECRET, 60);
  const sessionCookie = new SessionCookie({ secure: false, sameSite: 'lax', maxAgeMs: 60_000 });
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    const app = express();
    app.use(cookieParser());
    const requireAuth = createRequireAuth(sessionCookie, tokens);
    const requireBusinessOwner = createRequireBusinessOwner(ownership);
    app.get('/me/ping', requireAuth, (req, res) => {
      res.json({ userId: req.user?.id });
    });
    app.put('/businesses/:slug/pause', requireAuth, requireBusinessOwner, (req, res) => {
      res.json({ paused: req.params['slug'] });
    });
    app.use(errorHandler);

    server = app.listen(0);
    await new Promise<void>((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  const asUser = (id: string) => `session=${tokens.sign({ id, role: 'owner' })}`;

  function pause(slug: string, cookie?: string) {
    return fetch(`${baseUrl}/businesses/${slug}/pause`, {
      method: 'PUT',
      headers: cookie ? { Cookie: cookie } : {},
    });
  }

  it('responde 401 UNAUTHORIZED sin sesión', async () => {
    const response = await pause('panaderia-la-espiga');
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('UNAUTHORIZED');
  });

  it('responde 401 con una sesión vencida', async () => {
    const expired = jwt.sign({ role: 'owner' }, SECRET, { subject: 'user-1', expiresIn: -10 });

    const response = await pause('panaderia-la-espiga', `session=${expired}`);

    expect(response.status).toBe(401);
  });

  it('responde 401 con un token firmado con otra clave', async () => {
    const forged = jwt.sign({ role: 'owner' }, 'otra-clave-de-prueba-de-al-menos-32-caracteres', {
      subject: 'user-1',
      expiresIn: 60,
    });

    const response = await pause('panaderia-la-espiga', `session=${forged}`);

    expect(response.status).toBe(401);
  });

  it('responde 403 FORBIDDEN sobre el negocio de otro dueño', async () => {
    const response = await pause('cafe-del-centro', asUser('user-1'));
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(403);
    expect(body.error.code).toBe('FORBIDDEN');
  });

  it('deja pasar al dueño sobre su propio negocio', async () => {
    const response = await pause('panaderia-la-espiga', asUser('user-1'));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ paused: 'panaderia-la-espiga' });
  });

  it('responde 404 BUSINESS_NOT_FOUND si el negocio no existe', async () => {
    const response = await pause('no-existe', asUser('user-1'));
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(404);
    expect(body.error.code).toBe('BUSINESS_NOT_FOUND');
  });

  it('requireAuth solo deja pasar con una sesión válida', async () => {
    const without = await fetch(`${baseUrl}/me/ping`);
    const withSession = await fetch(`${baseUrl}/me/ping`, {
      headers: { Cookie: asUser('user-2') },
    });

    expect(without.status).toBe(401);
    expect(withSession.status).toBe(200);
    expect(await withSession.json()).toEqual({ userId: 'user-2' });
  });
});
