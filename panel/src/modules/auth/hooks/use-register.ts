import { useState } from 'react';
import { ApiError } from '../../../shared/api/api-error';
import { registerOwner } from '../api/auth.api';
import { getRegisterErrorMessage } from '../domain/auth-error-message';
import type { RegisterFormValues, RegisterResponse } from '../schemas/auth.schema';

export function useRegister() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [registeredUser, setRegisteredUser] = useState<RegisterResponse | null>(null);

  async function submitRegister(values: RegisterFormValues): Promise<void> {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const user = await registerOwner(values);
      setRegisteredUser(user);
    } catch (error) {
      setApiError(getRegisterErrorMessage(error instanceof ApiError ? error.code : null));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    isSubmitting,
    apiError,
    registeredUser,
    submitRegister,
  };
}
