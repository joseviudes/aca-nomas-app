'use client';

import { useRouter } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';
import { cx } from '@/shared/ui/class-names';
import { listHref } from '../domain/list-href';

// Interruptor del filtro "Abierto ahora" (US-04). Muestra el cambio enseguida mientras llega la
// lista nueva desde la API, conserva búsqueda y rubro y vuelve a la primera página.
export function OpenNowToggle({
  openNow = false,
  locality,
  category,
  search,
}: {
  openNow?: boolean;
  locality?: string;
  category?: string;
  search?: string;
}) {
  const router = useRouter();
  const [optimisticOpenNow, setOptimisticOpenNow] = useOptimistic(Boolean(openNow));

  function handleToggle() {
    const next = !optimisticOpenNow;
    startTransition(() => {
      setOptimisticOpenNow(next);
      router.push(listHref({ locality, category, search, openNow: next }), { scroll: false });
    });
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={optimisticOpenNow}
      onClick={handleToggle}
      className={cx(
        'inline-flex h-9 w-full cursor-pointer items-center justify-between gap-2.5 rounded-full border px-3.5 text-sm font-semibold transition-[transform,background-color,border-color,color] duration-150 motion-safe:active:scale-[0.98] sm:w-auto',
        optimisticOpenNow
          ? 'border-brand bg-accent text-ink'
          : 'border-line/35 bg-surface text-ink hover:border-brand/40 hover:bg-mint',
      )}
    >
      <span>Abierto ahora</span>
      <span
        aria-hidden="true"
        className={cx(
          'inline-flex h-4 w-8 shrink-0 items-center rounded-full p-0.5 transition-colors',
          optimisticOpenNow ? 'bg-brand' : 'bg-mint',
        )}
      >
        <span
          className={cx(
            'size-3 rounded-full transition-transform',
            optimisticOpenNow ? 'translate-x-4 bg-accent' : 'translate-x-0 bg-brand',
          )}
        />
      </span>
    </button>
  );
}
