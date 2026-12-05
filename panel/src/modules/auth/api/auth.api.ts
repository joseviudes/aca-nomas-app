import { http } from '../../../shared/api/http-client';
import {
  registerResponseSchema,
  sessionUserSchema,
  type LoginFormValues,
  type RegisterFormValues,
  type RegisterResponse,
  type SessionUser,
} from '../schemas/auth.schema';

export function registerOwner(input: RegisterFormValues): Promise<RegisterResponse> {
  return http.post('/auth/register', input, { schema: registerResponseSchema });
}

export function loginOwner(input: LoginFormValues): Promise<SessionUser> {
  return http.post('/auth/login', input, { schema: sessionUserSchema });
}

export function logoutOwner(): Promise<void> {
  return http.post<void>('/auth/logout');
}

export function getCurrentSession(): Promise<SessionUser> {
  return http.get('/auth/me', { schema: sessionUserSchema });
}
