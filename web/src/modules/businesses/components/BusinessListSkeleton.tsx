import { BUSINESS_GRID_CLASSES } from './BusinessList';

const PLACEHOLDERS = 6;

// Misma forma que BusinessListHeader, BusinessList y BusinessCard (filas en el celular, tarjetas
// desde sm), para que la pantalla no salte cuando llegan los datos.
export function BusinessListSkeleton() {
  return (
    <div className="flex flex-col sm:gap-7">
      <div aria-hidden="true" className="border-b border-line pb-3 sm:border-b-0 sm:pb-0">
        <div className="h-7 w-28 rounded-full bg-mint motion-safe:animate-pulse" />
      </div>
      <ul aria-busy="true" aria-label="Cargando negocios" className={BUSINESS_GRID_CLASSES}>
        {Array.from({ length: PLACEHOLDERS }, (_, index) => (
          <li
            key={index}
            className="flex items-center gap-3 border-b border-mint py-3 motion-safe:animate-pulse sm:flex-col sm:items-stretch sm:gap-0 sm:overflow-hidden sm:rounded-card sm:border sm:border-line/20 sm:bg-surface sm:p-0"
          >
            <div className="size-20 shrink-0 rounded-field bg-mint sm:aspect-16/10 sm:size-auto sm:w-full sm:rounded-none" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:p-3.5">
              <div className="h-3.5 w-1/3 rounded-full bg-mint" />
              <div className="h-5 w-2/3 rounded-full bg-mint" />
              <div className="h-5 w-20 rounded-full bg-mint sm:hidden" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
