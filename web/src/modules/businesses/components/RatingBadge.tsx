import { cx } from '@/shared/ui/class-names';
import { formatRatingAverage, formatReviewCount } from '../domain/rating-format';

type RatingBadgeProps = {
  ratingAverage: number | null;
  ratingCount: number;
  className?: string;
};

// Insignia compacta de promedio: se oculta cuando el negocio todavía no tiene calificaciones.
export function RatingBadge({ ratingAverage, ratingCount, className }: RatingBadgeProps) {
  if (ratingAverage === null || ratingCount <= 0) return null;

  const formattedAverage = formatRatingAverage(ratingAverage);

  return (
    <span
      aria-label={`Calificación ${formattedAverage} de 5, ${formatReviewCount(ratingCount)}`}
      className={cx(
        'inline-flex w-fit items-center gap-1 rounded-full bg-sand px-2.5 py-0.5 text-xs font-bold text-ink tabular-nums',
        className,
      )}
    >
      <span aria-hidden="true" className="text-brand dark:text-accent">
        ★
      </span>
      <span>{formattedAverage}</span>
      <span className="font-semibold text-muted-strong">({ratingCount})</span>
    </span>
  );
}
