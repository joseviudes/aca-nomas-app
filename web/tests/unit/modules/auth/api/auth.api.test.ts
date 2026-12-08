import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getCurrentSession,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
} from '@/modules/auth/api/auth.api';
import { ApiError } from '@/shared/api/api-error';

const API_URL = 'http://localhost:3000/api';

function mockFetch(response: Response | Error) {
  const fetchMock = vi.fn(() =>
    response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('auth.api', () => {
  it('requests the current session from /auth/me without cache', async () => {
    const user = {
      id: 'u1',
      name: 'Lucía Gómez',
      email: 'vecino@ejemplo.com',
      role: 'customer' as const,
    };
    const fetchMock = mockFetch(json(user));

    await expect(getCurrentSession()).resolves.toEqual(user);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/me`,
      expect.objectContaining({ method: 'GET', cache: 'no-store', credentials: 'include' }),
    );
  });

  it('logs in a customer via POST /auth/login', async () => {
    const user = {
      id: 'u1',
      name: 'Lucía Gómez',
      email: 'vecino@ejemplo.com',
      role: 'customer' as const,
    };
    const fetchMock = mockFetch(json(user));

    await expect(
      loginCustomer({ email: 'vecino@ejemplo.com', password: 'secret-password' }),
    ).resolves.toEqual(user);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/login`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'vecino@ejemplo.com', password: 'secret-password' }),
      }),
    );
  });

  it('registers explicitly with name and role customer', async () => {
    const created = {
      id: 'u2',
      name: 'Lucía Gómez',
      email: 'nuevo@ejemplo.com',
      role: 'customer' as const,
    };
    const fetchMock = mockFetch(json(created, 201));

    await expect(
      registerCustomer({
        name: 'Lucía Gómez',
        email: 'nuevo@ejemplo.com',
        password: 'una-clave-segura',
      }),
    ).resolves.toEqual(created);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/register`,
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          name: 'Lucía Gómez',
          email: 'nuevo@ejemplo.com',
          password: 'una-clave-segura',
          role: 'customer',
        }),
      }),
    );
  });

  it('logs out via POST /auth/logout', async () => {
    const fetchMock = mockFetch(new Response(null, { status: 204 }));

    await expect(logoutCustomer()).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/logout`,
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('surfaces INVALID_CREDENTIALS as ApiError', async () => {
    mockFetch(
      json(
        { error: { code: 'INVALID_CREDENTIALS', message: 'Credenciales inválidas', details: [] } },
        401,
      ),
    );

    const error = await loginCustomer({ email: 'a@b.com', password: 'bad' }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' });
  });
});
