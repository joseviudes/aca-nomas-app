'use client';

import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '@/shared/ui/class-names';
import { listHref } from '../domain/list-href';
import {
  findActiveLocality,
  findNearestLocality,
  formatLocalityBusinessCount,
  groupLocalitiesByProvince,
} from '../domain/localities';
import { requestBrowserLocation, type LocationLookupResult } from '../hooks/use-visitor-location';
import type { Locality } from '../schemas/locality-list.schema';
import { useOptionalBusinessListUi } from './BusinessListUiProvider';

type ComboboxOption =
  | { kind: 'my-location' }
  | { kind: 'all'; slug: undefined; name: string; count: number }
  | { kind: 'locality'; slug: string; name: string; province: string; count: number };

const LOCATION_FEEDBACK_BY_REASON: Record<'denied' | 'unavailable' | 'error', string> = {
  denied: 'No diste permiso para usar tu ubicación. Elegí una localidad de la lista.',
  unavailable: 'Tu navegador no permite detectar la ubicación. Elegí una localidad de la lista.',
  error: 'No pudimos obtener tu ubicación. Probá de nuevo o elegí una localidad.',
};

export type LocalitySelectorProps = {
  localities: Locality[];
  locality?: string;
  search?: string;
  category?: string;
  openNow?: boolean;
  trailingAction?: ReactNode;
};

// Selector combobox de localidad dentro de la barra doble del hero ("Dónde"). Muestra la localidad
// activa cuando está cerrado, filtra por localidad o provincia sin tildes ni mayúsculas, y soporta
// navegación por teclado completa (ArrowDown, ArrowUp, Enter, Escape).
export function LocalitySelector({
  localities,
  locality,
  search,
  category,
  openNow,
  trailingAction,
}: LocalitySelectorProps) {
  const router = useRouter();
  const ui = useOptionalBusinessListUi();
  const inputId = useId();
  const listboxId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [isLocating, setIsLocating] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mountedRef = useRef(true);
  const locationRequestIdRef = useRef(0);

  const cancelPendingLocationRequest = useCallback(() => {
    locationRequestIdRef.current += 1;
    setIsLocating(false);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const activeLocality = findActiveLocality(localities, locality);
  const closedDisplayValue = activeLocality
    ? `${activeLocality.name}, ${activeLocality.province}`
    : 'Todas las localidades';

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;

  const groups = useMemo(() => groupLocalitiesByProvince(localities, query), [localities, query]);

  const totalBusinessCount = useMemo(
    () => localities.reduce((sum, item) => sum + item.businessCount, 0),
    [localities],
  );

  // Lista plana de opciones en el mismo orden en que se muestran para la navegación por teclado.
  // Al escribir texto se ocultan "Usar mi ubicación" y "Todas las localidades" y queda
  // preseleccionada la 1ª coincidencia.
  const options = useMemo<ComboboxOption[]>(() => {
    const localityOptions: ComboboxOption[] = groups.flatMap((group) =>
      group.localities.map((item) => ({
        kind: 'locality' as const,
        slug: item.slug,
        name: item.name,
        province: item.province,
        count: item.businessCount,
      })),
    );

    if (hasQuery) return localityOptions;

    return [
      { kind: 'my-location' },
      {
        kind: 'all',
        slug: undefined,
        name: 'Todas las localidades',
        count: totalBusinessCount,
      },
      ...localityOptions,
    ];
  }, [groups, hasQuery, totalBusinessCount]);

  const safeHighlightedIndex =
    options.length > 0 ? Math.min(highlightedIndex, options.length - 1) : -1;

  // Mapa rápido de slug -> índice plano en options para sincronizar mouse y teclado.
  const optionIndexBySlug = useMemo(() => {
    const indexMap = new Map<string, number>();
    options.forEach((option, index) => {
      if (option.kind === 'locality') {
        indexMap.set(option.slug, index);
      }
    });
    return indexMap;
  }, [options]);

  useEffect(() => {
    if (!isOpen) return;

    function handleDocumentKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        cancelPendingLocationRequest();
        setIsOpen(false);
        setQuery('');
        setHighlightedIndex(0);
        setLocationFeedback(null);
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        cancelPendingLocationRequest();
        setIsOpen(false);
        setQuery('');
        setHighlightedIndex(0);
        setLocationFeedback(null);
      }
    }

    document.addEventListener('keydown', handleDocumentKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleDocumentKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isOpen, cancelPendingLocationRequest]);

  function openCombobox() {
    setIsOpen(true);
    setQuery('');
    setHighlightedIndex(0);
    setLocationFeedback(null);
  }

  function closeCombobox() {
    cancelPendingLocationRequest();
    setIsOpen(false);
    setQuery('');
    setHighlightedIndex(0);
    setLocationFeedback(null);
  }

  function handleSelect(slug?: string) {
    closeCombobox();
    inputRef.current?.blur();
    router.push(listHref({ locality: slug, search, category, openNow }));
  }

  async function handleUseMyLocation() {
    if (isLocating) return;

    const requestId = ++locationRequestIdRef.current;
    setLocationFeedback(null);
    setIsLocating(true);

    const result: LocationLookupResult = ui?.location.coords
      ? { ok: true, coords: ui.location.coords }
      : ui?.location.locate
        ? await ui.location.locate()
        : await requestBrowserLocation();

    if (!mountedRef.current || requestId !== locationRequestIdRef.current) return;
    setIsLocating(false);

    if (!result.ok) {
      setLocationFeedback(LOCATION_FEEDBACK_BY_REASON[result.reason]);
      return;
    }

    const nearest = findNearestLocality(localities, result.coords);
    const targetLocality = nearest?.slug;
    ui?.enableNearbyForLocality(targetLocality);
    closeCombobox();
    inputRef.current?.blur();
    router.push(listHref({ locality: targetLocality, search, category, openNow }));
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      if (isOpen) {
        event.preventDefault();
        closeCombobox();
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!isOpen) {
        openCombobox();
        return;
      }
      if (options.length > 0) {
        setHighlightedIndex((current) => (current + 1) % options.length);
      }
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setQuery('');
        setHighlightedIndex(Math.max(0, options.length - 1));
        return;
      }
      if (options.length > 0) {
        setHighlightedIndex((current) => (current - 1 + options.length) % options.length);
      }
      return;
    }

    if (event.key === 'Enter' && isOpen) {
      event.preventDefault();
      const chosen = options[safeHighlightedIndex];
      if (!chosen) return;
      if (chosen.kind === 'my-location') {
        void handleUseMyLocation();
        return;
      }
      handleSelect(chosen.slug);
    }
  }

  const activeDescendantId =
    isOpen && safeHighlightedIndex >= 0 ? `${listboxId}-option-${safeHighlightedIndex}` : undefined;

  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3"
    >
      <div className="min-w-0 flex-1">
        <label
          htmlFor={inputId}
          className="block text-[11px] font-bold tracking-wider text-brand uppercase dark:text-brand-light"
        >
          Dónde
        </label>
        <div className="mt-0.5 flex items-center gap-1.5 sm:mt-1">
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 shrink-0 text-brand dark:text-brand-light"
          >
            <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
            <circle cx="12" cy="11" r="2.25" />
          </svg>
          {/* 16 px en celular para evitar zoom automático; compacto desde sm. */}
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={activeDescendantId}
            value={isOpen ? query : closedDisplayValue}
            onFocus={openCombobox}
            onClick={() => {
              if (!isOpen) openCombobox();
            }}
            onChange={(event) => {
              cancelPendingLocationRequest();
              setQuery(event.target.value);
              setIsOpen(true);
              setHighlightedIndex(0);
              setLocationFeedback(null);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Escribí ciudad o pueblo…"
            autoComplete="off"
            className="min-h-11 w-full bg-transparent text-base font-bold text-ink placeholder:font-normal placeholder:text-muted focus:outline-none sm:text-sm"
          />
        </div>
      </div>

      {trailingAction ?? null}

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Localidades"
          className="absolute top-full right-0 left-0 z-40 mt-2 rounded-card border border-line/25 bg-surface p-2 shadow-card-hover motion-safe:animate-fade-up"
        >
          <div className="max-h-64 space-y-0.5 overflow-y-auto p-1 [scrollbar-color:var(--color-mint)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-mint hover:[&::-webkit-scrollbar-thumb]:bg-brand/40 [&::-webkit-scrollbar-track]:bg-transparent">
            {options.length === 0 ? (
              <p className="px-3 py-4 text-center text-sm text-muted">
                No encontramos localidades para «{trimmedQuery}».
              </p>
            ) : (
              <>
                {!hasQuery && (
                  <>
                    <div className="mb-1 border-b border-line/15 pb-1">
                      <button
                        id={`${listboxId}-option-0`}
                        type="button"
                        role="option"
                        aria-selected={false}
                        aria-disabled={isLocating}
                        onMouseDown={(event) => event.preventDefault()}
                        onMouseEnter={() => setHighlightedIndex(0)}
                        onClick={() => void handleUseMyLocation()}
                        className={cx(
                          'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-field px-3 py-2 text-left text-sm transition-colors duration-150',
                          safeHighlightedIndex === 0
                            ? 'bg-mint font-semibold text-brand dark:text-mint-light'
                            : 'font-medium text-ink hover:bg-mint/60',
                          isLocating && 'opacity-70',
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
                          className="size-4 shrink-0 text-brand dark:text-brand-light"
                        >
                          <circle cx="12" cy="12" r="7" />
                          <circle cx="12" cy="12" r="2.5" />
                          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                        </svg>
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate font-bold text-brand dark:text-brand-light">
                            Usar mi ubicación
                          </span>
                          <span className="truncate text-xs font-normal text-muted">
                            {isLocating ? 'Buscando ubicación…' : 'Detectá tu localidad cercana'}
                          </span>
                        </span>
                      </button>
                      {locationFeedback && (
                        <p
                          role="status"
                          className="mt-1 rounded-field bg-sand px-3 py-2 text-xs font-medium text-ink"
                        >
                          {locationFeedback}
                        </p>
                      )}
                    </div>

                    <button
                      id={`${listboxId}-option-1`}
                      type="button"
                      role="option"
                      aria-selected={!activeLocality}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setHighlightedIndex(1)}
                      onClick={() => handleSelect(undefined)}
                      className={cx(
                        'flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-field px-3 py-2 text-left text-sm transition-colors duration-150',
                        !activeLocality
                          ? 'bg-brand font-bold text-on-brand dark:bg-accent dark:text-accent-ink'
                          : safeHighlightedIndex === 1
                            ? 'bg-mint font-semibold text-brand dark:text-mint-light'
                            : 'font-medium text-ink hover:bg-mint/60',
                      )}
                    >
                      <span className="min-w-0 truncate">Todas las localidades</span>
                      <span
                        className={cx(
                          'shrink-0 text-xs tabular-nums',
                          !activeLocality
                            ? 'text-on-brand/80 dark:text-accent-ink/80'
                            : 'text-muted',
                        )}
                      >
                        {totalBusinessCount} en total
                      </span>
                    </button>
                  </>
                )}

                {groups.map(({ province, localities: provinceLocalities }) => (
                  <div key={province} className="space-y-0.5">
                    <p className="px-3 pt-2.5 pb-1 text-[11px] font-bold tracking-wider text-muted uppercase">
                      {province}
                    </p>
                    {provinceLocalities.map((item) => {
                      const optionIndex = optionIndexBySlug.get(item.slug) ?? -1;
                      const isCurrent = activeLocality?.slug === item.slug;
                      const isHighlighted = optionIndex === safeHighlightedIndex;

                      return (
                        <button
                          key={item.slug}
                          id={`${listboxId}-option-${optionIndex}`}
                          type="button"
                          role="option"
                          aria-selected={isCurrent}
                          onMouseDown={(event) => event.preventDefault()}
                          onMouseEnter={() => {
                            if (optionIndex >= 0) setHighlightedIndex(optionIndex);
                          }}
                          onClick={() => handleSelect(item.slug)}
                          className={cx(
                            'flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-field px-3 py-2 text-left text-sm transition-colors duration-150',
                            isCurrent
                              ? 'bg-brand font-bold text-on-brand dark:bg-accent dark:text-accent-ink'
                              : isHighlighted
                                ? 'bg-mint font-semibold text-brand dark:text-mint-light'
                                : 'font-medium text-ink hover:bg-mint/60',
                          )}
                        >
                          <span className="min-w-0 truncate">{item.name}</span>
                          <span className="flex shrink-0 items-center gap-2">
                            {isHighlighted && hasQuery && (
                              <span className="rounded-[5px] bg-accent px-1.5 py-0.5 text-[10px] font-extrabold text-accent-ink uppercase">
                                Enter ↵
                              </span>
                            )}
                            <span
                              className={cx(
                                'text-xs tabular-nums',
                                isCurrent
                                  ? 'text-on-brand/80 dark:text-accent-ink/80'
                                  : 'text-muted',
                              )}
                            >
                              {formatLocalityBusinessCount(item.businessCount)}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
