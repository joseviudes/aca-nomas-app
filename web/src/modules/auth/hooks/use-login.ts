'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { ApiError } from '@/shared/api/api-error';
import { loginCustomer } from '../api/auth.api';
import { getLoginErrorMessage } from '../domain/auth-error-message';
import { safeRedirect } from '../domain/safe-redirect';
import type { LoginFormValues } from '../schemas/auth.schema';
import { useAuth } from './auth-context';

export function useLogin(nextPath?: string | null) {
  const router = useRouter();
  const { setSessionUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (values: LoginFormValues) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const user = await loginCustomer(values);
        setSessionUser(user);
        router.push(safeRedirect(nextPath));
      } catch (err) {
        const code = err instanceof ApiError ? err.code : null;
        setError(getLoginErrorMessage(code));
      } finally {
        setIsSubmitting(false);
      }
    },
    [nextPath, router, setSessionUser],
  );

  return { submit, isSubmitting, error };
}
