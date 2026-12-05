import { http } from '@/shared/api/http-client';
import { businessDetailSchema } from '../schemas/business-detail.schema';
import { businessListResponseSchema } from '../schemas/business-list.schema';

// No se manda limit: se usan los 20 por página que la API trae por defecto. El rubro, el texto
// buscado y openNow van solo si están activos: sin filtros, la API devuelve todos los negocios. El
// texto llega validado (listSearchParamSchema), así que la API no responde con un 400 por un q
// demasiado largo. lat y lng van juntas (US-06): solo se envían si ambas son números finitos,
// porque mandar una sola responde 400. Sin caché: el estado de cada negocio cambia con la hora.
export function listBusinesses({
  page = 1,
  category,
  locality,
  search,
  openNow,
  lat,
  lng,
}: {
  page?: number;
  category?: string;
  locality?: string;
  search?: string;
  openNow?: boolean;
  lat?: number;
  lng?: number;
} = {}) {
  const params = new URLSearchParams({ page: String(page) });
  if (category) params.set('category', category);
  if (locality) params.set('locality', locality);
  if (search) params.set('q', search);
  if (openNow) params.set('openNow', 'true');
  if (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng)
  ) {
    params.set('lat', String(lat));
    params.set('lng', String(lng));
  }

  return http.get(`/businesses?${params}`, {
    schema: businessListResponseSchema,
    cache: 'no-store',
  });
}

// Si el negocio no existe, la API responde 404 y el http-client lanza BUSINESS_NOT_FOUND.
// Se codifica el slug para que un carácter raro no pida otra ruta. Sin caché, como el listado:
// con US-09 la ficha suma el estado, que cambia con la hora.
export function getBusiness(slug: string) {
  return http.get(`/businesses/${encodeURIComponent(slug)}`, {
    schema: businessDetailSchema,
    cache: 'no-store',
  });
}
