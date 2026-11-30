import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerOwner } from '../../../../../src/modules/auth/api/auth.api';
import { registerOwnerFixture } from '../../../../../src/modules/auth/api/auth.fixtures';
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
  it('envía POST /auth/register y devuelve el usuario validado', async () => {
    const fetchMock = mockFetch(json(registerOwnerFixture, 201));

    const result = await registerOwner({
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
          email: 'duena@ejemplo.com',
          password: 'una-clave-segura',
        }),
      }),
    );
  });

  it('lanza ApiError con code EMAIL_TAKEN cuando la API responde 409', async () => {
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
      email: 'duena@ejemplo.com',
      password: 'una-clave-segura',
    }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 409,
      code: 'EMAIL_TAKEN',
    });
  });

  it('lanza ApiError con code INVALID_RESPONSE si la respuesta no cumple el esquema', async () => {
    mockFetch(json({ id: '123', email: 'no-es-un-email' }, 201));

    const error = await registerOwner({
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
