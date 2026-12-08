import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import jwt from 'jsonwebtoken';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../../src/app.js';
import { JwtTokenService } from '../../../src/infrastructure/auth/jwt-token.service.js';
import { AuthController } from '../../../src/modules/auth/controllers/auth.controller.js';
import { AuthService } from '../../../src/modules/auth/services/auth.service.js';
import { SessionCookie } from '../../../src/shared/http/session-cookie.js';
import { createLoginRateLimit } from '../../../src/shared/middlewares/login-rate-limit.js';
import { createRegisterRateLimit } from '../../../src/shared/middlewares/register-rate-limit.js';
import { createRequireAuth } from '../../../src/shared/middlewares/require-auth.js';
import { InMemoryUserRepository } from '../../support/in-memory-user.repository.js';

// Valores de prueba: no son secretos reales.
const SECRET = 'clave-de-prueba-de-al-menos-32-caracteres';
const SESSION_SECONDS = 60;

const account = { email: 'duena@ejemplo.com', password: 'una-clave-segura' };

interface ErrorBody {
  error: { code: string; message: string; details: unknown[] };
}

// Levanta la API real (rutas, validación, cookies, errores) con un repositorio en memoria, así las
// pruebas no necesitan PostgreSQL. Cada llamada arma su propio límite de intentos.
async function startApi(maxFailedAttempts = 1000, maxRegisterRequests = 1000) {
  const repository = new InMemoryUserRepository();
  const tokens = new JwtTokenService(SECRET, SESSION_SECONDS);
  const sessionCookie = new SessionCookie({
    secure: false,
    sameSite: 'lax',
    maxAgeMs: SESSION_SECONDS * 1000,
  });
  const authController = new AuthController(new AuthService(repository, tokens), sessionCookie);
  const server: Server = createApp({
    authController,
    requireAuth: createRequireAuth(sessionCookie, tokens),
    loginRateLimit: createLoginRateLimit({ windowMs: 60_000, maxFailedAttempts }),
    registerRateLimit: createRegisterRateLimit({
      windowMs: 60_000,
      maxRequests: maxRegisterRequests,
    }),
  }).listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  const post = (path: string, body?: unknown, cookie?: string) =>
    fetch(`${baseUrl}/api/auth${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  return {
    tokens,
    post,
    register: (body: unknown) => post('/register', body),
    login: (body: unknown) => post('/login', body),
    logout: (cookie?: string) => post('/logout', undefined, cookie),
    me: (cookie?: string) =>
      fetch(`${baseUrl}/api/auth/me`, { headers: cookie ? { Cookie: cookie } : {} }),
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

type Api = Awaited<ReturnType<typeof startApi>>;

// "session=<token>; Path=/; ..." → "session=<token>", lo que el navegador devuelve en cada request.
function sessionCookieOf(response: Response): string {
  const header = response.headers.getSetCookie().find((cookie) => cookie.startsWith('session='));
  if (!header) throw new Error('La respuesta no trajo la cookie de sesión');
  return header.split(';')[0] as string;
}

describe('POST /api/auth/register', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi();
  });

  afterEach(() => api.close());

  it('crea la cuenta de dueño (201) por defecto y devuelve id, email en minúsculas y role', async () => {
    const response = await api.register({
      email: '  Duena@Ejemplo.com  ',
      password: account.password,
    });
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(201);
    expect(body).toEqual({
      id: expect.any(String),
      email: account.email,
      name: null,
      role: 'owner',
    });
    expect(body).not.toHaveProperty('passwordHash');
  });

  it('crea una cuenta customer (201) con name cuando se envía role customer y name', async () => {
    const response = await api.register({
      email: 'cliente@ejemplo.com',
      password: account.password,
      name: '  Lucía Gómez  ',
      role: 'customer',
    });
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(201);
    expect(body).toEqual({
      id: expect.any(String),
      email: 'cliente@ejemplo.com',
      name: 'Lucía Gómez',
      role: 'customer',
    });
  });

  it('rechaza con 400 VALIDATION_ERROR el registro con role admin', async () => {
    const response = await api.register({
      email: 'admin@ejemplo.com',
      password: account.password,
      role: 'admin',
    });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });

  it('responde 400 VALIDATION_ERROR cuando los datos no son válidos', async () => {
    const response = await api.register({ email: 'no-es-un-email', password: 'corta' });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details.length).toBeGreaterThan(0);
  });

  it('responde 409 EMAIL_TAKEN cuando el email ya está registrado', async () => {
    await api.register(account);

    const duplicate = await api.register({ ...account, email: 'DUENA@ejemplo.com' });
    const body = (await duplicate.json()) as ErrorBody;

    expect(duplicate.status).toBe(409);
    expect(body.error.code).toBe('EMAIL_TAKEN');
  });
});

describe('POST /api/auth/login', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi();
    await api.register(account);
  });

  afterEach(() => api.close());

  it('inicia sesión (200) y devuelve id, email y rol, sin token ni hash en el cuerpo', async () => {
    const response = await api.login({ email: ' Duena@Ejemplo.com ', password: account.password });
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(body).toEqual({
      id: expect.any(String),
      email: account.email,
      name: null,
      role: 'owner',
    });
    expect(JSON.stringify(body)).not.toMatch(/token|hash|password/i);
  });

  it('deja el JWT en una cookie httpOnly con SameSite y la misma vida que la sesión', async () => {
    const response = await api.login(account);

    const header = response.headers.getSetCookie().find((c) => c.startsWith('session='));
    expect(header).toBeDefined();
    expect(header).toMatch(/;\s*HttpOnly/i);
    expect(header).toMatch(/;\s*SameSite=Lax/i);
    expect(header).toMatch(/;\s*Path=\//i);
    expect(header).toMatch(new RegExp(`;\\s*Max-Age=${SESSION_SECONDS}`, 'i'));
    // El token es un JWT (tres partes) que identifica a la cuenta.
    const token = (header as string).split(';')[0]?.slice('session='.length) as string;
    expect(token.split('.')).toHaveLength(3);
    expect(api.tokens.verify(token)).toEqual({ id: expect.any(String), role: 'owner' });
  });

  it('responde 401 INVALID_CREDENTIALS con una contraseña incorrecta, sin cookie', async () => {
    const response = await api.login({ ...account, password: 'otra-clave-distinta' });
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('INVALID_CREDENTIALS');
    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it('responde igual con un email que no existe: no se sabe qué emails tienen cuenta', async () => {
    const wrongPassword = await api.login({ ...account, password: 'otra-clave-distinta' });
    const unknownEmail = await api.login({
      email: 'nadie@ejemplo.com',
      password: account.password,
    });

    expect(unknownEmail.status).toBe(wrongPassword.status);
    expect(await unknownEmail.json()).toEqual(await wrongPassword.json());
    expect(unknownEmail.headers.getSetCookie()).toEqual([]);
  });

  it.each([
    ['sin email', { password: account.password }],
    ['con un email inválido', { email: 'no-es-un-email', password: account.password }],
    ['sin contraseña', { email: account.email }],
    ['con la contraseña vacía', { email: account.email, password: '' }],
  ])('responde 400 VALIDATION_ERROR %s', async (_caso, body) => {
    const response = await api.login(body);
    const result = (await response.json()) as ErrorBody;

    expect(response.status).toBe(400);
    expect(result.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/auth/me', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi();
    await api.register(account);
  });

  afterEach(() => api.close());

  it('devuelve la cuenta de la sesión abierta', async () => {
    const cookie = sessionCookieOf(await api.login(account));

    const response = await api.me(cookie);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      id: expect.any(String),
      email: account.email,
      name: null,
      role: 'owner',
    });
  });

  it('responde 401 UNAUTHORIZED sin cookie', async () => {
    const response = await api.me();
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('UNAUTHORIZED');
  });

  it('responde 401 con una cookie que no es un JWT válido', async () => {
    const response = await api.me('session=cualquier-cosa');

    expect(response.status).toBe(401);
  });

  it('responde 401 con una sesión vencida', async () => {
    const { id } = api.tokens.verify(sessionCookieOf(await api.login(account)).slice(8)) ?? {};
    const expired = jwt.sign({ role: 'owner' }, SECRET, { subject: id, expiresIn: -10 });

    const response = await api.me(`session=${expired}`);
    const body = (await response.json()) as ErrorBody;

    expect(response.status).toBe(401);
    expect(body.error.code).toBe('UNAUTHORIZED');
  });

  it('responde 401 si el token es válido pero la cuenta ya no existe', async () => {
    const ghost = api.tokens.sign({ id: 'cuenta-borrada', role: 'owner' });

    const response = await api.me(`session=${ghost}`);

    expect(response.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi();
    await api.register(account);
  });

  afterEach(() => api.close());

  it('responde 204 y borra la cookie con los mismos atributos con que se creó', async () => {
    const cookie = sessionCookieOf(await api.login(account));

    const response = await api.logout(cookie);

    expect(response.status).toBe(204);
    const header = response.headers.getSetCookie().find((c) => c.startsWith('session='));
    expect(header).toMatch(/^session=;/);
    expect(header).toMatch(/Expires=Thu, 01 Jan 1970/i);
    expect(header).toMatch(/;\s*HttpOnly/i);
    expect(header).toMatch(/;\s*SameSite=Lax/i);
    expect(header).toMatch(/;\s*Path=\//i);
  });

  it('también responde 204 si no había sesión', async () => {
    const response = await api.logout();

    expect(response.status).toBe(204);
  });
});

describe('límite de intentos de POST /api/auth/login', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi(3);
    await api.register(account);
  });

  afterEach(() => api.close());

  it('responde 429 TOO_MANY_REQUESTS al pasarse de intentos fallidos, con el formato común', async () => {
    const wrong = { ...account, password: 'otra-clave-distinta' };
    for (let attempt = 0; attempt < 3; attempt += 1) {
      expect((await api.login(wrong)).status).toBe(401);
    }

    const blocked = await api.login(wrong);
    const body = (await blocked.json()) as ErrorBody;

    expect(blocked.status).toBe(429);
    expect(body.error.code).toBe('TOO_MANY_REQUESTS');
    expect(body.error.details).toEqual([]);
    expect(blocked.headers.get('retry-after')).not.toBeNull();
  });

  it('con el límite alcanzado, ni la contraseña correcta inicia sesión', async () => {
    const wrong = { ...account, password: 'otra-clave-distinta' };
    for (let attempt = 0; attempt < 3; attempt += 1) await api.login(wrong);

    const response = await api.login(account);

    expect(response.status).toBe(429);
    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it('los inicios de sesión correctos no gastan intentos', async () => {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      expect((await api.login(account)).status).toBe(200);
    }
  });
});

describe('POST /api/auth/register rate limit', () => {
  let api: Api;

  beforeEach(async () => {
    api = await startApi(1000, 3);
  });

  afterEach(() => api.close());

  it('returns 429 RATE_LIMITED when exceeding max register requests per IP', async () => {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const response = await api.register({
        email: `user-${attempt}@ejemplo.com`,
        password: account.password,
      });
      expect(response.status).toBe(201);
    }

    const blocked = await api.register({
      email: 'user-blocked@ejemplo.com',
      password: account.password,
    });
    const body = (await blocked.json()) as ErrorBody;

    expect(blocked.status).toBe(429);
    expect(body.error.code).toBe('RATE_LIMITED');
    expect(body.error.message).toBe(
      'Demasiados intentos de registro. Intenta de nuevo en unos minutos.',
    );
    expect(body.error.details).toEqual([]);
    expect(blocked.headers.get('retry-after')).not.toBeNull();
  });
});

describe('encabezados de seguridad', () => {
  it('la API responde con los encabezados de Helmet', async () => {
    const api = await startApi();
    try {
      const response = await api.me();

      expect(response.headers.get('x-content-type-options')).toBe('nosniff');
      expect(response.headers.get('x-powered-by')).toBeNull();
    } finally {
      await api.close();
    }
  });
});
