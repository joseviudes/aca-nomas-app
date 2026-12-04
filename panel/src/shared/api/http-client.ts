import type { z } from 'zod';
import { env } from '../../config/env';
import { ApiError } from './api-error';

// Único lugar que llama a `fetch` (D-30). Los módulos lo usan desde su carpeta api/.
// Hay una copia en web/src/shared/api/: un cambio acá se repite allá (D-31).
type RequestOptions<T> = Omit<RequestInit, 'body' | 'headers'> & {
  body?: unknown;
  headers?: Record<string, string>;
  // Si se pasa, la respuesta se valida: si la API cambia de forma, falla acá y no en la pantalla.
  schema?: z.ZodType<T>;
};

let unauthorizedListener: (() => void) | null = null;

// Permite que la capa de sesión reaccione a un 401 inesperado sin acoplar el http-client al router.
export function setUnauthorizedListener(listener: (() => void) | null): void {
  unauthorizedListener = listener;
}

async function request<T>(path: string, options: RequestOptions<T> = {}): Promise<T> {
  const { body, headers, schema, ...init } = options;
  const isFormData = body instanceof FormData;

  let response: Response;
  try {
    response = await fetch(`${env.VITE_API_URL}${path}`, {
      ...init,
      // Siempre: así viaja la cookie de sesión (D-10, D-28).
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        // Con FormData el navegador genera el Content-Type con su boundary.
        ...(body !== undefined && !isFormData && { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch {
    throw ApiError.network();
  }

  // 204 No Content (por ejemplo, un DELETE): no hay cuerpo para leer.
  let data: unknown;
  if (response.status !== 204) {
    try {
      data = await response.json();
    } catch {
      // Una respuesta exitosa sin JSON válido es un error: no se puede tratar como un dato.
      if (response.ok) throw ApiError.invalidResponse(response.status);
      data = null;
    }
  }

  if (!response.ok) {
    const error = ApiError.fromResponse(response.status, data);
    if (error.status === 401 && error.code !== 'INVALID_CREDENTIALS') {
      unauthorizedListener?.();
    }
    throw error;
  }
  if (!schema) return data as T;

  // Siempre ApiError: las pantallas manejan un solo tipo de error, nunca un ZodError.
  const parsed = schema.safeParse(data);
  if (!parsed.success) throw ApiError.invalidResponse(response.status);
  return parsed.data;
}

export const http = {
  get: <T>(path: string, options?: RequestOptions<T>) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions<T>) =>
    request<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions<T>) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions<T>) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  delete: <T>(path: string, options?: RequestOptions<T>) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};
