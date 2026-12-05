'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { useVisitorLocation, type VisitorLocationState } from '../hooks/use-visitor-location';
import type { ListViewMode } from './MapViewToggle';

export type BusinessListUiState = {
  viewMode: ListViewMode;
  setViewMode: (view: ListViewMode) => void;
  isNearbyEnabled: boolean;
  setIsNearbyEnabled: (enabled: boolean) => void;
  location: VisitorLocationState;
};

const BusinessListUiContext = createContext<BusinessListUiState | null>(null);

// Mantiene el modo Lista/Mapa, el toggle "Cerca mío" y la ubicación del visitante por fuera del
// <Suspense key=...> para que cambiar de rubro, "Abierto ahora" o página no reinicie el estado.
export function BusinessListUiProvider({ children }: { children: ReactNode }) {
  const [viewMode, setViewMode] = useState<ListViewMode>('list');
  const [isNearbyEnabled, setIsNearbyEnabled] = useState(true);
  const location = useVisitorLocation();

  return (
    <BusinessListUiContext.Provider
      value={{ viewMode, setViewMode, isNearbyEnabled, setIsNearbyEnabled, location }}
    >
      {children}
    </BusinessListUiContext.Provider>
  );
}

export function useOptionalBusinessListUi(): BusinessListUiState | null {
  return useContext(BusinessListUiContext);
}
