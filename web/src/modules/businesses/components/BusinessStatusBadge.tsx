import { cx } from '@/shared/ui/class-names';
import { statusLabel } from '../domain/business-status';
import type { BusinessState } from '../schemas/business-list.schema';

// Colores de cada estado (docs/diseno.md, sección 7).
const styles: Record<BusinessState, string> = {
  open: 'bg-accent text-accent-ink',
  closed: 'border border-ink bg-paper text-ink',
  closed_today: 'border border-dashed border-ink bg-alert text-ink',
  paused: 'border border-dashed border-ink bg-alert text-ink',
};

export function BusinessStatusBadge({ state }: { state: BusinessState }) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase',
        styles[state],
      )}
    >
      {statusLabel(state)}
    </span>
  );
}
