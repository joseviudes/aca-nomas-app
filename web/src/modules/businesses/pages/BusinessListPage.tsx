import { ApiError } from '@/shared/api/api-error';
import { listBusinesses } from '../api/businesses.api';
import { BusinessListEmpty } from '../components/BusinessListEmpty';
import { BusinessListError } from '../components/BusinessListError';
import { listHref } from '../domain/list-href';
import { BusinessListClient } from './BusinessListClient';

// Listado del inicio (US-01), filtrado por rubro (US-03), texto buscado (US-02) y "abierto ahora"
// (US-04). Se pide en el servidor; la carga la muestra el <Suspense> de la ruta.
export async function BusinessListPage({
  page,
  category,
  search,
  openNow,
}: {
  page: number;
  category?: string;
  search?: string;
  openNow?: boolean;
}) {
  let result;

  try {
    result = await listBusinesses({ page, category, search, openNow });
  } catch (error) {
    // Un ApiError es un caso previsto (sin conexión, respuesta inválida). Lo demás es un error
    // de programación y tiene que llegar al manejador de errores de Next.
    if (error instanceof ApiError) {
      return (
        <BusinessListError
          code={error.code}
          retryHref={listHref({ page, category, search, openNow })}
        />
      );
    }

    throw error;
  }

  if (result.data.length === 0) {
    return (
      <BusinessListEmpty
        total={result.total}
        category={category}
        search={search}
        openNow={openNow}
      />
    );
  }

  return (
    <BusinessListClient
      initialResult={result}
      page={page}
      category={category}
      search={search}
      openNow={openNow}
    />
  );
}
