import { useState } from 'react';
import { cx } from '../../../shared/ui/class-names';
import { LeafletMap } from '../../../shared/ui/LeafletMap';
import { CheckIcon } from '../../../shared/ui/PanelIcons';
import {
  DEFAULT_MAP_ZOOM,
  MANTILLA_CENTER,
  hasCoordinates,
  type MapPoint,
} from '../domain/business-location';

export type BusinessLocationFieldProps = {
  lat: number | null;
  lng: number | null;
  defaultCenter?: MapPoint;
  businessName: string;
  canEdit: boolean;
  disabled?: boolean;
  error?: string;
  onChange: (coords: { lat: number | null; lng: number | null }) => void;
};

export function BusinessLocationField({
  lat,
  lng,
  defaultCenter = MANTILLA_CENTER,
  businessName,
  canEdit,
  disabled = false,
  error,
  onChange,
}: BusinessLocationFieldProps) {
  const point = { lat, lng };
  const location = hasCoordinates(point) ? point : null;

  // Mantiene estable el centro del mapa al marcar/mover el pin; solo recentra si cambia la localidad.
  const [viewportCenter, setViewportCenter] = useState<MapPoint>(() => location ?? defaultCenter);
  const [prevDefaultCenter, setPrevDefaultCenter] = useState<MapPoint>(defaultCenter);

  if (prevDefaultCenter.lat !== defaultCenter.lat || prevDefaultCenter.lng !== defaultCenter.lng) {
    setPrevDefaultCenter(defaultCenter);
    setViewportCenter(defaultCenter);
  }

  return (
    <section className="flex flex-col gap-3.5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg leading-tight font-bold text-ink">
            5. Ubicación en el mapa
          </h2>
          {canEdit && (
            <p className="mt-0.5 text-xs text-muted">
              {location
                ? 'Tocá el mapa para mover el pin.'
                : 'Tocá el mapa para marcar dónde está tu local.'}
            </p>
          )}
        </div>

        {canEdit && location && (
          <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-mint px-2.5 py-1 text-xs font-bold text-brand">
            <CheckIcon />
            <span>Ubicación marcada</span>
          </span>
        )}
      </div>

      {!canEdit ? (
        <p className="text-sm text-muted">
          Guardá tu ficha primero para marcar la ubicación de tu local en el mapa.
        </p>
      ) : (
        <>
          {error && (
            <p role="alert" className="rounded-field bg-alert px-3 py-2 text-sm text-ink">
              {error}
            </p>
          )}

          {/* isolate y z-0 contienen las capas internas de Leaflet debajo de la cabecera sticky. */}
          <div
            className={cx(
              'relative z-0 isolate h-64 w-full overflow-hidden rounded-field border border-line/35 sm:h-72',
              disabled && 'pointer-events-none opacity-60',
            )}
          >
            <LeafletMap
              center={viewportCenter}
              zoom={DEFAULT_MAP_ZOOM}
              fitMarkers={false}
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

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-muted">
              {location
                ? 'Los vecinos podrán ver cómo llegar desde el mapa.'
                : 'Todavía no marcaste la ubicación en el mapa.'}
            </p>

            {location && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange({ lat: null, lng: null })}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-field px-2 text-xs font-semibold text-muted-strong underline underline-offset-4 transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                Quitar ubicación
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
