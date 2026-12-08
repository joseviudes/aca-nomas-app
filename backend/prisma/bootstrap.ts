// Carga inicial segura e idempotente para cualquier entorno (incluida producción).
// Nunca borra filas: actualiza o crea las localidades y rubros base y, si se configuran
// ADMIN_EMAIL y ADMIN_PASSWORD, crea la cuenta administradora sin sobrescribir una existente.

import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { assertValidTimezone } from '../src/modules/opening-hours/domain/invalid-timezone.error.js';
import {
  CONTROL_CHARACTERS,
  MAX_PASSWORD_LENGTH,
  MAX_USER_NAME_LENGTH,
  MIN_PASSWORD_LENGTH,
} from '../src/shared/contract/constants.js';
import { CATEGORIES, LOCALITIES } from './catalog.js';

const DEFAULT_ADMIN_NAME = 'Administrador';

const databaseUrlSchema = z.url({ protocol: /^postgres(ql)?$/ });

const bootstrapAdminSchema = z.object({
  email: z.string().trim().pipe(z.email().toLowerCase()),
  password: z.string().min(MIN_PASSWORD_LENGTH).max(MAX_PASSWORD_LENGTH),
  name: z
    .string()
    .trim()
    .min(1)
    .max(MAX_USER_NAME_LENGTH)
    .refine((value) => !CONTROL_CHARACTERS.test(value), {
      message: 'ADMIN_NAME no puede contener caracteres de control.',
    }),
});

export interface BootstrapAdminInput {
  email: string;
  password: string;
  name: string;
}

// Valida las variables opcionales del administrador inicial sin depender de la base de datos.
export function parseBootstrapAdminEnv(env: NodeJS.ProcessEnv): BootstrapAdminInput | null {
  const rawEmail = env.ADMIN_EMAIL?.trim();
  const rawPassword = env.ADMIN_PASSWORD;

  const hasEmail = rawEmail !== undefined && rawEmail.length > 0;
  const hasPassword = rawPassword !== undefined && rawPassword.length > 0;

  if (!hasEmail && !hasPassword) {
    return null;
  }

  if (!hasEmail || !hasPassword) {
    throw new Error('ADMIN_EMAIL y ADMIN_PASSWORD deben definirse juntos.');
  }

  const rawName = env.ADMIN_NAME?.trim();
  const name = rawName && rawName.length > 0 ? rawName : DEFAULT_ADMIN_NAME;

  const parsed = bootstrapAdminSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
    name,
  });

  if (!parsed.success) {
    throw new Error(`Variables de administrador inválidas:\n${z.prettifyError(parsed.error)}`);
  }

  return parsed.data;
}

async function main(): Promise<void> {
  const databaseUrl = databaseUrlSchema.safeParse(process.env.DATABASE_URL);
  if (!databaseUrl.success) {
    throw new Error('DATABASE_URL es obligatoria y debe ser una URL válida de PostgreSQL.');
  }

  const admin = parseBootstrapAdminEnv(process.env);
  const passwordHash = admin ? await bcrypt.hash(admin.password, 10) : null;

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl.data }),
  });

  try {
    await prisma.$transaction(
      async (tx) => {
        for (const locality of LOCALITIES) {
          // Una zona inválida rompe el estado y el horario de todos los negocios de la localidad (D-51).
          assertValidTimezone(locality.timezone);
          await tx.locality.upsert({
            where: { slug: locality.slug },
            create: locality,
            update: {
              name: locality.name,
              province: locality.province,
              latitude: locality.latitude,
              longitude: locality.longitude,
              timezone: locality.timezone,
            },
          });
        }

        for (const category of CATEGORIES) {
          await tx.category.upsert({
            where: { slug: category.slug },
            create: category,
            update: { name: category.name },
          });
        }

        if (admin && passwordHash) {
          // update vacío: volver a correr el bootstrap nunca pisa la contraseña ni el rol de una cuenta existente.
          await tx.user.upsert({
            where: { email: admin.email },
            create: {
              email: admin.email,
              name: admin.name,
              passwordHash,
              role: 'admin',
            },
            update: {},
          });
        }
      },
      { timeout: 30_000 },
    );

    const adminSummary = admin
      ? ` y cuenta administradora verificada (${admin.email})`
      : ' (sin variables ADMIN_EMAIL/ADMIN_PASSWORD)';
    console.log(
      `Bootstrap listo: ${LOCALITIES.length} localidades, ${CATEGORIES.length} rubros${adminSummary}.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

const isDirectExecution =
  process.argv[1] !== undefined && fileURLToPath(import.meta.url) === resolve(process.argv[1]);

if (isDirectExecution) {
  void main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
