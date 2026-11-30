import { z } from 'zod';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../../../shared/contract/constants.js';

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
  })
  .meta({ id: 'RegisterBody' });

// Respuesta 201. Nunca incluye passwordHash ni tokens (docs/api.md).
export const registerResponseSchema = z
  .object({
    id: z.string().meta({ example: 'b3f1c2d4-0000-4000-8000-000000000000' }),
    email: z.email().meta({ example: 'duena@ejemplo.com' }),
  })
  .meta({ id: 'RegisterResponse' });

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type RegisterResponse = z.infer<typeof registerResponseSchema>;
