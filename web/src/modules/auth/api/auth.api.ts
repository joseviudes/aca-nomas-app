import { http } from '@/shared/api/http-client';
import {
  registerResponseSchema,
  sessionUserSchema,
  type LoginFormValues,
  type RegisterFormValues,
  type RegisterResponse,
  type SessionUser,
} from '../schemas/auth.schema';

// Consulta la sesión vigente usando la cookie httpOnly del navegador.
export function getCurrentSession(): Promise<SessionUser> {
  return http.get('/auth/me', { schema: sessionUserSchema, cache: 'no-store' });
}

export function loginCustomer(input: LoginFormValues): Promise<SessionUser> {
  return http.post('/auth/login', input, { schema: sessionUserSchema });
}

// Registra explícitamente una cuenta de cliente en la web pública.
export function registerCustomer(input: RegisterFormValues): Promise<RegisterResponse> {
  return http.post(
    '/auth/register',
    { ...input, role: 'customer' },
    { schema: registerResponseSchema },
  );
}

export function logoutCustomer(): Promise<void> {
  return http.post<void>('/auth/logout');
}
