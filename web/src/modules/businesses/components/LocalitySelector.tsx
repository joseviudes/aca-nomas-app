'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { cx } from '@/shared/ui/class-names';
import { listHref } from '../domain/list-href';
import {
  findActiveLocality,
  formatLocalityBusinessCount,
  groupLocalitiesByProvince,
} from '../domain/localities';
import { listOpenNowParamSchema, listSearchParamSchema } from '../schemas/business-list.schema';
import { listCategoryParamSchema } from '../schemas/category-list.schema';
import { listLocalityParamSchema, type Locality } from '../schemas/locality-list.schema';

// Selector global de localidad en la barra superior. Lee los parámetros activos de la URL para
// preservar filtros en "/" y permite buscar por localidad o provincia sin tildes ni mayúsculas.
export function LocalitySelector({ localities }: { localities: Locality[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchInputId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const activeSlug = listLocalityParamSchema.parse(searchParams.get('locality') ?? undefined);
  const activeLocality = findActiveLocality(localities, activeSlug);

  const groups = useMemo(() => groupLocalitiesByProvince(localities, query), [localities, query]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
        triggerRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
        setQuery('');
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen]);

  function handleSelect(slug?: string) {
    setIsOpen(false);
    setQuery('');

    if (pathname === '/') {
      const search = listSearchParamSchema.parse(searchParams.get('q') ?? undefined);
      const category = listCategoryParamSchema.parse(searchParams.get('rubro') ?? undefined);
      const openNow = listOpenNowParamSchema.parse(searchParams.get('abierto') ?? undefined);
      router.push(listHref({ locality: slug, search, category, openNow }));
      return;
    }

    router.push(listHref({ locality: slug }));
  }

  return (
    <div ref={containerRef} className="relative inline-block max-w-full">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={() => {
          setIsOpen((open) => {
            if (open) setQuery('');
            return !open;
          });
        }}
        className={cx(
          'inline-flex min-h-11 max-w-[14rem] cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-[transform,background-color,border-color,color] duration-150 motion-safe:active:scale-[0.98] sm:max-w-xs',
          activeLocality
            ? 'border-brand bg-mint text-brand'
            : 'border-line/35 bg-surface text-ink hover:border-brand/40 hover:bg-mint',
        )}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 shrink-0 text-brand"
        >
          <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
          <circle cx="12" cy="11" r="2.25" />
        </svg>
        <span className="truncate">{activeLocality?.name ?? 'Todas las localidades'}</span>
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
        <div
          role="dialog"
          aria-label="Seleccionar localidad"
          className="absolute top-full right-0 z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-card border border-line/25 bg-surface p-3 shadow-card-hover motion-safe:animate-fade-up"
        >
          <div className="mb-2">
            <label htmlFor={searchInputId} className="sr-only">
              Buscar localidad
            </label>
            <input
              id={searchInputId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscá ciudad, pueblo o provincia…"
              autoComplete="off"
              className="h-11 w-full rounded-field border border-line/35 bg-paper px-3.5 text-base text-ink transition-colors duration-150 placeholder:text-muted focus:border-brand sm:text-sm"
            />
          </div>

          <div className="max-h-72 overflow-y-auto">
            <button
              type="button"
              onClick={() => handleSelect(undefined)}
              aria-pressed={!activeLocality}
              className={cx(
                'flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-field px-3 py-2 text-left text-sm transition-colors duration-150',
                !activeLocality
                  ? 'bg-brand font-bold text-paper'
                  : 'font-semibold text-ink hover:bg-mint hover:text-brand',
              )}
            >
              <span>Todas las localidades</span>
            </button>

            {groups.length === 0 ? (
              <p className="px-3 py-4 text-center text-sm text-muted">
                No encontramos localidades para «{query.trim()}».
              </p>
            ) : (
              <div className="mt-2 flex flex-col gap-2">
                {groups.map(({ province, localities: provinceLocalities }) => (
                  <div key={province} className="flex flex-col gap-1">
                    <p className="px-3 pt-1 text-xs font-bold tracking-wider text-muted uppercase">
                      {province}
                    </p>
                    <ul className="flex flex-col gap-0.5">
                      {provinceLocalities.map((locality) => {
                        const isActive = activeLocality?.slug === locality.slug;
                        return (
                          <li key={locality.slug}>
                            <button
                              type="button"
                              onClick={() => handleSelect(locality.slug)}
                              aria-pressed={isActive}
                              className={cx(
                                'flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-field px-3 py-2 text-left text-sm transition-colors duration-150',
                                isActive
                                  ? 'bg-brand font-bold text-paper'
                                  : 'font-medium text-ink hover:bg-mint hover:text-brand',
                              )}
                            >
                              <span className="truncate">{locality.name}</span>
                              <span
                                className={cx(
                                  'shrink-0 text-xs tabular-nums',
                                  isActive ? 'text-paper/85' : 'text-muted',
                                )}
                              >
                                {formatLocalityBusinessCount(locality.businessCount)}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
