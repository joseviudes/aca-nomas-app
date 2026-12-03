import { cx } from '../../../shared/ui/class-names';
import { STATUS_LABELS } from '../domain/status-copy';
import type { BusinessState } from '../schemas/business-status.schema';

const BADGE_STYLES: Record<BusinessState, string> = {
  open: 'bg-accent text-ink',
  closed: 'border border-ink bg-paper text-ink',
  closed_today: 'border border-dashed border-ink bg-alert text-ink',
  paused: 'border border-dashed border-ink bg-alert text-ink',
};

interface BusinessStatusBadgeProps {
  state: BusinessState;
}

export function BusinessStatusBadge({ state }: BusinessStatusBadgeProps) {
  return (
    <span
      className={cx(
        'caps-label inline-flex items-center rounded-full px-3.5 py-1.5',
        BADGE_STYLES[state],
      )}
    >
      {STATUS_LABELS[state]}
    </span>
  );
}
