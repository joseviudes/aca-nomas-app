import { z } from 'zod';
import {
  MAX_PASSWORD_LENGTH,
  MAX_USER_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  USER_ROLES,
} from '@/shared/api/contract/api-constants.generated';

const normalizedEmailSchema = z
  .string()
  .trim()
  .min(1, 'Ingresá tu correo electrónico')
  .pipe(z.email('Ingresá un correo electrónico válido').toLowerCase());

// Esquema del formulario de ingreso del cliente en la web pública.
// No exige mínimo de 8 caracteres para respetar el contrato de login (D-63).
export const loginFormSchema = z.object({
  email: normalizedEmailSchema,
  password: z
    .string()
    .min(1, 'Ingresá tu contraseña')
    .max(
      MAX_PASSWORD_LENGTH,
      `La contraseña no puede superar los ${MAX_PASSWORD_LENGTH} caracteres`,
    ),
});

// Esquema del formulario de registro del cliente en la web pública.
export const registerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Ingresá tu nombre')
    .max(MAX_USER_NAME_LENGTH, `El nombre no puede superar los ${MAX_USER_NAME_LENGTH} caracteres`),
  email: normalizedEmailSchema,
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
  name: z.string().nullable().default(null),
  email: z.email(),
  role: z.enum(USER_ROLES),
});

// Respuesta 200 de POST /api/auth/login y GET /api/auth/me.
export const sessionUserSchema = z.object({
  id: z.string(),
  name: z.string().nullable().default(null),
  email: z.email(),
  role: z.enum(USER_ROLES),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type RegisterFormValues = z.infer<typeof registerFormSchema>;
export type RegisterResponse = z.infer<typeof registerResponseSchema>;
export type SessionUser = z.infer<typeof sessionUserSchema>;
