import Link from 'next/link';
import type { ReactNode } from 'react';
import { ThemeToggle } from './ThemeToggle';

// Encabezado de toda la web. Solo para la web: el panel tiene su propio layout.
export function SiteHeader({ rightSlot }: { rightSlot?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line/20 bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-page items-center justify-between gap-3 px-4 py-2 sm:px-6 md:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-display text-xl font-bold tracking-tight text-brand transition-opacity duration-150 hover:opacity-85 dark:text-brand-light"
        >
          AcáNomás
        </Link>
        <div className="flex min-w-0 shrink-0 items-center gap-2">
          <ThemeToggle />
          {rightSlot}
        </div>
      </div>
    </header>
  );
}
