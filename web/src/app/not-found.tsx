import Link from 'next/link';
import { Card } from '@/shared/ui/Card';

// Página 404 global para rutas inexistentes de la web pública.
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col px-4 py-10 sm:px-6 md:py-16">
      <Card
        as="section"
        tone="surface"
        className="flex flex-col items-center gap-4 border border-line/20 text-center shadow-card"
      >
        <p className="caps-label text-brand dark:text-brand-light">Error 404</p>
        <h1 className="font-display text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">
          No encontramos esta página
        </h1>
        <p className="max-w-md text-base text-muted">
          El enlace puede estar vencido o la dirección no existe.
        </p>
        <Link
          href="/"
          className="mt-1 inline-flex min-h-11 items-center justify-center rounded-full bg-brand px-5 text-base font-bold text-on-brand transition-opacity duration-150 hover:opacity-90 dark:bg-accent dark:text-accent-ink"
        >
          Volver al inicio
        </Link>
      </Card>
    </main>
  );
}
