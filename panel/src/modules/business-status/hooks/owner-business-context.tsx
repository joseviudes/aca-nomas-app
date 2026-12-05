import { createContext, useContext, type ReactNode } from 'react';
import { useBusinessStatus } from './use-business-status';

export type OwnerBusinessContextValue = ReturnType<typeof useBusinessStatus>;

const OwnerBusinessContext = createContext<OwnerBusinessContextValue | null>(null);

// Comparte el negocio activo y su estado entre el layout del panel y las pantallas hijas.
export function OwnerBusinessProvider({ children }: { children: ReactNode }) {
  const value = useBusinessStatus();
  return <OwnerBusinessContext.Provider value={value}>{children}</OwnerBusinessContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOwnerBusinessContext(): OwnerBusinessContextValue {
  const value = useContext(OwnerBusinessContext);
  if (value === null) {
    throw new Error('useOwnerBusinessContext debe usarse dentro de OwnerBusinessProvider.');
  }
  return value;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOptionalOwnerBusinessContext(): OwnerBusinessContextValue | null {
  return useContext(OwnerBusinessContext);
}
