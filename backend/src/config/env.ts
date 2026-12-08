import { z } from 'zod';

// La web pública (3001) y el panel (3002). Solo fuera de producción (D-28).
const DEV_CORS_ORIGINS = 'http://localhost:3001,http://localhost:3002';

// Correo al que llegan avisos de moderación fuera de producción.
const DEV_ADMIN_NOTIFICATION_EMAIL = 'admin@example.com';

// Dirección del panel de administración fuera de producción.
const DEV_PANEL_URL = 'http://localhost:3002';

// Firma de los JWT de sesión (D-10). Solo fuera de producción; es un valor público, sirve nada más
// para desarrollar y probar. En producción no hay valor por defecto.
const DEV_JWT_SECRET = 'clave-solo-para-desarrollo-no-usar-en-produccion';

// HS256 pide una clave de al menos 256 bits (32 caracteres).
const MIN_JWT_SECRET_LENGTH = 32;

// Lista separada por comas. Se guarda solo el origen (sin "/" final) porque así lo manda el navegador.
const corsOriginsSchema = z
  .string()
  .transform((value) =>
    value
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  )
  .pipe(z.array(z.url({ protocol: /^https?$/ })).min(1))
  .transform((origins) => origins.map((origin) => new URL(origin).origin));

// Lo que el resto del código necesita saber del almacenamiento, ya resuelto y sin opciones sueltas.
export type StorageConfig =
  | { driver: 'local'; directory: string; publicUrl: string }
  | { driver: 'supabase'; url: string; serviceRoleKey: string; bucket: string };

// Configuración resuelta del servicio de correo (D-06).
export type EmailConfig =
  { driver: 'console' } | { driver: 'resend'; apiKey: string; from: string };

interface EmailEnv {
  EMAIL_DRIVER: 'console' | 'resend';
  EMAIL_FROM?: string | undefined;
  RESEND_API_KEY?: string | undefined;
}

function resolveEmail(env: EmailEnv, ctx: z.RefinementCtx): EmailConfig | undefined {
  if (env.EMAIL_DRIVER === 'console') {
    return { driver: 'console' };
  }

  const { RESEND_API_KEY: apiKey, EMAIL_FROM: from } = env;
  if (apiKey === undefined || from === undefined) {
    for (const name of ['RESEND_API_KEY', 'EMAIL_FROM']) {
      if (env[name as keyof EmailEnv] === undefined) {
        ctx.addIssue({
          code: 'custom',
          path: [name],
          message: 'Es obligatoria con EMAIL_DRIVER=resend',
        });
      }
    }
    return undefined;
  }

  return { driver: 'resend', apiKey, from };
}

interface StorageEnv {
  NODE_ENV: 'development' | 'test' | 'production';
  PORT: number;
  STORAGE_DRIVER?: 'local' | 'supabase' | undefined;
  STORAGE_LOCAL_DIR: string;
  STORAGE_PUBLIC_URL?: string | undefined;
  SUPABASE_URL?: string | undefined;
  SUPABASE_SERVICE_ROLE_KEY?: string | undefined;
  SUPABASE_STORAGE_BUCKET?: string | undefined;
}

// En producción hay que elegir el driver a propósito: si no, las fotos irían al disco del
// contenedor y se perderían en el próximo despliegue sin que nada lo avise. Con `supabase` faltan
// la URL, la clave y el bucket; con `local` en producción, la dirección pública (sin ella las URLs
// apuntarían a localhost).
function resolveStorage(env: StorageEnv, ctx: z.RefinementCtx): StorageConfig | undefined {
  const isProduction = env.NODE_ENV === 'production';
  const driver = env.STORAGE_DRIVER ?? (isProduction ? undefined : 'local');
  if (driver === undefined) {
    ctx.addIssue({
      code: 'custom',
      path: ['STORAGE_DRIVER'],
      message: 'Es obligatoria en producción (local o supabase)',
    });
    return undefined;
  }

  if (driver === 'local') {
    if (isProduction && env.STORAGE_PUBLIC_URL === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['STORAGE_PUBLIC_URL'],
        message: 'Es obligatoria en producción con STORAGE_DRIVER=local',
      });
      return undefined;
    }
    const publicUrl = env.STORAGE_PUBLIC_URL ?? `http://localhost:${String(env.PORT)}/uploads`;
    return { driver, directory: env.STORAGE_LOCAL_DIR, publicUrl };
  }

  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: serviceRoleKey } = env;
  const { SUPABASE_STORAGE_BUCKET: bucket } = env;
  if (url === undefined || serviceRoleKey === undefined || bucket === undefined) {
    for (const name of ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_STORAGE_BUCKET']) {
      if (env[name as keyof StorageEnv] === undefined) {
        ctx.addIssue({
          code: 'custom',
          path: [name],
          message: 'Es obligatoria con STORAGE_DRIVER=supabase',
        });
      }
    }
    return undefined;
  }
  return { driver, url, serviceRoleKey, bucket };
}

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    // Cantidad de proxies inversos delante de la API (0 desactiva trust proxy). En producción es 1 por defecto.
    TRUST_PROXY: z.string().regex(/^\d+$/).transform(Number).optional(),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    CORS_ORIGINS: z.string().optional(),
    JWT_SECRET: z.string().min(MIN_JWT_SECRET_LENGTH).optional(),
    // SameSite de la cookie de sesión (D-10). Con la web, el panel y la API en el mismo sitio alcanza
    // `lax`; si están en dominios distintos hace falta `none` (que exige HTTPS).
    COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
    // Dónde se guardan las fotos (D-14, D-68): `local` en el disco de la API, `supabase` en Supabase
    // Storage. Fuera de producción es `local` por defecto.
    STORAGE_DRIVER: z.enum(['local', 'supabase']).optional(),
    // Driver local: la carpeta y la dirección pública con la que la API la sirve.
    STORAGE_LOCAL_DIR: z.string().min(1).default('uploads'),
    STORAGE_PUBLIC_URL: z.url({ protocol: /^https?$/ }).optional(),
    // Driver supabase: el proyecto, la clave de servicio (secreta) y el bucket público.
    SUPABASE_URL: z.url({ protocol: /^https?$/ }).optional(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
    SUPABASE_STORAGE_BUCKET: z.string().min(1).optional(),
    // Servicio de correo transaccional: `console` en desarrollo y `resend` en producción.
    EMAIL_DRIVER: z.enum(['console', 'resend']).default('console'),
    EMAIL_FROM: z.string().min(1).optional(),
    RESEND_API_KEY: z.string().min(1).optional(),
    // Correo del administrador que recibe avisos de solicitudes pendientes.
    ADMIN_NOTIFICATION_EMAIL: z.email().optional(),
    // Dirección base del panel para armar enlaces de revisión en los correos.
    PANEL_URL: z.url({ protocol: /^https?$/ }).default(DEV_PANEL_URL),
  })
  // En producción CORS_ORIGINS y JWT_SECRET no tienen valor por defecto: si faltan, el servidor no
  // arranca. Con un default, la API arrancaría aceptando solo localhost y la web fallaría sin que
  // nada lo avise.
  .transform((env, ctx) => {
    const raw = env.CORS_ORIGINS ?? (env.NODE_ENV === 'production' ? undefined : DEV_CORS_ORIGINS);
    if (raw === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['CORS_ORIGINS'],
        message: 'Es obligatoria en producción',
      });
      return z.NEVER;
    }

    const origins = corsOriginsSchema.safeParse(raw);
    if (!origins.success) {
      for (const issue of origins.error.issues) {
        ctx.addIssue({ code: 'custom', path: ['CORS_ORIGINS'], message: issue.message });
      }
      return z.NEVER;
    }

    // Sin JWT_SECRET en producción, cualquiera que conozca el valor de desarrollo podría firmar sesiones.
    const jwtSecret =
      env.JWT_SECRET ?? (env.NODE_ENV === 'production' ? undefined : DEV_JWT_SECRET);
    if (jwtSecret === undefined) {
      ctx.addIssue({
        code: 'custom',
        path: ['JWT_SECRET'],
        message: 'Es obligatoria en producción',
      });
      return z.NEVER;
    }

    const storage = resolveStorage(env, ctx);
    if (storage === undefined) return z.NEVER;

    const email = resolveEmail(env, ctx);
    if (email === undefined) return z.NEVER;

    const adminNotificationEmail =
      env.ADMIN_NOTIFICATION_EMAIL ??
      (env.NODE_ENV === 'production' ? undefined : DEV_ADMIN_NOTIFICATION_EMAIL);
    const panelUrl = env.PANEL_URL.replace(/\/+$/, '');
    const trustProxy = env.TRUST_PROXY ?? (env.NODE_ENV === 'production' ? 1 : 0);

    return {
      ...env,
      TRUST_PROXY: trustProxy,
      CORS_ORIGINS: origins.data,
      JWT_SECRET: jwtSecret,
      STORAGE: storage,
      EMAIL: email,
      ADMIN_NOTIFICATION_EMAIL: adminNotificationEmail,
      PANEL_URL: panelUrl,
    };
  });

export type Env = z.infer<typeof envSchema>;

export class EnvValidationError extends Error {
  constructor(details: string) {
    super(`Variables de entorno inválidas:\n${details}`);
    this.name = 'EnvValidationError';
  }
}

// Recibe el origen por parámetro para poder probarla sin tocar process.env.
export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new EnvValidationError(z.prettifyError(result.error));
  }
  return result.data;
}

// Se valida al importar: si falta o está mal una variable, el servidor no arranca.
export const env = parseEnv(process.env);
