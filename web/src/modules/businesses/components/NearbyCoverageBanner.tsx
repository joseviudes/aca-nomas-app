import Link from 'next/link';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { listHref } from '../domain/list-href';
import type { Locality } from '../schemas/locality-list.schema';

export type NearbyCoverageBannerProps = {
  onExploreLocality: () => void;
  localityName?: string;
  quickLocalities?: ReadonlyArray<Pick<Locality, 'slug' | 'name'>>;
};

// Aviso cuando la ubicación del visitante está fuera del radio de cobertura (> 25 km).
export function NearbyCoverageBanner({
  onExploreLocality,
  localityName,
  quickLocalities,
}: NearbyCoverageBannerProps) {
  const hasQuickLocalities = Boolean(quickLocalities && quickLocalities.length > 0);

  return (
    <Card
      tone="sand"
      as="aside"
      aria-label="Cobertura"
      className="flex flex-col gap-3 border border-line/20 motion-safe:animate-fade-up"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex items-start gap-3">
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 size-5 shrink-0 text-brand"
          >
            <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z" />
            <circle cx="12" cy="11" r="2.25" />
          </svg>
          <p className="text-sm font-medium text-ink sm:text-base">
            {localityName
              ? `Todavía no hay comercios registrados en tu zona. Estás viendo los negocios de ${localityName}.`
              : 'Todavía no hay comercios registrados en tu zona. Estás viendo los negocios disponibles.'}
          </p>
        </div>

        <Button
          type="button"
          variant="brand"
          onClick={onExploreLocality}
          className="w-full shrink-0 sm:w-auto"
        >
          {localityName ? `Explorar ${localityName}` : 'Explorar sin ubicación'}
        </Button>
      </div>

      {hasQuickLocalities && quickLocalities && (
        <div className="flex flex-wrap items-center gap-2 border-t border-line/15 pt-3">
          <span className="text-xs font-bold tracking-wide text-muted uppercase">
            Localidades disponibles:
          </span>
          {quickLocalities.map((locality) => (
            <Link
              key={locality.slug}
              href={listHref({ locality: locality.slug })}
              className="inline-flex min-h-11 items-center rounded-full border border-line/35 bg-surface px-3.5 text-sm font-semibold text-brand transition-colors duration-150 hover:border-brand/40 hover:bg-mint"
            >
              {locality.name}
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}
