import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ApiError } from '../../../shared/api/api-error';
import { logoutOwner } from '../api/auth.api';
import { getLogoutErrorMessage } from '../domain/auth-error-message';
import { useSession } from './session-context';

export function useLogout() {
  const navigate = useNavigate();
  const { clearSession } = useSession();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  async function submitLogout(): Promise<void> {
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      await logoutOwner();
      clearSession();
      navigate('/ingresar', { replace: true });
    } catch (error) {
      setLogoutError(getLogoutErrorMessage(error instanceof ApiError ? error.code : null));
    } finally {
      setIsLoggingOut(false);
    }
  }

  return {
    isLoggingOut,
    logoutError,
    submitLogout,
  };
}
