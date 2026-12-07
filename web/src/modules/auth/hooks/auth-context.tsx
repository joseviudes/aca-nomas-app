'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { setUnauthorizedListener } from '@/shared/api/http-client';
import { getCurrentSession, logoutCustomer } from '../api/auth.api';
import type { SessionUser } from '../schemas/auth.schema';

export type AuthStatus = 'loading' | 'authenticated' | 'guest';

type AuthContextValue = {
  status: AuthStatus;
  user: SessionUser | null;
  setSessionUser: (user: SessionUser | null) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const defaultAuthContext: AuthContextValue = {
  status: 'guest',
  user: null,
  setSessionUser: () => {},
  logout: async () => {},
  refreshSession: async () => {},
};

const AuthContext = createContext<AuthContextValue>(defaultAuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<SessionUser | null>(null);

  const setSessionUser = useCallback((nextUser: SessionUser | null) => {
    setUser(nextUser);
    setStatus(nextUser ? 'authenticated' : 'guest');
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const current = await getCurrentSession();
      setUser(current);
      setStatus('authenticated');
    } catch {
      setUser(null);
      setStatus('guest');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    // Al expirar la cookie en cualquier petición, limpia la sesión local de inmediato.
    setUnauthorizedListener(() => {
      if (!cancelled) {
        setUser(null);
        setStatus('guest');
      }
    });

    getCurrentSession()
      .then((current) => {
        if (!cancelled) {
          setUser(current);
          setStatus('authenticated');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null);
          setStatus('guest');
        }
      });

    return () => {
      cancelled = true;
      setUnauthorizedListener(null);
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutCustomer();
    } finally {
      setUser(null);
      setStatus('guest');
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, setSessionUser, logout, refreshSession }),
    [status, user, setSessionUser, logout, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Seguro fuera de AuthProvider (por ejemplo, en pruebas unitarias aisladas): devuelve estado guest.
export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
