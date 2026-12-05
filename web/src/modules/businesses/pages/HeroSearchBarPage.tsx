import { Suspense } from 'react';
import { ApiError } from '@/shared/api/api-error';
import { listLocalities } from '../api/localities.api';
import { HeroSearchBar } from '../components/HeroSearchBar';
import type { Locality } from '../schemas/locality-list.schema';

type HeroFilters = {
  locality?: string;
  category?: string;
  search?: string;
  openNow: boolean;
};

// Carga las localidades desde caché (parte estática de la ruta) y delega la lectura de los filtros
// de la URL a un <Suspense> interno, para que la barra se vea de inmediato incluso si la API falla.
export async function HeroSearchBarPage({ filters }: { filters: Promise<HeroFilters> }) {
  let localities: Locality[] = [];

  try {
    localities = (await listLocalities()).data;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
  }

  return (
    <Suspense fallback={<HeroSearchBar localities={localities} />}>
      <HeroSearchBarWithFilters localities={localities} filters={filters} />
    </Suspense>
  );
}

async function HeroSearchBarWithFilters({
  localities,
  filters,
}: {
  localities: Locality[];
  filters: Promise<HeroFilters>;
}) {
  const { locality, search, category, openNow } = await filters;
  return (
    <HeroSearchBar
      localities={localities}
      locality={locality}
      search={search}
      category={category}
      openNow={openNow}
    />
  );
}
