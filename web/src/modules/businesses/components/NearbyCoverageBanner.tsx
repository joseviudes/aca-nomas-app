import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export type NearbyCoverageBannerProps = {
  onExploreLocality: () => void;
};

// Aviso cuando la ubicación del visitante está fuera del radio de cobertura (> 25 km).
export function NearbyCoverageBanner({ onExploreLocality }: NearbyCoverageBannerProps) {
  return (
    <Card
      tone="sand"
      as="aside"
      aria-label="Cobertura"
      className="flex flex-col gap-3 border border-line/20 motion-safe:animate-fade-up sm:flex-row sm:items-center sm:justify-between sm:gap-6"
    >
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
          Todavía no hay comercios registrados en tu zona. Estás viendo los negocios de Mantilla.
        </p>
      </div>

      <Button
        type="button"
        variant="brand"
        onClick={onExploreLocality}
        className="w-full shrink-0 sm:w-auto"
      >
        Explorar Mantilla
      </Button>
    </Card>
  );
}
