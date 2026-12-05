import { useCallback, useEffect, useRef, useState } from 'react';

export type Coordinates = {
  lat: number;
  lng: number;
};

export type LocationStatus = 'idle' | 'locating' | 'granted' | 'denied' | 'unavailable' | 'error';

export type LocationLookupResult =
  { ok: true; coords: Coordinates } | { ok: false; reason: 'denied' | 'unavailable' | 'error' };

export type VisitorLocationState = {
  status: LocationStatus;
  coords: Coordinates | null;
  isRetrying: boolean;
  wasRetriedAfterDenial: boolean;
  requestLocation: () => void;
  locate?: () => Promise<LocationLookupResult>;
};

// Código estándar de GeolocationPositionError.PERMISSION_DENIED.
const PERMISSION_DENIED_CODE = 1;

const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 10_000,
  maximumAge: 300_000,
};

// Caché de sesión en memoria de módulo (D-61): sobrevive el remontaje del <Suspense key=...> al
// cambiar filtros o página sin exponer las coordenadas del visitante en la URL.
let cachedCoords: Coordinates | null = null;

export function resetVisitorLocationCacheForTests() {
  cachedCoords = null;
}

function hasGeolocationSupport(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    'geolocation' in navigator &&
    typeof navigator.geolocation?.getCurrentPosition === 'function'
  );
}

// Consulta puntual de geolocalización del navegador; reutilizable fuera de BusinessListUiProvider.
export function requestBrowserLocation(): Promise<LocationLookupResult> {
  if (!hasGeolocationSupport()) {
    return Promise.resolve({ ok: false, reason: 'unavailable' });
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextCoords: Coordinates = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        cachedCoords = nextCoords;
        resolve({ ok: true, coords: nextCoords });
      },
      (error) => {
        resolve({
          ok: false,
          reason: error.code === PERMISSION_DENIED_CODE ? 'denied' : 'error',
        });
      },
      GEOLOCATION_OPTIONS,
    );
  });
}

// Obtiene y recuerda la ubicación del visitante en el navegador (US-06, D-61).
export function useVisitorLocation(): VisitorLocationState {
  const [coords, setCoords] = useState<Coordinates | null>(() => cachedCoords);
  const [status, setStatus] = useState<LocationStatus>(() => (cachedCoords ? 'granted' : 'idle'));
  const [isRetrying, setIsRetrying] = useState(false);
  const [wasRetriedAfterDenial, setWasRetriedAfterDenial] = useState(false);

  const mountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const statusRef = useRef<LocationStatus>(status);
  const coordsRef = useRef<Coordinates | null>(coords);
  const pendingResolversRef = useRef<Array<(result: LocationLookupResult) => void>>([]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    coordsRef.current = coords;
  }, [coords]);

  const flushPendingResolvers = useCallback((result: LocationLookupResult) => {
    const resolvers = pendingResolversRef.current;
    pendingResolversRef.current = [];
    for (const resolve of resolvers) {
      resolve(result);
    }
  }, []);

  const fetchPosition = useCallback(
    (isRetryFromBanner: boolean) => {
      if (!hasGeolocationSupport()) {
        if (mountedRef.current) {
          setStatus('unavailable');
          setIsRetrying(false);
        }
        flushPendingResolvers({ ok: false, reason: 'unavailable' });
        return;
      }

      if (inFlightRef.current) return;
      inFlightRef.current = true;

      const retryingFromDenial = isRetryFromBanner && statusRef.current === 'denied';
      if (isRetryFromBanner) {
        setIsRetrying(true);
      } else {
        setStatus('locating');
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          inFlightRef.current = false;
          const nextCoords: Coordinates = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          cachedCoords = nextCoords;

          if (mountedRef.current) {
            setCoords(nextCoords);
            setStatus('granted');
            setIsRetrying(false);
            setWasRetriedAfterDenial(false);
          }
          flushPendingResolvers({ ok: true, coords: nextCoords });
        },
        (error) => {
          inFlightRef.current = false;
          const reason = error.code === PERMISSION_DENIED_CODE ? 'denied' : 'error';

          if (mountedRef.current) {
            setIsRetrying(false);
            if (reason === 'denied') {
              setStatus('denied');
              if (retryingFromDenial) {
                setWasRetriedAfterDenial(true);
              }
            } else {
              setStatus('error');
            }
          }
          flushPendingResolvers({ ok: false, reason });
        },
        GEOLOCATION_OPTIONS,
      );
    },
    [flushPendingResolvers],
  );

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    async function resolveInitialLocation() {
      // Si ya hay coordenadas en la sesión, no se vuelve a consultar al navegador.
      if (cachedCoords) return;

      if (!hasGeolocationSupport()) {
        // Se difiere una microtarea para evitar actualizaciones síncronas dentro del efecto.
        await Promise.resolve();
        if (!cancelled && mountedRef.current) {
          setStatus('unavailable');
        }
        return;
      }

      if (typeof navigator.permissions?.query === 'function') {
        try {
          const permission = await navigator.permissions.query({ name: 'geolocation' });
          if (cancelled || !mountedRef.current) return;
          if (permission.state === 'denied') {
            setStatus('denied');
            return;
          }
        } catch {
          // Algunos navegadores no soportan consultar el permiso de geolocalización; se continúa.
        }
      }

      if (cancelled || !mountedRef.current) return;
      fetchPosition(false);
    }

    void resolveInitialLocation();

    return () => {
      cancelled = true;
      mountedRef.current = false;
      inFlightRef.current = false;
    };
  }, [fetchPosition]);

  const requestLocation = useCallback(() => {
    const isRetryFromBanner = statusRef.current === 'denied' || statusRef.current === 'error';
    fetchPosition(isRetryFromBanner);
  }, [fetchPosition]);

  const locate = useCallback((): Promise<LocationLookupResult> => {
    if (coordsRef.current) {
      return Promise.resolve({ ok: true, coords: coordsRef.current });
    }
    if (!hasGeolocationSupport()) {
      if (mountedRef.current) {
        setStatus('unavailable');
      }
      return Promise.resolve({ ok: false, reason: 'unavailable' });
    }

    return new Promise<LocationLookupResult>((resolve) => {
      pendingResolversRef.current.push(resolve);
      const isRetryFromBanner = statusRef.current === 'denied' || statusRef.current === 'error';
      fetchPosition(isRetryFromBanner);
    });
  }, [fetchPosition]);

  return {
    status,
    coords,
    isRetrying,
    wasRetriedAfterDenial,
    requestLocation,
    locate,
  };
}
