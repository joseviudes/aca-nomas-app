// Misma forma que la ficha unificada de dos columnas (superficie principal + barra lateral sticky),
// para que la pantalla no salte cuando llegan los datos.
export function BusinessDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando el negocio"
      className="grid grid-cols-1 gap-6 motion-safe:animate-pulse lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start"
    >
      <div className="overflow-hidden rounded-card border border-line/20 bg-surface">
        <div className="h-48 w-full bg-mint sm:h-60" />
        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div className="flex flex-col gap-2.5">
            <div className="h-5 w-24 rounded-full bg-mint" />
            <div className="h-8 w-2/3 rounded-full bg-mint" />
            <div className="h-4 w-1/2 rounded-full bg-mint" />
            <div className="h-4 w-full rounded-full bg-mint" />
          </div>
          <div className="flex flex-col gap-2 border-t border-line/20 pt-5">
            <div className="h-3.5 w-28 rounded-full bg-mint" />
            <div className="mt-1 flex flex-col gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                <div key={day} className="h-8 rounded-field bg-paper" />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 rounded-card border border-line/20 bg-sand p-5 md:p-7">
          <div className="h-4 w-20 rounded-full bg-surface/70" />
          <div className="h-8 w-4/5 rounded-full bg-surface/70" />
          <div className="h-11 w-full rounded-full bg-brand/30" />
          <div className="h-11 w-full rounded-full bg-surface/70" />
          <div className="h-11 w-full rounded-full bg-surface/70" />
        </div>
        <div className="overflow-hidden rounded-card border border-line/20 bg-surface">
          <div className="h-48 w-full bg-mint" />
          <div className="px-4 py-3">
            <div className="h-4 w-36 rounded-full bg-mint" />
          </div>
        </div>
      </div>
    </div>
  );
}
