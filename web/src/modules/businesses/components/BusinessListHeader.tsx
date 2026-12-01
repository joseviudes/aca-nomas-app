import { businessCountLabel } from '../domain/business-display';

// Cantidad de negocios y criterio de orden arriba del listado (US-01 y US-05). En el celular la
// línea de abajo lo separa de las filas; desde sm, las tarjetas no tienen borde y alcanza con el
// espacio.
export function BusinessListHeader({
  total,
  hasLocation = false,
}: {
  total: number;
  hasLocation?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-3 sm:border-b-0 sm:pb-0">
      <h2 className="text-lg font-bold sm:text-xl">{businessCountLabel(total)}</h2>
      <p className="text-sm text-muted">
        <span className="sm:hidden">Abiertos primero</span>
        <span className="hidden sm:inline">
          {hasLocation
            ? 'Abiertos primero, después los más cercanos'
            : 'Abiertos primero, después por nombre'}
        </span>
      </p>
    </div>
  );
}
