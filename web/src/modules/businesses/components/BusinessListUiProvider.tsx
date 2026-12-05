'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { useVisitorLocation, type VisitorLocationState } from '../hooks/use-visitor-location';
import type { ListViewMode } from './MapViewToggle';

export type BusinessListUiState = {
  viewMode: ListViewMode;
  setViewMode: (view: ListViewMode) => void;
  location: VisitorLocationState;
};

const BusinessListUiContext = createContext<BusinessListUiState | null>(null);

// Mantiene el modo Lista/Mapa y la ubicación del visitante por fuera del <Suspense key=...>
// para que cambiar de rubro, "Abierto ahora" o página no reinicie la vista ni la geolocalización.
export function BusinessListUiProvider({ children }: { children: ReactNode }) {
  const [viewMode, setViewMode] = useState<ListViewMode>('list');
  const location = useVisitorLocation();

  return (
    <BusinessListUiContext.Provider value={{ viewMode, setViewMode, location }}>
      {children}
    </BusinessListUiContext.Provider>
  );
}

export function useOptionalBusinessListUi(): BusinessListUiState | null {
  return useContext(BusinessListUiContext);
}
