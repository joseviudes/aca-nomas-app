import { cacheLife } from 'next/cache';
import { ApiError } from '@/shared/api/api-error';
import { MAX_PAGE_SIZE } from '@/shared/api/contract/api-constants.generated';
import { http } from '@/shared/api/http-client';
import {
  localityListResponseSchema,
  type LocalityListResponse,
} from '../schemas/locality-list.schema';

// Las localidades cambian poco: se guardan en la caché de Next en lugar de pedirlas en cada visita.
// limit=100 (el máximo de la API) trae todas en una página. Al no depender de la URL, entran en la
// parte estática. Vive en un archivo propio porque 'use cache' y cacheLife solo existen en Server
// Components, mientras businesses.api.ts también se usa desde hooks cliente (D-61).
export async function listLocalities(): Promise<LocalityListResponse> {
  const result = await fetchLocalitiesCached();
  if (!result.ok) throw new ApiError(result.status, result.code, result.message);
  return result.response;
}

type CachedLocalities =
  | { ok: true; response: LocalityListResponse }
  | { ok: false; status: number; code: string; message: string };

// Misma estrategia que categories.api.ts (D-50): éxito en 'hours' y ApiError en 'seconds' para que
// un fallo transitorio no quede congelado en la parte estática ni rompa el prerender.
async function fetchLocalitiesCached(): Promise<CachedLocalities> {
  'use cache';

  try {
    const response = await http.get(`/localities?limit=${MAX_PAGE_SIZE}`, {
      schema: localityListResponseSchema,
    });
    cacheLife('hours');
    return { ok: true, response };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;

    cacheLife('seconds');
    return { ok: false, status: error.status, code: error.code, message: error.message };
  }
}
