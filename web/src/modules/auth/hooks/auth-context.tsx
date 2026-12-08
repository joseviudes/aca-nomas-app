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
import { AuthModal, type AuthModalMode } from '../components/AuthModal';
import type { SessionUser } from '../schemas/auth.schema';

export type AuthStatus = 'loading' | 'authenticated' | 'guest';

export type AuthModalOptions = {
  hint?: string;
  onAuthenticated?: () => void;
};

type AuthModalState = {
  mode: AuthModalMode;
  hint?: string;
  onAuthenticated?: () => void;
};

type AuthContextValue = {
  status: AuthStatus;
  user: SessionUser | null;
  setSessionUser: (user: SessionUser | null) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  openAuthModal: (mode: AuthModalMode, options?: AuthModalOptions) => void;
  closeAuthModal: () => void;
};

const defaultAuthContext: AuthContextValue = {
  status: 'guest',
  user: null,
  setSessionUser: () => {},
  logout: async () => {},
  refreshSession: async () => {},
  openAuthModal: () => {},
  closeAuthModal: () => {},
};

const AuthContext = createContext<AuthContextValue>(defaultAuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<SessionUser | null>(null);
  const [modalState, setModalState] = useState<AuthModalState | null>(null);

  const setSessionUser = useCallback((nextUser: SessionUser | null) => {
    setUser(nextUser);
    setStatus(nextUser ? 'authenticated' : 'guest');
  }, []);

  const openAuthModal = useCallback((mode: AuthModalMode, options?: AuthModalOptions) => {
    setModalState({
      mode,
      hint: options?.hint,
      onAuthenticated: options?.onAuthenticated,
    });
  }, []);

  const closeAuthModal = useCallback(() => {
    setModalState(null);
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

  const handleModalSuccess = useCallback(
    (authenticatedUser: SessionUser) => {
      const callback = modalState?.onAuthenticated;
      setSessionUser(authenticatedUser);
      setModalState(null);
      callback?.();
    },
    [modalState, setSessionUser],
  );

  const handleModalModeChange = useCallback((nextMode: AuthModalMode) => {
    setModalState((prev) => (prev ? { ...prev, mode: nextMode } : null));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      setSessionUser,
      logout,
      refreshSession,
      openAuthModal,
      closeAuthModal,
    }),
    [status, user, setSessionUser, logout, refreshSession, openAuthModal, closeAuthModal],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {modalState && (
        <AuthModal
          mode={modalState.mode}
          hint={modalState.hint}
          onModeChange={handleModalModeChange}
          onClose={closeAuthModal}
          onSuccess={handleModalSuccess}
        />
      )}
    </AuthContext.Provider>
  );
}

// Seguro fuera de AuthProvider (por ejemplo, en pruebas unitarias aisladas): devuelve estado guest.
export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
