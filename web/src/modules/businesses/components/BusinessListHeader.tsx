export type BusinessListHeaderProps = {
  total: number;
  localityName?: string;
  activeCategoryName?: string;
  openNow?: boolean;
  isNearbyActive?: boolean;
  onClearFilters?: () => void;
};

// Contexto único arriba del listado: cantidad de comercios + localidad activa y resumen compacto de
// filtros activos con acción directa para limpiarlos.
export function BusinessListHeader({
  total,
  localityName,
  activeCategoryName,
  openNow,
  isNearbyActive,
  onClearFilters,
}: BusinessListHeaderProps) {
  const countLabel = `${total} ${total === 1 ? 'comercio' : 'comercios'}`;
  const locationLabel = localityName ? `en ${localityName}` : 'en todas las localidades';
  const activeFilters = [
    activeCategoryName ?? null,
    openNow ? 'Abiertos ahora' : null,
    isNearbyActive ? 'Cerca mío' : null,
  ].filter((item): item is string => item !== null);

  return (
    <div className="flex flex-col gap-0.5">
      <h2 className="font-display text-xl font-bold text-ink tabular-nums sm:text-2xl">
        {countLabel} {locationLabel}
      </h2>
      {activeFilters.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted">
          <span>Filtros activos: {activeFilters.join(' · ')}</span>
          {onClearFilters && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onClearFilters}
                className="-my-2.5 inline-flex min-h-11 cursor-pointer items-center px-1 font-semibold text-brand underline underline-offset-2 transition-opacity duration-150 hover:opacity-80"
              >
                Limpiar
              </button>
            </>
          )}
        </p>
      )}
    </div>
  );
}
