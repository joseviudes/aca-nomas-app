'use client';

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { useVisitorLocation, type VisitorLocationState } from '../hooks/use-visitor-location';
import type { ListViewMode } from './MapViewToggle';

export type BusinessListUiState = {
  viewMode: ListViewMode;
  setViewMode: (view: ListViewMode) => void;
  isNearbyEnabled: boolean;
  setIsNearbyEnabled: (enabled: boolean) => void;
  syncLocality: (locality: string | undefined) => void;
  enableNearbyForLocality: (locality: string | undefined) => void;
  location: VisitorLocationState;
};

const BusinessListUiContext = createContext<BusinessListUiState | null>(null);

// Mantiene el modo Lista/Mapa, el toggle "Cerca mío" y la ubicación del visitante por fuera del
// <Suspense key=...> para que cambiar de rubro, "Abierto ahora" o página no reinicie el estado.
export function BusinessListUiProvider({ children }: { children: ReactNode }) {
  const [viewMode, setViewMode] = useState<ListViewMode>('list');
  const [isNearbyEnabled, setIsNearbyEnabled] = useState(true);
  const location = useVisitorLocation();
  const hasSyncedLocalityRef = useRef(false);
  const lastLocalityRef = useRef<string | undefined>(undefined);

  // Al entrar directo con ?locality= o al elegir manualmente otra localidad, apaga "Cerca mío"
  // para que mande la localidad elegida; en "/" sin ?locality= mantiene "Cerca mío" encendido.
  const syncLocality = useCallback((locality: string | undefined) => {
    if (!hasSyncedLocalityRef.current) {
      hasSyncedLocalityRef.current = true;
      lastLocalityRef.current = locality;
      if (locality) {
        setIsNearbyEnabled(false);
      }
      return;
    }

    if (locality !== lastLocalityRef.current) {
      lastLocalityRef.current = locality;
      if (locality) {
        setIsNearbyEnabled(false);
      }
    }
  }, []);

  // Activa "Cerca mío" al navegar desde "Usar mi ubicación" registrando la localidad destino para
  // que syncLocality no apague el orden por cercanía al completarse la transición.
  const enableNearbyForLocality = useCallback((locality: string | undefined) => {
    hasSyncedLocalityRef.current = true;
    lastLocalityRef.current = locality;
    setIsNearbyEnabled(true);
  }, []);

  return (
    <BusinessListUiContext.Provider
      value={{
        viewMode,
        setViewMode,
        isNearbyEnabled,
        setIsNearbyEnabled,
        syncLocality,
        enableNearbyForLocality,
        location,
      }}
    >
      {children}
    </BusinessListUiContext.Provider>
  );
}

export function useOptionalBusinessListUi(): BusinessListUiState | null {
  return useContext(BusinessListUiContext);
}
