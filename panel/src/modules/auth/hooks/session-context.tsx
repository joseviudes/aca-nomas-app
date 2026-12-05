import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ApiError } from '../../../shared/api/api-error';
import { setUnauthorizedListener } from '../../../shared/api/http-client';
import { getCurrentSession } from '../api/auth.api';
import type { SessionUser } from '../schemas/auth.schema';

export type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

type SessionContextValue = {
  status: SessionStatus;
  user: SessionUser | null;
  setAuthenticatedUser: (user: SessionUser) => void;
  clearSession: () => void;
  refreshSession: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [user, setUser] = useState<SessionUser | null>(null);
  const requestIdRef = useRef(0);

  const setAuthenticatedUser = useCallback((nextUser: SessionUser) => {
    requestIdRef.current += 1;
    setUser(nextUser);
    setStatus('authenticated');
  }, []);

  const clearSession = useCallback(() => {
    requestIdRef.current += 1;
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const refreshSession = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setStatus('loading');

    try {
      const sessionUser = await getCurrentSession();
      if (requestId !== requestIdRef.current) return;
      setUser(sessionUser);
      setStatus('authenticated');
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      setUser(null);
      if (error instanceof ApiError && error.status === 401) {
        setStatus('unauthenticated');
        return;
      }
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    let active = true;
    const requestId = ++requestIdRef.current;

    getCurrentSession()
      .then((sessionUser) => {
        if (!active || requestId !== requestIdRef.current) return;
        setUser(sessionUser);
        setStatus('authenticated');
      })
      .catch((error: unknown) => {
        if (!active || requestId !== requestIdRef.current) return;
        setUser(null);
        if (error instanceof ApiError && error.status === 401) {
          setStatus('unauthenticated');
          return;
        }
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedListener(clearSession);
    return () => {
      setUnauthorizedListener(null);
    };
  }, [clearSession]);

  const value = useMemo<SessionContextValue>(
    () => ({
      status,
      user,
      setAuthenticatedUser,
      clearSession,
      refreshSession,
    }),
    [status, user, setAuthenticatedUser, clearSession, refreshSession],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession debe usarse dentro de SessionProvider');
  }
  return context;
}
