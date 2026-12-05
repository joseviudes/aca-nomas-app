import Link from 'next/link';
import { Suspense } from 'react';
import {
  BusinessListPage,
  BusinessListSkeleton,
  BusinessListUiProvider,
  BusinessSearch,
  CategoryFilterPage,
  CategoryFilterSkeleton,
  OpenNowToggle,
  findActiveLocality,
  listCategoryParamSchema,
  listLocalities,
  listLocalityParamSchema,
  listOpenNowParamSchema,
  listPageParamSchema,
  listSearchParamSchema,
} from '@/modules/businesses';
import { ApiError } from '@/shared/api/api-error';

type HomeFilters = { locality?: string; category?: string; search?: string; openNow: boolean };

// Inicio: el listado de negocios (US-01) con el selector de localidades, la búsqueda por texto
// (US-02), el filtro por rubro (US-03) y el filtro "abierto ahora" (US-04). La localidad va en
// ?locality=, el texto en ?q=, el rubro en ?rubro=, abierto ahora en ?abierto=si y la página en
// ?pagina= (D-44); la web los traduce a locality, q, category, openNow y page al pedir los datos.
export default function Home({ searchParams }: PageProps<'/'>) {
  // Sin await: la promesa baja a los filtros, que la leen recién dentro de sus propios <Suspense>.
  // Así los rubros y localidades, que no dependen de la URL, entran en la parte estática.
  const filters: Promise<HomeFilters> = searchParams.then(({ locality, rubro, q, abierto }) => ({
    locality: listLocalityParamSchema.parse(locality),
    category: listCategoryParamSchema.parse(rubro),
    search: listSearchParamSchema.parse(q),
    openNow: listOpenNowParamSchema.parse(abierto),
  }));

  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-4 px-4 py-4 sm:gap-5 sm:px-6 sm:py-6 md:px-8">
      {/* Portada editorial compacta con el buscador integrado. */}
      <section className="rounded-card bg-brand p-5 text-paper sm:p-6">
        <Suspense fallback={<HomeHeroHeading />}>
          <HomeHeroHeadingForPage filters={filters} />
        </Suspense>
        <p className="mt-1.5 max-w-xl text-sm text-paper/85 sm:text-base">
          Horarios al día, contacto directo por WhatsApp y ubicación en el mapa.
        </p>
        {/* Con cacheComponents, leer searchParams fuera de un <Suspense> bloquea el prerender.
            El buscador y los filtros tienen el suyo, fuera del listado: al buscar, cambiar de rubro,
            activar "Abierto ahora" o cambiar de página siguen a la vista mientras carga la lista. */}
        <div className="mt-3.5">
          <Suspense fallback={<BusinessSearch />}>
            <BusinessSearchForPage filters={filters} />
          </Suspense>
        </div>
      </section>

      {/* Franja compacta de filtros en una sola fila: rubro desplegable, "Abierto ahora" y limpiar. */}
      <section
        aria-label="Filtros del listado"
        className="flex flex-col gap-2.5 border-b border-line/20 py-2.5 sm:flex-row sm:flex-wrap sm:items-center"
      >
        <Suspense fallback={<CategoryFilterSkeleton />}>
          <CategoryFilterPage filters={filters} />
        </Suspense>
        <Suspense fallback={<OpenNowToggle openNow={false} />}>
          <OpenNowToggleForPage filters={filters} />
        </Suspense>
        <Suspense fallback={null}>
          <ClearFiltersLink filters={filters} />
        </Suspense>
      </section>

      {/* Por fuera del <Suspense key=...>: conserva Lista/Mapa y ubicación al cambiar filtros. */}
      <BusinessListUiProvider>
        <Suspense fallback={<BusinessListSkeleton />}>
          <BusinessListForPage searchParams={searchParams} />
        </Suspense>
      </BusinessListUiProvider>
    </main>
  );
}

function HomeHeroHeading({
  eyebrow = 'Directorio local',
  title = 'Negocios locales',
}: {
  eyebrow?: string;
  title?: string;
}) {
  return (
    <>
      <p className="text-[11px] font-bold tracking-wider text-accent uppercase">{eyebrow}</p>
      <h1 className="mt-1.5 font-display text-3xl leading-tight font-bold text-balance sm:text-4xl">
        {title}
      </h1>
    </>
  );
}

async function HomeHeroHeadingForPage({ filters }: { filters: Promise<HomeFilters> }) {
  const { locality } = await filters;
  if (!locality) {
    return <HomeHeroHeading />;
  }

  let activeLocality;
  try {
    const localities = (await listLocalities()).data;
    activeLocality = findActiveLocality(localities, locality);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
  }

  if (!activeLocality) {
    return <HomeHeroHeading />;
  }

  return (
    <HomeHeroHeading
      eyebrow={`${activeLocality.name} · ${activeLocality.province}`}
      title={`Negocios de ${activeLocality.name}`}
    />
  );
}

async function BusinessSearchForPage({ filters }: { filters: Promise<HomeFilters> }) {
  const { locality, search, category, openNow } = await filters;
  return (
    <BusinessSearch locality={locality} search={search} category={category} openNow={openNow} />
  );
}

async function OpenNowToggleForPage({ filters }: { filters: Promise<HomeFilters> }) {
  const { locality, search, category, openNow } = await filters;
  return (
    <OpenNowToggle openNow={openNow} locality={locality} category={category} search={search} />
  );
}

async function ClearFiltersLink({ filters }: { filters: Promise<HomeFilters> }) {
  const { locality, category, search, openNow } = await filters;
  if (!locality && !category && !search && !openNow) return null;

  return (
    <Link
      href="/"
      className="self-start text-sm font-semibold text-brand underline underline-offset-2 transition-opacity duration-150 hover:opacity-80 sm:ml-auto sm:self-center"
    >
      Limpiar filtros
    </Link>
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
