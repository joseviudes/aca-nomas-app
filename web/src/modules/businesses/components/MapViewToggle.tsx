'use client';

import { cx } from '@/shared/ui/class-names';

export type MobileListView = 'list' | 'map';

// Selector móvil entre listado y mapa (US-07). En escritorio (lg:) ambos se muestran juntos.
export function MapViewToggle({
  view,
  onChange,
}: {
  view: MobileListView;
  onChange: (view: MobileListView) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Modo de vista"
      className="inline-grid grid-cols-2 rounded-full bg-sand p-1 lg:hidden"
    >
      <button
        type="button"
        aria-pressed={view === 'list'}
        onClick={() => onChange('list')}
        className={cx(
          'min-h-11 cursor-pointer rounded-full px-4 text-sm font-bold',
          view === 'list' ? 'bg-brand text-paper' : 'text-ink',
        )}
      >
        Lista
      </button>
      <button
        type="button"
        aria-pressed={view === 'map'}
        onClick={() => onChange('map')}
        className={cx(
          'min-h-11 cursor-pointer rounded-full px-4 text-sm font-bold',
          view === 'map' ? 'bg-brand text-paper' : 'text-ink',
        )}
      >
        Mapa
      </button>
    </div>
  );
}
