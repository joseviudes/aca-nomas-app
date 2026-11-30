import { z } from 'zod';
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
} from '../../../shared/api/contract/api-constants.generated';

// Esquema del formulario de registro del dueño (US-12).
export const registerFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Ingresá tu correo electrónico')
    .pipe(z.email('Ingresá un correo electrónico válido').toLowerCase()),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`)
    .max(
      MAX_PASSWORD_LENGTH,
      `La contraseña no puede superar los ${MAX_PASSWORD_LENGTH} caracteres`,
    ),
});

// Respuesta 201 de POST /api/auth/register.
export const registerResponseSchema = z.object({
  id: z.string(),
  email: z.email(),
});

export type RegisterFormValues = z.infer<typeof registerFormSchema>;
export type RegisterResponse = z.infer<typeof registerResponseSchema>;
