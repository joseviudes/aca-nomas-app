import Link from 'next/link';
import { env } from '@/config/env';

// Pie institucional de la web pública. Incluye navegación real y un acceso discreto al panel.
export function SiteFooter() {
  const panelUrl = env.NEXT_PUBLIC_PANEL_URL;

  return (
    <footer className="mt-14 bg-brand text-on-brand dark:bg-hero-dark">
      <div className="mx-auto max-w-page px-4 pt-10 pb-7 sm:px-6 md:px-8">
        <div className="grid grid-cols-1 gap-8 pb-8 sm:grid-cols-2 lg:grid-cols-12">
          <div className="flex flex-col gap-2.5 lg:col-span-6">
            <span className="font-display text-2xl font-bold tracking-tight text-on-brand">
              AcáNomás
            </span>
            <p className="max-w-md text-sm leading-relaxed text-on-brand/80">
              El directorio local para saber qué comercios están abiertos ahora, consultar horarios
              y contactar directo por WhatsApp en tu localidad.
            </p>
            <p className="text-xs font-semibold tracking-wide text-on-brand/65 uppercase">
              Corrientes, Argentina
            </p>
          </div>

          <div className="flex flex-col gap-2.5 lg:col-span-3">
            <p className="caps-label text-accent">Explorar</p>
            <nav aria-label="Explorar comercios" className="flex flex-col items-start gap-1">
              <Link
                href="/"
                className="inline-flex min-h-11 items-center text-sm font-medium text-on-brand/85 transition-colors duration-150 hover:text-on-brand hover:underline hover:underline-offset-4"
              >
                Todos los comercios
              </Link>
              <Link
                href="/?abierto=si"
                className="inline-flex min-h-11 items-center text-sm font-medium text-on-brand/85 transition-colors duration-150 hover:text-on-brand hover:underline hover:underline-offset-4"
              >
                Abiertos ahora
              </Link>
            </nav>
          </div>

          <div className="flex flex-col gap-2.5 lg:col-span-3">
            <p className="caps-label text-accent">Para comercios</p>
            <nav aria-label="Acceso para dueños" className="flex flex-col items-start gap-1">
              <a
                href={`${panelUrl}/registro`}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-on-brand transition-colors duration-150 hover:text-accent hover:underline hover:underline-offset-4"
              >
                Sumá tu negocio
              </a>
              <a
                href={`${panelUrl}/ingresar`}
                className="inline-flex min-h-11 items-center text-xs font-medium text-on-brand/70 transition-colors duration-150 hover:text-on-brand hover:underline hover:underline-offset-4"
              >
                Acceso al panel
              </a>
            </nav>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-on-brand/15 pt-5 text-xs text-on-brand/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AcáNomás · Directorio de comercios locales</p>
          <p>Hecho para impulsar el comercio de cercanía.</p>
        </div>
      </div>
    </footer>
  );
}
