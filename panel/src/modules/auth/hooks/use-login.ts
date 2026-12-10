import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ApiError } from '../../../shared/api/api-error';
import { loginOwner } from '../api/auth.api';
import { getLoginErrorMessage } from '../domain/auth-error-message';
import { getDefaultPathForRole, getSafeRedirectPath } from '../domain/redirect-path';
import type { LoginFormValues } from '../schemas/auth.schema';
import { useSession } from './session-context';

export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuthenticatedUser } = useSession();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  async function submitLogin(values: LoginFormValues): Promise<void> {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const user = await loginOwner(values);
      setAuthenticatedUser(user);
      navigate(getSafeRedirectPath(location.state, getDefaultPathForRole(user.role)), {
        replace: true,
      });
    } catch (error) {
      setApiError(getLoginErrorMessage(error instanceof ApiError ? error.code : null));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    isSubmitting,
    apiError,
    submitLogin,
  };
}
