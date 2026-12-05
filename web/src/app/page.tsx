import { Suspense } from 'react';
import {
  BusinessListPage,
  BusinessListSkeleton,
  BusinessListUiProvider,
  HeroSearchBar,
  HeroSearchBarPage,
  listCategoryParamSchema,
  listLocalityParamSchema,
  listOpenNowParamSchema,
  listPageParamSchema,
  listSearchParamSchema,
} from '@/modules/businesses';

type HomeFilters = { locality?: string; category?: string; search?: string; openNow: boolean };

// Inicio: el listado de negocios (US-01) con la barra doble "Qué buscás | Dónde" (US-02), el
// filtro por rubro (US-03) y el filtro "abierto ahora" (US-04) dentro del modal Filtros. La
// localidad va en ?locality=, el texto en ?q=, el rubro en ?rubro=, abierto ahora en ?abierto=si y
// la página en ?pagina= (D-44).
export default function Home({ searchParams }: PageProps<'/'>) {
  // Sin await: la promesa baja a la barra de búsqueda, que la lee recién dentro de su <Suspense>.
  // Así las localidades, que no dependen de la URL, entran en la parte estática.
  const filters: Promise<HomeFilters> = searchParams.then(({ locality, rubro, q, abierto }) => ({
    locality: listLocalityParamSchema.parse(locality),
    category: listCategoryParamSchema.parse(rubro),
    search: listSearchParamSchema.parse(q),
    openNow: listOpenNowParamSchema.parse(abierto),
  }));

  return (
    <main className="flex w-full flex-col">
      {/* Portada editorial compacta con la barra doble "Qué buscás | Dónde". */}
      <section className="bg-brand px-4 py-6 text-paper sm:px-6 sm:py-8 md:px-8">
        <div className="mx-auto flex w-full max-w-page flex-col gap-5">
          <div className="mx-auto w-full max-w-3xl text-center">
            <h1 className="font-display text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl">
              Encontrá comercios abiertos cerca tuyo
            </h1>
          </div>
          <Suspense fallback={<HeroSearchBar localities={[]} />}>
            <HeroSearchBarPage filters={filters} />
          </Suspense>
        </div>
      </section>

      {/* Por fuera del <Suspense key=...>: conserva Lista/Mapa y ubicación al cambiar filtros. */}
      <div className="mx-auto flex w-full max-w-page flex-col gap-5 px-4 py-6 sm:px-6 md:px-8">
        <BusinessListUiProvider>
          <Suspense fallback={<BusinessListSkeleton />}>
            <BusinessListForPage searchParams={searchParams} />
          </Suspense>
        </BusinessListUiProvider>
      </div>
    </main>
  );
}

async function BusinessListForPage({ searchParams }: Pick<PageProps<'/'>, 'searchParams'>) {
  const params = await searchParams;
  const page = listPageParamSchema.parse(params.pagina);
  const locality = listLocalityParamSchema.parse(params.locality);
  const category = listCategoryParamSchema.parse(params.rubro);
  const search = listSearchParamSchema.parse(params.q);
  const openNow = listOpenNowParamSchema.parse(params.abierto);

  // La key hace que al cambiar de localidad, de rubro, de "abierto ahora" o de página se vea la
  // carga, en lugar de la lista anterior. No incluye la búsqueda: el campo navega dentro de una
  // transición, así que la lista anterior queda a la vista mientras llega la nueva, en lugar de
  // parpadear el esqueleto en cada pausa al escribir. El campo avisa que está buscando.
  return (
    <Suspense
      key={`${locality ?? ''}:${category ?? ''}:${openNow ? '1' : '0'}:${page}`}
      fallback={<BusinessListSkeleton />}
    >
      <BusinessListPage
        page={page}
        locality={locality}
        category={category}
        search={search}
        openNow={openNow}
      />
    </Suspense>
  );
}
