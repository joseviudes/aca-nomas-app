import { ApiError } from '@/shared/api/api-error';
import { listBusinesses } from '../api/businesses.api';
import { BusinessList } from '../components/BusinessList';
import { BusinessListEmpty } from '../components/BusinessListEmpty';
import { BusinessListError } from '../components/BusinessListError';
import { BusinessListHeader } from '../components/BusinessListHeader';
import { ListPagination } from '../components/ListPagination';
import { listHref } from '../domain/list-href';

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
    <div className="flex flex-col gap-6">
      {/* Títulos en orden: h1 de la ruta, h2 con la cantidad y h3 por negocio. */}
      <section className="flex flex-col sm:gap-7">
        <BusinessListHeader total={result.total} />
        <BusinessList businesses={result.data} />
      </section>
      <ListPagination
        page={result.page}
        limit={result.limit}
        total={result.total}
        category={category}
        search={search}
        openNow={openNow}
      />
    </div>
  );
}
