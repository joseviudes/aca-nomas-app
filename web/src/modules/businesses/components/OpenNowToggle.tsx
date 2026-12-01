'use client';

import { useRouter } from 'next/navigation';
import { startTransition, useOptimistic } from 'react';
import { cx } from '@/shared/ui/class-names';
import { listHref } from '../domain/list-href';

// Interruptor del filtro "Abierto ahora" (US-04). Muestra el cambio enseguida mientras llega la
// lista nueva desde la API, conserva búsqueda y rubro y vuelve a la primera página.
export function OpenNowToggle({
  openNow = false,
  category,
  search,
}: {
  openNow?: boolean;
  category?: string;
  search?: string;
}) {
  const router = useRouter();
  const [optimisticOpenNow, setOptimisticOpenNow] = useOptimistic(Boolean(openNow));

  function handleToggle() {
    const next = !optimisticOpenNow;
    startTransition(() => {
      setOptimisticOpenNow(next);
      router.push(listHref({ category, search, openNow: next }), { scroll: false });
    });
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={optimisticOpenNow}
      onClick={handleToggle}
      className={cx(
        'inline-flex h-12 min-h-11 w-full cursor-pointer items-center justify-between rounded-full border-2 border-brand px-5 text-base font-bold transition-colors sm:w-auto sm:gap-3 sm:self-start',
        optimisticOpenNow ? 'bg-brand text-paper' : 'bg-paper text-brand',
      )}
    >
      <span>Abierto ahora</span>
      <span
        aria-hidden="true"
        className={cx(
          'inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors',
          optimisticOpenNow ? 'bg-ink' : 'bg-mint',
        )}
      >
        <span
          className={cx(
            'size-5 rounded-full transition-transform',
            optimisticOpenNow ? 'translate-x-5 bg-accent' : 'translate-x-0 bg-brand',
          )}
        />
      </span>
    </button>
  );
}
