// Esqueleto raíz para transiciones entre rutas de primer nivel sin interferir con <Suspense> locales.
export default function Loading() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="mx-auto flex w-full max-w-page flex-col gap-5 px-4 py-6 sm:px-6 md:px-8"
    >
      <span className="sr-only">Cargando…</span>
      <div aria-hidden="true" className="h-8 w-44 rounded-full bg-mint motion-safe:animate-pulse" />
      <div aria-hidden="true" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((index) => (
          <div
            key={index}
            className="h-64 rounded-card border border-line/15 bg-surface motion-safe:animate-pulse"
          />
        ))}
      </div>
    </main>
  );
}
