'use client';

import { useEffect, useState } from 'react';
import { cx } from '@/shared/ui/class-names';
import { activeCategory } from '../domain/active-category';
import type { Category } from '../schemas/category-list.schema';
import { CategoryIcon } from './CategoryIcon';

export type BusinessFiltersDraft = {
  category?: string;
  openNow: boolean;
  nearby: boolean;
};

export type BusinessFiltersModalProps = {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  category?: string;
  openNow: boolean;
  isNearbyActive: boolean;
  isNearbyDisabled: boolean;
  isRetryingLocation: boolean;
  onApply: (draft: BusinessFiltersDraft) => void;
};

// Modal de filtros del listado (Variante A): edita Rubro, Solo abiertos ahora y Ordenar por
// «Cerca mío» en un borrador local y aplica todos los cambios juntos al tocar "Ver resultados".
export function BusinessFiltersModal(props: BusinessFiltersModalProps) {
  if (!props.isOpen) return null;
  return <BusinessFiltersModalDialog {...props} />;
}

function BusinessFiltersModalDialog({
  onClose,
  categories,
  category,
  openNow,
  isNearbyActive,
  isNearbyDisabled,
  isRetryingLocation,
  onApply,
}: BusinessFiltersModalProps) {
  const [draftCategory, setDraftCategory] = useState<string | undefined>(() =>
    activeCategory(categories, category),
  );
  const [draftOpenNow, setDraftOpenNow] = useState(openNow);
  const [draftNearby, setDraftNearby] = useState(isNearbyActive);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function handleClearDraft() {
    setDraftCategory(undefined);
    setDraftOpenNow(false);
    setDraftNearby(false);
  }

  function handleConfirm() {
    onApply({
      category: draftCategory,
      openNow: draftOpenNow,
      nearby: draftNearby,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-accent-ink/45 p-4 backdrop-blur-[2px] dark:bg-accent-ink/70"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Filtros"
        className="w-full max-w-md overflow-hidden rounded-card border border-line/25 bg-surface shadow-card-hover motion-safe:animate-fade-up"
      >
        <div className="flex items-center justify-between border-b border-line/20 px-5 py-3.5">
          <h3 className="font-display text-lg font-bold text-ink">Filtros</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar filtros"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-base font-bold text-ink transition-colors duration-150 hover:bg-paper"
          >
            ✕
          </button>
        </div>

        <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5 [scrollbar-color:var(--color-mint)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-mint hover:[&::-webkit-scrollbar-thumb]:bg-brand/40 [&::-webkit-scrollbar-track]:bg-transparent">
          <fieldset className="space-y-2.5">
            <legend className="text-xs font-bold tracking-wider text-muted-strong uppercase">
              Rubro
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={!draftCategory}
                onClick={() => setDraftCategory(undefined)}
                className={cx(
                  'col-span-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-field border px-3 py-2 text-left text-sm transition-colors duration-150',
                  !draftCategory
                    ? 'border-brand bg-brand font-bold text-on-brand dark:border-accent dark:bg-accent dark:text-accent-ink'
                    : 'border-line/30 bg-paper/60 font-medium text-ink hover:border-brand/50 hover:bg-mint/50',
                )}
              >
                <CategoryIcon />
                <span className="truncate">Todos los rubros</span>
              </button>
              {categories.map((item) => {
                const isSelected = draftCategory === item.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setDraftCategory(item.slug)}
                    className={cx(
                      'flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-field border px-3 py-2 text-left text-sm transition-colors duration-150',
                      isSelected
                        ? 'border-brand bg-brand font-bold text-on-brand dark:border-accent dark:bg-accent dark:text-accent-ink'
                        : 'border-line/30 bg-paper/60 font-medium text-ink hover:border-brand/50 hover:bg-mint/50',
                    )}
                  >
                    <CategoryIcon slug={item.slug} />
                    <span className="truncate">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="divide-y divide-line/20 rounded-field border border-line/20 bg-paper/45">
            <button
              type="button"
              role="switch"
              aria-checked={draftOpenNow}
              onClick={() => setDraftOpenNow((current) => !current)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-mint/40"
            >
              <span>
                <span className="block text-sm font-semibold text-ink">Solo abiertos ahora</span>
                <span className="block text-xs text-muted">
                  Muestra únicamente comercios en horario de atención.
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cx(
                  'inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-150',
                  draftOpenNow ? 'bg-brand' : 'bg-mint',
                )}
              >
                <span
                  className={cx(
                    'size-5 rounded-full transition-transform duration-150',
                    draftOpenNow ? 'translate-x-5 bg-accent' : 'translate-x-0 bg-brand',
                  )}
                />
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={draftNearby}
              disabled={isNearbyDisabled}
              onClick={() => setDraftNearby((current) => !current)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-mint/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>
                <span className="block text-sm font-semibold text-ink">
                  {isRetryingLocation ? 'Ubicando…' : 'Ordenar por «Cerca mío»'}
                </span>
                <span className="block text-xs text-muted">
                  Usa tu ubicación para mostrar los más cercanos primero.
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cx(
                  'inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-150',
                  draftNearby ? 'bg-brand' : 'bg-mint',
                )}
              >
                <span
                  className={cx(
                    'size-5 rounded-full transition-transform duration-150',
                    draftNearby ? 'translate-x-5 bg-accent' : 'translate-x-0 bg-brand',
                  )}
                />
              </span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line/20 bg-paper/40 px-5 py-3.5">
          <button
            type="button"
            onClick={handleClearDraft}
            className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-muted-strong underline underline-offset-4 transition-colors duration-150 hover:text-ink"
          >
            Limpiar todo
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-field bg-brand px-5 text-sm font-bold text-on-brand transition-opacity duration-150 hover:opacity-95 dark:bg-accent dark:text-accent-ink"
          >
            Ver resultados
          </button>
        </div>
      </div>
    </div>
  );
}
