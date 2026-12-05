// Mismo alto que el botón disparador de LocalitySelector (min-h-11), para que el encabezado no
// salte mientras llegan las localidades desde la API.
export function LocalitySelectorSkeleton() {
  return (
    <div aria-hidden="true" className="h-11 w-40 rounded-full bg-mint motion-safe:animate-pulse" />
  );
}
