'use client';

import type { MouseEvent } from 'react';
import { cx } from '@/shared/ui/class-names';
import { useFavorites } from '../hooks/favorites-context';

type FavoriteButtonProps = {
  slug: string;
  businessName: string;
  className?: string;
};

// Botón de favorito independiente: nunca debe anidarse dentro de <a> ni <button>, y no usa useRouter.
export function FavoriteButton({ slug, businessName, className }: FavoriteButtonProps) {
  const { isFavorite, isPending, toggleFavorite } = useFavorites();
  const saved = isFavorite(slug);
  const pending = isPending(slug);

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    event.preventDefault();
    if (pending) return;
    void toggleFavorite(slug);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onPointerDown={(event) => event.stopPropagation()}
      aria-disabled={pending}
      aria-busy={pending}
      aria-pressed={saved}
      aria-label={
        saved ? `Quitar ${businessName} de guardados` : `Guardar ${businessName} en favoritos`
      }
      className={cx(
        'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border shadow-card transition-[transform,background-color,border-color,color] duration-150 motion-safe:active:scale-95 aria-disabled:cursor-not-allowed aria-disabled:opacity-70',
        saved
          ? 'border-brand bg-brand text-accent hover:opacity-95'
          : 'border-line/30 bg-surface/95 text-ink hover:border-brand/45 hover:bg-mint hover:text-brand',
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill={saved ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    </button>
  );
}
