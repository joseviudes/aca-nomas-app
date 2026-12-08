'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { ApiError } from '@/shared/api/api-error';
import { loginCustomer, registerCustomer } from '../api/auth.api';
import { getRegisterErrorMessage } from '../domain/auth-error-message';
import { safeRedirect } from '../domain/safe-redirect';
import type { RegisterFormValues } from '../schemas/auth.schema';
import { useAuth } from './auth-context';

export function useRegister(nextPath?: string | null) {
  const router = useRouter();
  const { setSessionUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = useCallback(
    async (values: RegisterFormValues) => {
      setIsSubmitting(true);
      setError(null);
      try {
        // Registra como customer e inicia sesión en seguida para dejar la cookie httpOnly activa.
        await registerCustomer(values);
        const user = await loginCustomer({ email: values.email, password: values.password });
        setSessionUser(user);
        router.push(safeRedirect(nextPath));
      } catch (err) {
        const code = err instanceof ApiError ? err.code : null;
        setError(getRegisterErrorMessage(code));
      } finally {
        setIsSubmitting(false);
      }
    },
    [nextPath, router, setSessionUser],
  );

  return { submit, isSubmitting, error };
}
