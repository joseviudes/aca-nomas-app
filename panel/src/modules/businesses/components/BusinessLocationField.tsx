import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { cx } from '../../../shared/ui/class-names';
import { LeafletMap } from '../../../shared/ui/LeafletMap';
import {
  DEFAULT_MAP_ZOOM,
  MANTILLA_CENTER,
  formatCoordinates,
  hasCoordinates,
} from '../domain/business-location';

export type BusinessLocationFieldProps = {
  lat: number | null;
  lng: number | null;
  businessName: string;
  canEdit: boolean;
  disabled?: boolean;
  error?: string;
  onChange: (coords: { lat: number | null; lng: number | null }) => void;
};

export function BusinessLocationField({
  lat,
  lng,
  businessName,
  canEdit,
  disabled = false,
  error,
  onChange,
}: BusinessLocationFieldProps) {
  const point = { lat, lng };
  const location = hasCoordinates(point) ? point : null;

  return (
    <Card tone="surface" as="section" className="flex flex-col gap-4">
      <h2 className="font-display text-2xl leading-tight">Ubicación</h2>

      {!canEdit ? (
        <p className="text-sm text-muted">
          Guardá tu ficha primero para marcar la ubicación de tu local en el mapa.
        </p>
      ) : (
        <>
          <p className="text-sm text-muted">
            {location
              ? 'Tocá el mapa para mover el pin.'
              : 'Tocá el mapa para marcar dónde está tu local.'}
          </p>

          {error && (
            <p role="alert" className="rounded-field bg-alert px-3 py-2 text-sm text-ink">
              {error}
            </p>
          )}

          {/* isolate y z-0 contienen las capas internas de Leaflet debajo de la barra fija del formulario. */}
          <div
            className={cx(
              'relative z-0 isolate h-72 w-full overflow-hidden rounded-card border border-line sm:h-80',
              disabled && 'pointer-events-none opacity-60',
            )}
          >
            <LeafletMap
              center={location ?? MANTILLA_CENTER}
              zoom={DEFAULT_MAP_ZOOM}
              markers={
                location
                  ? [
                      {
                        id: 'business-location',
                        label: businessName || 'Tu negocio',
                        lat: location.lat,
                        lng: location.lng,
                        state: 'open',
                      },
                    ]
                  : []
              }
              selectedId={location ? 'business-location' : null}
              onMapClick={disabled ? undefined : (coords) => onChange(coords)}
              ariaLabel="Mapa para marcar la ubicación de tu negocio"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">
              {location
                ? `Ubicación marcada: ${formatCoordinates(location.lat, location.lng)}`
                : 'Todavía no marcaste la ubicación en el mapa.'}
            </p>

            {location && (
              <Button
                variant="secondary"
                type="button"
                disabled={disabled}
                onClick={() => onChange({ lat: null, lng: null })}
                className="w-full sm:w-auto"
              >
                Quitar ubicación
              </Button>
            )}
          </div>
        </>
      )}
    </Card>
  );
}
