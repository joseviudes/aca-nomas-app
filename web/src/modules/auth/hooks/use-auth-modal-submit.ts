'use client';

import { useCallback, useState } from 'react';
import { ApiError } from '@/shared/api/api-error';
import { loginCustomer, registerCustomer } from '../api/auth.api';
import { getLoginErrorMessage, getRegisterErrorMessage } from '../domain/auth-error-message';
import type { LoginFormValues, RegisterFormValues, SessionUser } from '../schemas/auth.schema';

// Encapsula el envío de inicio de sesión y registro desde el modal para aislar los llamados a la API.
export function useAuthModalSubmit(onSuccess: (user: SessionUser) => void) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const clearServerError = useCallback(() => {
    setServerError(null);
  }, []);

  const submitLogin = useCallback(
    async (values: LoginFormValues) => {
      setIsSubmitting(true);
      setServerError(null);
      try {
        const user = await loginCustomer(values);
        onSuccess(user);
      } catch (err) {
        const code = err instanceof ApiError ? err.code : null;
        setServerError(getLoginErrorMessage(code));
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  const submitRegister = useCallback(
    async (values: RegisterFormValues) => {
      setIsSubmitting(true);
      setServerError(null);
      try {
        // Registra como customer e inicia sesión en seguida para dejar la cookie httpOnly activa.
        await registerCustomer(values);
        const user = await loginCustomer({ email: values.email, password: values.password });
        onSuccess(user);
      } catch (err) {
        const code = err instanceof ApiError ? err.code : null;
        setServerError(getRegisterErrorMessage(code));
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess],
  );

  return {
    isSubmitting,
    serverError,
    clearServerError,
    submitLogin,
    submitRegister,
  };
}
