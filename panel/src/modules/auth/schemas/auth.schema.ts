import { z } from 'zod';

// Esquema del formulario de registro del dueño (US-12).
export const registerFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Ingresá tu correo electrónico')
    .pipe(z.email('Ingresá un correo electrónico válido').toLowerCase()),
  password: z
    .string()
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(72, 'La contraseña no puede superar los 72 caracteres'),
});

// Respuesta 201 de POST /api/auth/register.
export const registerResponseSchema = z.object({
  id: z.string(),
  email: z.email(),
});

export type RegisterFormValues = z.infer<typeof registerFormSchema>;
export type RegisterResponse = z.infer<typeof registerResponseSchema>;
