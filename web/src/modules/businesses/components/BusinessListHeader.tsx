import { businessCountLabel } from '../domain/business-display';

// Cantidad de negocios arriba del listado (US-01). En el celular la línea de abajo lo separa de
// las filas; desde sm, alcanza con el espacio.
export function BusinessListHeader({ total }: { total: number }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line/25 pb-2.5 sm:border-b-0 sm:pb-0">
      <h2 className="text-base font-bold tabular-nums sm:text-lg">{businessCountLabel(total)}</h2>
    </div>
  );
}
