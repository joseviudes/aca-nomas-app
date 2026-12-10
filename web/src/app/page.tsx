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
    <BusinessListUiProvider>
      <main className="flex w-full flex-col">
        {/* Portada editorial compacta con trama de mapa de barrio y barra doble "Qué buscás | Dónde". */}
        <section className="relative bg-brand px-4 pt-5 pb-6 text-on-brand sm:px-6 sm:py-10 md:px-8 dark:bg-hero-dark">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden select-none"
          >
            {/* Resplandor ambiental sutil solo en celular; en pantallas amplias se muestra la trama. */}
            <div className="sm:hidden">
              <div className="absolute -top-20 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl" />
              <div className="absolute inset-x-0 bottom-0 h-px bg-on-brand/10" />
            </div>
            <svg
              viewBox="0 0 1440 320"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              className="hidden size-full sm:block"
            >
              {/* Cuadrícula sutil de manzanas */}
              <g stroke="currentColor" strokeWidth="1" className="text-on-brand/10">
                <path d="M0 64H1440M0 144H1440M0 224H1440M0 296H1440" />
                <path d="M120 0V320M260 0V320M400 0V320M1040 0V320M1180 0V320M1320 0V320" />
                {/* Avenidas diagonales de barrio en los costados */}
                <path d="M-40 280L380 20" strokeWidth="1.5" />
                <path d="M1080 310L1480 40" strokeWidth="1.5" />
              </g>
              {/* Pines minimalistas de comercios abiertos en los costados (visibles en pantallas anchas) */}
              <g className="text-accent">
                <circle cx="170" cy="144" r="14" fill="currentColor" opacity="0.14" />
                <circle cx="170" cy="144" r="5" fill="currentColor" />
                <circle cx="315" cy="64" r="11" fill="currentColor" opacity="0.12" />
                <circle cx="315" cy="64" r="4" fill="currentColor" />
                <circle cx="260" cy="224" r="10" fill="currentColor" opacity="0.1" />
                <circle cx="260" cy="224" r="3.5" fill="currentColor" />

                <circle cx="1265" cy="144" r="14" fill="currentColor" opacity="0.14" />
                <circle cx="1265" cy="144" r="5" fill="currentColor" />
                <circle cx="1135" cy="224" r="11" fill="currentColor" opacity="0.12" />
                <circle cx="1135" cy="224" r="4" fill="currentColor" />
                <circle cx="1320" cy="64" r="10" fill="currentColor" opacity="0.1" />
                <circle cx="1320" cy="64" r="3.5" fill="currentColor" />
              </g>
            </svg>
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-page flex-col gap-3.5 sm:gap-5">
            <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-2 text-center sm:gap-3">
              <p className="inline-flex items-center gap-1.5 rounded-full border border-on-brand/15 bg-on-brand/10 px-3 py-1 text-[11px] font-semibold text-on-brand/90 sm:gap-2 sm:px-3.5 sm:text-xs">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
                <span>Horarios en vivo · Contacto directo por WhatsApp</span>
              </p>
              <h1 className="font-display text-xl leading-snug font-bold tracking-tight text-balance sm:text-3xl sm:leading-tight md:text-4xl">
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
          <Suspense fallback={<BusinessListSkeleton />}>
            <BusinessListForPage searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </BusinessListUiProvider>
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
