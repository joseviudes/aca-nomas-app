// Mismo alto que CategorySelect (celular) y el desplegable CategoryTabs (desde sm),
// para que el listado no salte cuando llegan los rubros.
export function CategoryFilterSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="flex flex-col gap-1.5 sm:hidden">
        <div className="h-5 w-12 rounded-full bg-mint motion-safe:animate-pulse" />
        <div className="h-12 rounded-field bg-mint motion-safe:animate-pulse" />
      </div>
      <div className="hidden h-9 w-36 rounded-full bg-mint motion-safe:animate-pulse sm:block" />
    </div>
  );
}
