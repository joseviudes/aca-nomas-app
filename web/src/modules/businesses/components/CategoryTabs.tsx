'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cx } from '@/shared/ui/class-names';
import { listHref } from '../domain/list-href';
import type { Category } from '../schemas/category-list.schema';

// Desplegable compacto de rubros desde sm: mantiene la barra de filtros en una sola fila.
// Los rubros siguen siendo enlaces reales para compartir la URL y conservar búsqueda y "abierto ahora".
export function CategoryTabs({
  categories,
  locality,
  category,
  search,
  openNow,
}: {
  categories: Category[];
  locality?: string;
  // undefined marca "Todo"; null, ninguna (mientras se lee la URL).
  category?: string | null;
  search?: string;
  openNow?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const tabs = [{ slug: undefined, name: 'Todo' }, ...categories];
  const activeName = category
    ? (categories.find((item) => item.slug === category)?.name ?? 'Todo')
    : 'Todo';
  const hasActiveCategory = Boolean(category);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative hidden sm:inline-block">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => setIsOpen((open) => !open)}
        className={cx(
          'inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-[transform,background-color,border-color,color] duration-150 motion-safe:active:scale-[0.98]',
          hasActiveCategory
            ? 'border-brand bg-mint text-brand'
            : 'border-line/35 bg-surface text-ink hover:border-brand/40 hover:bg-mint',
        )}
      >
        <span>Rubro: {activeName}</span>
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cx(
            'size-4 shrink-0 motion-safe:transition-transform motion-safe:duration-150',
            isOpen && 'rotate-180',
          )}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 z-30 mt-2 w-80 rounded-card border border-line/25 bg-surface p-2.5 shadow-card-hover motion-safe:animate-fade-up">
          <nav aria-label="Rubros">
            <ul className="grid grid-cols-2 gap-1">
              {tabs.map(({ slug, name }) => {
                // Sin rubro, la elegida es "Todo"; con null no coincide ninguna.
                const isActive = slug === category;

                return (
                  <li key={slug ?? ''}>
                    <Link
                      href={listHref({ locality, category: slug, search, openNow })}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setIsOpen(false)}
                      className={cx(
                        'block rounded-field px-3 py-2 text-sm transition-colors duration-150',
                        isActive
                          ? 'bg-brand font-bold text-paper'
                          : 'font-medium text-ink hover:bg-mint hover:text-brand',
                      )}
                    >
                      {name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}
