import { http } from '../../../shared/api/http-client';
import {
  registerResponseSchema,
  type RegisterFormValues,
  type RegisterResponse,
} from '../schemas/auth.schema';

export function registerOwner(input: RegisterFormValues): Promise<RegisterResponse> {
  return http.post('/auth/register', input, { schema: registerResponseSchema });
}
