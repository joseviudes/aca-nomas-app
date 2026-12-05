import { env } from '@/config/env';

// Pie de toda la web. Incluye un acceso discreto al panel del dueño sin competir con el listado.
export function SiteFooter() {
  const panelUrl = env.NEXT_PUBLIC_PANEL_URL;

  return (
    <footer className="mt-10 bg-brand text-paper">
      <div className="mx-auto flex max-w-page flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 md:px-8">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className="font-display text-lg font-bold tracking-tight">AcáNomás</span>
          <span className="text-sm text-paper/80">Mantilla, Corrientes</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="text-paper/80">¿Tenés un negocio?</span>
          <nav aria-label="Acceso para dueños" className="flex flex-wrap items-center gap-x-3.5">
            <a
              href={`${panelUrl}/ingresar`}
              className="inline-flex items-center py-1 text-sm font-bold text-accent underline-offset-4 transition-opacity duration-150 hover:underline hover:opacity-90"
            >
              Ingresá al panel
            </a>
            <a
              href={`${panelUrl}/registro`}
              className="inline-flex items-center py-1 text-sm font-semibold text-paper/90 underline-offset-4 transition-opacity duration-150 hover:underline hover:opacity-90"
            >
              Registrate
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
