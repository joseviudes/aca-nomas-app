import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getCurrentSession,
  loginOwner,
  logoutOwner,
  registerOwner,
} from '../../../../../src/modules/auth/api/auth.api';
import {
  registerOwnerFixture,
  sessionUserFixture,
} from '../../../../../src/modules/auth/api/auth.fixtures';
import { ApiError } from '../../../../../src/shared/api/api-error';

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
});

describe('registerOwner', () => {
  it('sends POST /auth/register with name and returns the validated user', async () => {
    const fetchMock = mockFetch(json(registerOwnerFixture, 201));

    const result = await registerOwner({
      name: 'María López',
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });

    expect(result).toEqual(registerOwnerFixture);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/register`,
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({
          name: 'María López',
          email: 'duena@ejemplo.com',
          password: 'una-clave-segura',
        }),
      }),
    );
  });

  it('throws ApiError with EMAIL_TAKEN when the API responds 409', async () => {
    mockFetch(
      json(
        {
          error: {
            code: 'EMAIL_TAKEN',
            message: 'Ya existe una cuenta con ese email',
            details: [],
          },
        },
        409,
      ),
    );

    const error = await registerOwner({
      name: 'María López',
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 409,
      code: 'EMAIL_TAKEN',
    });
  });

  it('throws ApiError with INVALID_RESPONSE if the response does not match the schema', async () => {
    mockFetch(json({ id: '123', email: 'no-es-un-email' }, 201));

    const error = await registerOwner({
      name: 'María López',
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 201,
      code: 'INVALID_RESPONSE',
    });
  });
});

describe('loginOwner', () => {
  it('sends POST /auth/login and returns the validated session user', async () => {
    const fetchMock = mockFetch(json(sessionUserFixture, 200));

    const result = await loginOwner({
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    });

    expect(result).toEqual(sessionUserFixture);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/login`,
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({
          email: 'duena@ejemplo.com',
          password: 'una-clave-segura',
        }),
      }),
    );
  });

  it('throws ApiError with INVALID_CREDENTIALS on 401', async () => {
    mockFetch(
      json(
        {
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'El email o la contraseña no son correctos',
            details: [],
          },
        },
        401,
      ),
    );

    const error = await loginOwner({
      email: 'duena@ejemplo.com',
      password: 'incorrecta',
    }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
    });
  });

  it('throws ApiError with INVALID_RESPONSE when the response does not match SessionUser', async () => {
    mockFetch(json({ id: '123', email: 'duena@ejemplo.com', role: 'guest' }, 200));

    const error = await loginOwner({
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 200,
      code: 'INVALID_RESPONSE',
    });
  });
});

describe('logoutOwner', () => {
  it('sends POST /auth/logout and resolves undefined on 204', async () => {
    const fetchMock = mockFetch(new Response(null, { status: 204 }));

    await expect(logoutOwner()).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/logout`,
      expect.objectContaining({
        method: 'POST',
        credentials: 'include',
      }),
    );
  });
});

describe('getCurrentSession', () => {
  it('sends GET /auth/me and returns the validated session user', async () => {
    const fetchMock = mockFetch(json(sessionUserFixture, 200));

    const result = await getCurrentSession();

    expect(result).toEqual(sessionUserFixture);
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/auth/me`,
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
      }),
    );
  });

  it('throws ApiError with UNAUTHORIZED on 401', async () => {
    mockFetch(
      json(
        {
          error: {
            code: 'UNAUTHORIZED',
            message: 'Necesitás iniciar sesión',
            details: [],
          },
        },
        401,
      ),
    );

    const error = await getCurrentSession().catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
    });
  });
});
