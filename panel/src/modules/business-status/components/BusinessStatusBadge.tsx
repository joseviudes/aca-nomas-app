import { cx } from '../../../shared/ui/class-names';
import { STATUS_LABELS } from '../domain/status-copy';
import type { BusinessState } from '../schemas/business-status.schema';

const BADGE_STYLES: Record<BusinessState, string> = {
  open: 'bg-accent text-accent-ink',
  closed: 'border border-line/50 bg-paper text-ink',
  closed_today: 'border border-ink/25 bg-alert text-ink',
  paused: 'border border-ink/25 bg-alert text-ink',
};

interface BusinessStatusBadgeProps {
  state: BusinessState;
  size?: 'default' | 'compact';
}

export function BusinessStatusBadge({ state, size = 'default' }: BusinessStatusBadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center font-bold',
        size === 'compact'
          ? 'gap-1.5 rounded-[6px] px-2 py-0.5 text-xs'
          : 'gap-2 rounded-[8px] px-3 py-1 text-sm',
        BADGE_STYLES[state],
      )}
    >
      {size === 'default' && (
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-current opacity-80" />
      )}
      <span>{STATUS_LABELS[state]}</span>
    </span>
  );
}
