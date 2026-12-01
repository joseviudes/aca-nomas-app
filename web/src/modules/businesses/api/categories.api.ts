import { cacheLife } from 'next/cache';
import { ApiError } from '@/shared/api/api-error';
import { MAX_PAGE_SIZE } from '@/shared/api/contract/api-constants.generated';
import { http } from '@/shared/api/http-client';
import {
  categoryListResponseSchema,
  type CategoryListResponse,
} from '../schemas/category-list.schema';

// Los rubros son una lista fija que se carga con el seed: se guardan en la caché de Next en lugar
// de pedirlos en cada visita. limit=100 (el máximo de la API) trae todos en una página. Al no
// depender de la URL, entran en la parte estática de la página. Vive en un archivo propio porque
// 'use cache' y cacheLife solo existen en Server Components, mientras businesses.api.ts también se
// usa desde hooks cliente (D-61).
export async function listCategories(): Promise<CategoryListResponse> {
  const result = await fetchCategoriesCached();
  if (!result.ok) throw new ApiError(result.status, result.code, result.message);
  return result.response;
}

type CachedCategories =
  | { ok: true; response: CategoryListResponse }
  | { ok: false; status: number; code: string; message: string };

// Con cacheComponents la caché se declara con 'use cache' y su duración con cacheLife (D-50). Por
// eso el fetch no lleva next.revalidate: serían dos duraciones para lo mismo.
// - Si responde, 'hours': se renueva cada hora.
// - Si falla, el fallo no tiene que quedar en la parte estática de la página. Se devuelve con
//   'seconds', que Next deja fuera de esa parte: dura como mucho un minuto y después se vuelve a
//   pedir. listCategories lo relanza como ApiError. No se lanza el error acá adentro porque, con
//   la API apagada, un ApiError lanzado dentro de 'use cache' hizo fallar el armado de "/" en
//   next build y el build terminó con error.
async function fetchCategoriesCached(): Promise<CachedCategories> {
  'use cache';

  try {
    const response = await http.get(`/categories?limit=${MAX_PAGE_SIZE}`, {
      schema: categoryListResponseSchema,
    });
    cacheLife('hours');
    return { ok: true, response };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;

    cacheLife('seconds');
    return { ok: false, status: error.status, code: error.code, message: error.message };
  }
}
