import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

type LocationBannerStatus = 'idle' | 'locating' | 'granted' | 'denied' | 'unavailable' | 'error';

export type LocationBannerProps = {
  status: LocationBannerStatus;
  isRetrying?: boolean;
  wasRetriedAfterDenial?: boolean;
  onRequestLocation: () => void;
};

// Aviso sobre el listado cuando el visitante no comparte su ubicación (US-06, docs/mockup/web.md).
// Celular primero: contenido apilado con botón a todo el ancho; desde sm, fila alineada.
export function LocationBanner({
  status,
  isRetrying = false,
  wasRetriedAfterDenial = false,
  onRequestLocation,
}: LocationBannerProps) {
  if (status === 'idle' || status === 'granted' || (status === 'locating' && !isRetrying)) {
    return null;
  }

  const copy = bannerCopy(status);

  return (
    <Card
      tone="sand"
      as="aside"
      aria-label="Ubicación"
      className="flex flex-col gap-3 border border-line/20 motion-safe:animate-fade-up sm:flex-row sm:items-center sm:justify-between sm:gap-6"
    >
      <div className="flex items-start gap-3">
        <svg
          aria-hidden="true"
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
        <div className="flex flex-col gap-1">
          <p className="text-base font-bold text-ink">{copy.title}</p>
          <p className="text-sm text-muted-strong">{copy.description}</p>
          {status === 'denied' && wasRetriedAfterDenial && (
            <p role="status" className="text-sm text-muted-strong">
              Si el navegador no volvió a preguntar, activá el permiso de ubicación desde el ícono
              junto a la dirección y recargá la página.
            </p>
          )}
        </div>
      </div>

      {copy.canRetry && (
        <Button
          variant="brand"
          onClick={onRequestLocation}
          disabled={isRetrying}
          className="w-full shrink-0 sm:w-auto"
        >
          {isRetrying ? 'Ubicando…' : 'Usar mi ubicación'}
        </Button>
      )}
    </Card>
  );
}

function bannerCopy(status: LocationBannerStatus): {
  title: string;
  description: string;
  canRetry: boolean;
} {
  if (status === 'unavailable') {
    return {
      title: 'Tu navegador no permite compartir la ubicación.',
      description: 'Ves todos los negocios de Mantilla, con los abiertos primero.',
      canRetry: false,
    };
  }

  if (status === 'error') {
    return {
      title: 'No pudimos obtener tu ubicación.',
      description: 'Mientras tanto, ves todos los negocios de Mantilla, con los abiertos primero.',
      canRetry: true,
    };
  }

  return {
    title: 'Activá tu ubicación para ver qué te queda cerca.',
    description: 'Mientras tanto, ves todos los negocios de Mantilla, con los abiertos primero.',
    canRetry: true,
  };
}
