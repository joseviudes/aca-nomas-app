import { Suspense } from 'react';
import { ApiError } from '@/shared/api/api-error';
import { listCategories } from '../api/categories.api';
import { CategorySelect } from '../components/CategorySelect';
import { CategoryTabs } from '../components/CategoryTabs';
import { activeCategory } from '../domain/active-category';
import type { Category } from '../schemas/category-list.schema';

// Lo que la ruta lee de la URL: localidad (?locality=), rubro (?rubro=), búsqueda (?q=) y abierto
// ahora (?abierto=), ya validados.
type ListFilters = { locality?: string; category?: string; search?: string; openNow?: boolean };

// Filtro por rubro del inicio (US-03): desplegable en el celular y pestañas desde sm.
// Los rubros salen de la caché (listCategories) y no dependen de la URL, así que el filtro entra en
// la parte estática de la página. Lo único que depende de la URL es cuál está elegido y el texto
// buscado, que las pestañas y el desplegable conservan: llegan como promesa y se resuelven dentro de
// un <Suspense> propio, el único hueco dinámico del filtro.
export async function CategoryFilterPage({ filters }: { filters: Promise<ListFilters> }) {
  let categories;

  try {
    categories = (await listCategories()).data;
  } catch (error) {
    // Sin rubros no hay filtro, pero el listado sigue sirviendo: no se muestra un error por esto.
    // El listado sube a ocupar el lugar del filtro; se acepta ese salto porque es un caso raro.
    // Un fallo no queda en la parte estática: listCategories lo guarda solo unos segundos (como
    // mucho un minuto) y en la visita siguiente se vuelve a pedir.
    if (error instanceof ApiError) return null;

    throw error;
  }

  // Sin rubros cargados no hay nada que filtrar. Mismo salto del listado que arriba.
  if (categories.length === 0) return null;

  return (
    // Mientras se lee la URL, el filtro ya se ve con todos los rubros y ninguno marcado.
    <Suspense fallback={<CategoryFilter categories={categories} active={null} />}>
      <CategoryFilterWithActive categories={categories} filters={filters} />
    </Suspense>
  );
}

async function CategoryFilterWithActive({
  categories,
  filters,
}: {
  categories: Category[];
  filters: Promise<ListFilters>;
}) {
  const { locality, category, search, openNow } = await filters;

  // Se calcula una vez para las dos vistas, así nunca marcan rubros distintos.
  return (
    <CategoryFilter
      categories={categories}
      locality={locality}
      active={activeCategory(categories, category)}
      search={search}
      openNow={openNow}
    />
  );
}

// active: undefined es "Todo"; null, que todavía no se sabe (no se marca ninguna pestaña).
function CategoryFilter({
  categories,
  locality,
  active,
  search,
  openNow,
}: {
  categories: Category[];
  locality?: string;
  active: string | undefined | null;
  search?: string;
  openNow?: boolean;
}) {
  return (
    <>
      <CategorySelect
        categories={categories}
        locality={locality}
        category={active ?? undefined}
        search={search}
        openNow={openNow}
      />
      <CategoryTabs
        categories={categories}
        locality={locality}
        category={active}
        search={search}
        openNow={openNow}
      />
    </>
  );
}
