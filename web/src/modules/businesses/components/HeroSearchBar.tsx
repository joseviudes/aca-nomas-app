'use client';

import { useId, useRef } from 'react';
import { cx } from '@/shared/ui/class-names';
import { normalizeSearchInput } from '../domain/search-field';
import { useSearchField } from '../hooks/use-search-field';
import { MAX_SEARCH_LENGTH } from '../schemas/business-list.schema';
import type { Locality } from '../schemas/locality-list.schema';
import { LocalitySelector } from './LocalitySelector';

export type HeroSearchBarProps = {
  localities: Locality[];
  locality?: string;
  search?: string;
  category?: string;
  openNow?: boolean;
};

// Barra doble del hero ("Qué buscás" | "Dónde"). El texto se mantiene en estado local hasta enviar
// el formulario (Enter o botón Buscar), preservando localidad, rubro y "abierto ahora".
export function HeroSearchBar({
  localities,
  locality,
  search,
  category,
  openNow,
}: HeroSearchBarProps) {
  const searchInputId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { value, onChange, onClear, onSubmit, isPending } = useSearchField({
    search,
    locality,
    category,
    openNow,
  });

  function handleClearClick() {
    onClear();
    searchInputRef.current?.focus();
  }

  return (
    <div className="relative mx-auto w-full max-w-3xl text-left">
      <form
        role="search"
        method="get"
        action="/"
        onSubmit={onSubmit}
        aria-busy={isPending}
        className="grid grid-cols-1 divide-y divide-line/25 rounded-card bg-surface text-ink shadow-card-hover sm:grid-cols-12 sm:divide-x sm:divide-y-0"
      >
        <div className="flex items-center gap-2 px-3.5 py-2.5 sm:col-span-6 sm:px-4 sm:py-3">
          <div className="min-w-0 flex-1">
            <label
              htmlFor={searchInputId}
              className="block text-[11px] font-bold tracking-wider text-muted uppercase"
            >
              Qué buscás
            </label>
            {/* 16 px en celular para evitar zoom automático; compacto desde sm. */}
            <input
              ref={searchInputRef}
              id={searchInputId}
              type="search"
              name="q"
              value={value}
              onChange={onChange}
              maxLength={MAX_SEARCH_LENGTH}
              enterKeyHint="search"
              autoComplete="off"
              placeholder="Panadería, kiosco, farmacia…"
              className="mt-0.5 min-h-11 w-full bg-transparent text-base font-medium text-ink placeholder:text-muted focus:outline-none sm:mt-1 sm:text-sm [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden [&::-webkit-search-results-button]:hidden [&::-webkit-search-results-decoration]:hidden"
            />
          </div>
          {value.length > 0 && (
            <button
              type="button"
              onClick={handleClearClick}
              aria-label="Limpiar búsqueda"
              className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-sm font-bold text-muted transition-colors duration-150 hover:bg-paper hover:text-ink"
            >
              ✕
            </button>
          )}
          {locality && <input type="hidden" name="locality" value={locality} />}
          {category && <input type="hidden" name="rubro" value={category} />}
          {openNow && <input type="hidden" name="abierto" value="si" />}
          <p role="status" className="sr-only">
            {isPending ? 'Buscando…' : ''}
          </p>
        </div>

        <div className="sm:col-span-6">
          <LocalitySelector
            localities={localities}
            locality={locality}
            search={normalizeSearchInput(value)}
            category={category}
            openNow={openNow}
            trailingAction={
              <button
                type="submit"
                aria-label="Buscar"
                className={cx(
                  'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand text-accent transition-opacity duration-150 hover:opacity-90',
                  isPending && 'opacity-70',
                )}
              >
                <svg
                  aria-hidden="true"
                  focusable="false"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  className="size-4"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </button>
            }
          />
        </div>
      </form>
    </div>
  );
}
