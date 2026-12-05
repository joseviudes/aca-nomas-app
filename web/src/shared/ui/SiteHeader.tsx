import Link from 'next/link';

// Encabezado de toda la web. Solo para la web: el panel tiene su propio layout.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/20 bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-page items-center justify-between gap-3 px-4 py-2.5 sm:px-6 md:px-8">
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-brand transition-opacity duration-150 hover:opacity-85"
        >
          acánomás
        </Link>
        {/* Una sola localidad en el MVP (D-20). */}
        <span className="rounded-full bg-mint px-2.5 py-0.5 text-xs font-bold tracking-wide text-brand uppercase">
          Mantilla
        </span>
      </div>
    </header>
  );
}
