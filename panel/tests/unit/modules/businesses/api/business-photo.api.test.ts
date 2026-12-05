import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../../src/shared/api/api-error';
import {
  defaultBusinessPhotoAdapter,
  uploadBusinessPhoto,
} from '../../../../../src/modules/businesses/api/business-photo.api';

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubErrorResponse(status: number, code: string, message: string) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: { code, message, details: [] } }), {
        status,
        headers: { 'Content-Type': 'application/json' },
      }),
    ),
  );
}

describe('business-photo.api', () => {
  it('uploads photo via PUT /businesses/:slug/photo with FormData field "photo" and no JSON Content-Type', async () => {
    const photoUrl = 'http://localhost:3000/uploads/businesses/panaderia-la-espiga/1f0c6c2e.jpg';
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ photoUrl }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const file = new File(['image-bytes'], 'frente.jpg', { type: 'image/jpeg' });
    const result = await uploadBusinessPhoto('panaderia la espiga', file);

    expect(result).toEqual({ photoUrl });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/businesses\/panaderia%20la%20espiga\/photo$/);
    expect(init.method).toBe('PUT');
    expect(init.credentials).toBe('include');
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get('photo')).toBe(file);

    const headers = init.headers as Record<string, string>;
    expect(headers).toEqual({ Accept: 'application/json' });
    expect(headers['Content-Type']).toBeUndefined();
  });

  it('exposes uploadBusinessPhoto through defaultBusinessPhotoAdapter', async () => {
    const photoUrl = 'http://localhost:3000/uploads/businesses/la-espiga/abc.webp';
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ photoUrl }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    const file = new File(['webp'], 'frente.webp', { type: 'image/webp' });
    await expect(defaultBusinessPhotoAdapter.uploadPhoto('la-espiga', file)).resolves.toEqual({
      photoUrl,
    });
  });

  it('throws INVALID_RESPONSE when response shape does not match uploadPhotoResponseSchema', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ photoUrl: '' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    const file = new File(['img'], 'frente.png', { type: 'image/png' });
    await expect(uploadBusinessPhoto('la-espiga', file)).rejects.toMatchObject({
      status: 200,
      code: 'INVALID_RESPONSE',
    });
  });

  it.each([
    [400, 'PHOTO_REQUIRED', 'Falta la foto'],
    [400, 'INVALID_MULTIPART', 'Multipart inválido'],
    [401, 'UNAUTHORIZED', 'Necesitás iniciar sesión'],
    [403, 'FORBIDDEN', 'El negocio es de otro dueño'],
    [404, 'BUSINESS_NOT_FOUND', 'No se encontró el negocio'],
    [413, 'FILE_TOO_LARGE', 'La foto no puede pesar más de 5 MB'],
    [415, 'UNSUPPORTED_MEDIA_TYPE', 'La foto tiene que ser JPG, PNG o WebP'],
  ])('propagates %i %s as ApiError', async (status, code, message) => {
    stubErrorResponse(status, code, message);
    const file = new File(['img'], 'frente.jpg', { type: 'image/jpeg' });

    const error = await uploadBusinessPhoto('la-espiga', file).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status, code, message });
  });

  it('throws NETWORK_ERROR when fetch rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    const file = new File(['img'], 'frente.jpg', { type: 'image/jpeg' });

    await expect(uploadBusinessPhoto('la-espiga', file)).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });
});
