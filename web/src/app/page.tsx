import { Suspense } from 'react';
import {
  BusinessListPage,
  BusinessListSkeleton,
  BusinessSearch,
  CategoryFilterPage,
  CategoryFilterSkeleton,
  OpenNowToggle,
  listCategoryParamSchema,
  listOpenNowParamSchema,
  listPageParamSchema,
  listSearchParamSchema,
} from '@/modules/businesses';

type HomeFilters = { category?: string; search?: string; openNow: boolean };

// Inicio: el listado de negocios (US-01) con la búsqueda por texto (US-02), el filtro por rubro
// (US-03) y el filtro "abierto ahora" (US-04). El texto va en ?q=, el rubro en ?rubro=, abierto
// ahora en ?abierto=si y la página en ?pagina= (D-44); la web los traduce a q, category, openNow
// y page al pedir los datos.
export default function Home({ searchParams }: PageProps<'/'>) {
  // Sin await: la promesa baja a los filtros, que la leen recién dentro de sus propios <Suspense>.
  // Así los rubros, que no dependen de la URL, entran en la parte estática de la página.
  const filters: Promise<HomeFilters> = searchParams.then(({ rubro, q, abierto }) => ({
    category: listCategoryParamSchema.parse(rubro),
    search: listSearchParamSchema.parse(q),
    openNow: listOpenNowParamSchema.parse(abierto),
  }));

  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-5 py-6 md:px-8 md:py-10">
      <h1 className="font-display text-3xl leading-none md:text-4xl">Negocios de Mantilla</h1>
      {/* Con cacheComponents, leer searchParams fuera de un <Suspense> bloquea el prerender.
          El buscador y los filtros tienen el suyo, fuera del listado: al buscar, cambiar de rubro,
          activar "Abierto ahora" o cambiar de página siguen a la vista mientras carga la lista. */}
      <Suspense fallback={<BusinessSearch />}>
        <BusinessSearchForPage filters={filters} />
      </Suspense>
      <div className="flex flex-col gap-4">
        <Suspense fallback={<CategoryFilterSkeleton />}>
          <CategoryFilterPage filters={filters} />
        </Suspense>
        <Suspense fallback={<OpenNowToggle openNow={false} />}>
          <OpenNowToggleForPage filters={filters} />
        </Suspense>
      </div>
      <Suspense fallback={<BusinessListSkeleton />}>
        <BusinessListForPage searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function BusinessSearchForPage({ filters }: { filters: Promise<HomeFilters> }) {
  const { search, category, openNow } = await filters;
  return <BusinessSearch search={search} category={category} openNow={openNow} />;
}

async function OpenNowToggleForPage({ filters }: { filters: Promise<HomeFilters> }) {
  const { search, category, openNow } = await filters;
  return <OpenNowToggle openNow={openNow} category={category} search={search} />;
}

async function BusinessListForPage({ searchParams }: Pick<PageProps<'/'>, 'searchParams'>) {
  const params = await searchParams;
  const page = listPageParamSchema.parse(params.pagina);
  const category = listCategoryParamSchema.parse(params.rubro);
  const search = listSearchParamSchema.parse(params.q);
  const openNow = listOpenNowParamSchema.parse(params.abierto);

  // La key hace que al cambiar de rubro, de "abierto ahora" o de página se vea la carga, en lugar
  // de la lista anterior. No incluye la búsqueda: el campo navega dentro de una transición, así
  // que la lista anterior queda a la vista mientras llega la nueva, en lugar de parpadear el
  // esqueleto en cada pausa al escribir. El campo avisa que está buscando.
  return (
    <Suspense
      key={`${category ?? ''}:${openNow ? '1' : '0'}:${page}`}
      fallback={<BusinessListSkeleton />}
    >
      <BusinessListPage page={page} category={category} search={search} openNow={openNow} />
    </Suspense>
  );
}
