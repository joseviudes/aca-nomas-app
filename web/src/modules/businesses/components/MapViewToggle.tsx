'use client';

import { cx } from '@/shared/ui/class-names';

export type ListViewMode = 'list' | 'map';

// Selector entre listado y mapa (US-07): visible en celular y escritorio.
export function MapViewToggle({
  view,
  onChange,
}: {
  view: ListViewMode;
  onChange: (view: ListViewMode) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Modo de vista"
      className="inline-grid grid-cols-2 rounded-full border border-line/25 bg-surface p-0.5"
    >
      <button
        type="button"
        aria-pressed={view === 'list'}
        onClick={() => onChange('list')}
        className={cx(
          'min-h-9 cursor-pointer rounded-full px-3.5 text-sm font-bold transition-colors duration-150',
          view === 'list'
            ? 'bg-brand text-on-brand dark:bg-accent dark:text-accent-ink'
            : 'text-ink hover:text-brand dark:hover:text-brand-light',
        )}
      >
        Lista
      </button>
      <button
        type="button"
        aria-pressed={view === 'map'}
        onClick={() => onChange('map')}
        className={cx(
          'min-h-9 cursor-pointer rounded-full px-3.5 text-sm font-bold transition-colors duration-150',
          view === 'map'
            ? 'bg-brand text-on-brand dark:bg-accent dark:text-accent-ink'
            : 'text-ink hover:text-brand dark:hover:text-brand-light',
        )}
      >
        Mapa
      </button>
    </div>
  );
}
