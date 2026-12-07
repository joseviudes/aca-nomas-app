import { ApiError } from '@/shared/api/api-error';
import { listBusinesses } from '../api/businesses.api';
import { listCategories } from '../api/categories.api';
import { listLocalities } from '../api/localities.api';
import { BusinessListEmpty } from '../components/BusinessListEmpty';
import { BusinessListError } from '../components/BusinessListError';
import { listHref } from '../domain/list-href';
import { findActiveLocality } from '../domain/localities';
import type { Category } from '../schemas/category-list.schema';
import type { Locality } from '../schemas/locality-list.schema';
import { BusinessListClient } from './BusinessListClient';

async function loadLocalitiesSafely(): Promise<Locality[]> {
  try {
    return (await listLocalities()).data;
  } catch (error) {
    if (error instanceof ApiError) return [];
    throw error;
  }
}

async function loadCategoriesSafely(): Promise<Category[]> {
  try {
    return (await listCategories()).data;
  } catch (error) {
    if (error instanceof ApiError) return [];
    throw error;
  }
}

// Listado del inicio (US-01), filtrado por localidad, rubro (US-03), texto buscado (US-02) y
// "abierto ahora" (US-04). Se pide en el servidor; la carga la muestra el <Suspense> de la ruta.
export async function BusinessListPage({
  page,
  locality,
  category,
  search,
  openNow,
}: {
  page: number;
  locality?: string;
  category?: string;
  search?: string;
  openNow?: boolean;
}) {
  const localitiesPromise = loadLocalitiesSafely();
  const categoriesPromise = loadCategoriesSafely();
  let result;

  try {
    result = await listBusinesses({ page, locality, category, search, openNow });
  } catch (error) {
    // Un ApiError es un caso previsto (sin conexión, respuesta inválida). Lo demás es un error
    // de programación y tiene que llegar al manejador de errores de Next.
    if (error instanceof ApiError) {
      return (
        <BusinessListError
          code={error.code}
          retryHref={listHref({ page, locality, category, search, openNow })}
        />
      );
    }

    throw error;
  }

  const [localities, categories] = await Promise.all([localitiesPromise, categoriesPromise]);
  const activeLocality = findActiveLocality(localities, locality);

  if (result.data.length === 0) {
    return (
      <BusinessListEmpty
        total={result.total}
        locality={locality}
        localityName={activeLocality?.name}
        category={category}
        search={search}
        openNow={openNow}
      />
    );
  }

  // La hora se lee recién acá, después de los pedidos dinámicos: con cacheComponents, leer el reloj
  // antes de algo dinámico haría que Next la congele al prerenderizar.
  const nowIso = new Date().toISOString();

  return (
    <BusinessListClient
      initialResult={result}
      page={page}
      locality={locality}
      activeLocality={activeLocality}
      localities={localities}
      categories={categories}
      category={category}
      search={search}
      openNow={openNow}
      nowIso={nowIso}
    />
  );
}
