import { useEffect, useRef, useState } from 'react';
import { listBusinesses } from '../api/businesses.api';
import type { BusinessListResponse } from '../schemas/business-list.schema';
import type { Coordinates } from './use-visitor-location';

export type LocatedBusinessListFetcher = (params: {
  page: number;
  category?: string;
  locality?: string;
  search?: string;
  openNow?: boolean;
  lat: number;
  lng: number;
}) => Promise<BusinessListResponse>;

export type UseLocatedBusinessListParams = {
  initialResult: BusinessListResponse;
  page: number;
  category?: string;
  locality?: string;
  search?: string;
  openNow?: boolean;
  coords: Coordinates | null;
  fetcher?: LocatedBusinessListFetcher;
};

export type LocatedBusinessListState = {
  result: BusinessListResponse;
  isUpdating: boolean;
  hasLocatedResult: boolean;
};

type SettledFetch = {
  key: string;
  result: BusinessListResponse | null;
};

// Re-consulta el listado cuando hay coordenadas del visitante (US-05 y US-06, D-61).
// Por defecto usa listBusinesses; si la consulta falla, conserva initialResult sin romper la vista.
// El fetcher no es dependencia del efecto: se lee de una ref. Si llega con una referencia nueva en
// cada render (una función en línea, o el minificador de producción que copia listBusinesses dentro
// del valor por defecto), cada respuesta reiniciaría el efecto y el listado se pediría sin parar.
export function useLocatedBusinessList({
  initialResult,
  page,
  category,
  locality,
  search,
  openNow,
  coords,
  fetcher,
}: UseLocatedBusinessListParams): LocatedBusinessListState {
  const lat = coords?.lat;
  const lng = coords?.lng;
  const requestKey =
    lat !== undefined && lng !== undefined
      ? `${page}|${locality ?? ''}|${category ?? ''}|${search ?? ''}|${openNow ? '1' : '0'}|${lat}|${lng}`
      : null;

  const [settled, setSettled] = useState<SettledFetch | null>(null);
  const requestIdRef = useRef(0);
  const fetcherRef = useRef(fetcher);

  // Va antes que el efecto que pide: los efectos corren en orden y así lee el fetcher actual.
  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  useEffect(() => {
    if (!requestKey || lat === undefined || lng === undefined) return;

    const fetchList = fetcherRef.current ?? listBusinesses;
    let cancelled = false;
    const currentRequestId = requestIdRef.current + 1;
    requestIdRef.current = currentRequestId;

    fetchList({ page, category, locality, search, openNow, lat, lng })
      .then((nextResult) => {
        if (cancelled || requestIdRef.current !== currentRequestId) return;
        setSettled({ key: requestKey, result: nextResult });
      })
      .catch(() => {
        // Degradación elegante: si la API falla, se mantiene el listado inicial del servidor.
        if (cancelled || requestIdRef.current !== currentRequestId) return;
        setSettled({ key: requestKey, result: null });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, page, category, locality, search, openNow, lat, lng]);

  const isUpdating = requestKey !== null && settled?.key !== requestKey;
  const hasLocatedResult =
    requestKey !== null && settled?.key === requestKey && settled.result !== null;
  const result = hasLocatedResult && settled?.result ? settled.result : initialResult;

  return {
    result,
    isUpdating,
    hasLocatedResult,
  };
}
