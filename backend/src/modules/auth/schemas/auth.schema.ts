import { z } from 'zod';
import {
  CONTROL_CHARACTERS,
  MAX_PASSWORD_LENGTH,
  MAX_USER_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  REGISTERABLE_ROLES,
  USER_ROLES,
} from '../../../shared/contract/constants.js';

const userNameSchema = z
  .string()
  .refine((value) => !CONTROL_CHARACTERS.test(value), {
    message: 'No puede contener caracteres de control',
  })
  .trim()
  .max(MAX_USER_NAME_LENGTH)
  .nullable()
  .transform((value) => (value === null || value === '' ? null : value))
  .meta({
    description: `Nombre visible del usuario (opcional, hasta ${MAX_USER_NAME_LENGTH} caracteres)`,
    example: 'Lucía Gómez',
  });

// Cuerpo de POST /api/auth/register (US-12).
export const registerBodySchema = z
  .object({
    // Se guarda siempre en minúsculas y sin espacios alrededor (lo pide el modelo User de schema.prisma).
    email: z.string().trim().pipe(z.email().toLowerCase()).meta({ example: 'duena@ejemplo.com' }),
    // bcrypt ignora lo que pase de 72 bytes, por eso el tope.
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH)
      .max(MAX_PASSWORD_LENGTH)
      .meta({ example: 'una-clave-segura' }),
    name: userNameSchema.optional(),
    // Si no se envía, crea una cuenta de dueño para mantener compatibilidad con el panel.
    role: z.enum(REGISTERABLE_ROLES).optional().meta({
      example: 'owner',
      description: 'Rol de la cuenta: owner (por defecto) o customer. Nunca admin',
    }),
  })
  .meta({ id: 'RegisterBody' });

// Respuesta 201. Nunca incluye passwordHash ni tokens (docs/api.md).
export const registerResponseSchema = z
  .object({
    id: z.string().meta({ example: 'b3f1c2d4-0000-4000-8000-000000000000' }),
    email: z.email().meta({ example: 'duena@ejemplo.com' }),
    name: z.string().nullable().meta({ example: 'Lucía Gómez' }),
    role: z.enum(USER_ROLES).meta({ example: 'owner' }),
  })
  .meta({ id: 'RegisterResponse' });

// Cuerpo de POST /api/auth/login (US-13). La contraseña no se vuelve a validar contra el largo mínimo:
// una cuenta vieja no tiene por qué cumplir las reglas de hoy, y el error nunca dice cuál dato falló.
export const loginBodySchema = z
  .object({
    email: z.string().trim().pipe(z.email().toLowerCase()).meta({ example: 'duena@ejemplo.com' }),
    password: z.string().min(1).max(MAX_PASSWORD_LENGTH).meta({ example: 'una-clave-segura' }),
  })
  .meta({ id: 'LoginBody' });

// Quién es la sesión actual. Es la respuesta de login y de GET /api/auth/me (US-13, US-14).
// Nunca incluye passwordHash ni el token: el token viaja solo en la cookie httpOnly (D-10).
export const sessionUserSchema = z
  .object({
    id: z.string().meta({ example: 'b3f1c2d4-0000-4000-8000-000000000000' }),
    email: z.email().meta({ example: 'duena@ejemplo.com' }),
    name: z.string().nullable().meta({ example: 'Lucía Gómez' }),
    role: z.enum(USER_ROLES).meta({ example: 'owner' }),
  })
  .meta({ id: 'SessionUser' });

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type RegisterResponse = z.infer<typeof registerResponseSchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type SessionUser = z.infer<typeof sessionUserSchema>;
