import { Suspense } from 'react';
import {
  BusinessListPage,
  BusinessListSkeleton,
  BusinessSearch,
  CategoryFilterPage,
  CategoryFilterSkeleton,
  listCategoryParamSchema,
  listPageParamSchema,
  listSearchParamSchema,
} from '@/modules/businesses';

// Inicio: el listado de negocios (US-01) con la búsqueda por texto (US-02) y el filtro por rubro
// (US-03). El texto va en ?q=, el rubro en ?rubro= y la página en ?pagina= (D-44); la web los
// traduce a q, category y page al pedir los datos.
export default function Home({ searchParams }: PageProps<'/'>) {
  // Sin await: la promesa baja al filtro, que la lee recién dentro de su propio <Suspense>. Así los
  // rubros, que no dependen de la URL, entran en la parte estática de la página.
  const filters = searchParams.then(({ rubro, q }) => ({
    category: listCategoryParamSchema.parse(rubro),
    search: listSearchParamSchema.parse(q),
  }));

  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-5 py-6 md:px-8 md:py-10">
      <h1 className="font-display text-3xl leading-none md:text-4xl">Negocios de Mantilla</h1>
      {/* Con cacheComponents, leer searchParams fuera de un <Suspense> bloquea el prerender.
          El buscador y el filtro tienen el suyo, fuera del listado: al buscar, cambiar de rubro o
          de página siguen a la vista mientras carga la lista. Mientras se lee la URL, el buscador
          se ve vacío (el mismo campo, así no salta nada). El esqueleto del filtro solo se ve si
          los rubros no llegaron al armar la parte estática. */}
      <Suspense fallback={<BusinessSearch />}>
        <BusinessSearchForPage filters={filters} />
      </Suspense>
      <Suspense fallback={<CategoryFilterSkeleton />}>
        <CategoryFilterPage filters={filters} />
      </Suspense>
      <Suspense fallback={<BusinessListSkeleton />}>
        <BusinessListForPage searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function BusinessSearchForPage({
  filters,
}: {
  filters: Promise<{ category?: string; search?: string }>;
}) {
  const { search, category } = await filters;
  return <BusinessSearch search={search} category={category} />;
}

async function BusinessListForPage({ searchParams }: Pick<PageProps<'/'>, 'searchParams'>) {
  const params = await searchParams;
  const page = listPageParamSchema.parse(params.pagina);
  const category = listCategoryParamSchema.parse(params.rubro);
  const search = listSearchParamSchema.parse(params.q);

  // La key hace que al cambiar de rubro o de página se vea la carga, en lugar de la lista anterior.
  // No incluye la búsqueda: el campo navega dentro de una transición, así que la lista anterior
  // queda a la vista mientras llega la nueva, en lugar de parpadear el esqueleto en cada pausa al
  // escribir. El campo avisa que está buscando.
  return (
    <Suspense key={`${category ?? ''}:${page}`} fallback={<BusinessListSkeleton />}>
      <BusinessListPage page={page} category={category} search={search} />
    </Suspense>
  );
}
