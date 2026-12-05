import { z } from 'zod';

const DEV_API_URL = 'http://localhost:3000/api';
const DEV_WEB_URL = 'http://localhost:3001';

function requiredPublicUrl(devDefault: string, isProduction: boolean) {
  return (
    z
      .url({ protocol: /^https?$/ })
      .optional()
      // En producción no hay valor por defecto: con localhost, el panel cargaría apuntando a una
      // dirección local. Mejor que falle al abrir, con el motivo en la consola.
      .transform((url, ctx) => {
        const value = url ?? (isProduction ? undefined : devDefault);
        if (value === undefined) {
          ctx.addIssue({ code: 'custom', message: 'Es obligatoria en producción' });
          return z.NEVER;
        }
        // Sin "/" final, así las rutas se arman siempre sin barras duplicadas.
        return value.replace(/\/+$/, '');
      })
  );
}

// Vite solo expone al navegador las variables que empiezan con VITE_. Nunca poner secretos acá:
// todo lo que se lee en este archivo termina dentro del JavaScript que descarga el usuario.
function createEnvSchema(isProduction: boolean) {
  return z.object({
    VITE_API_URL: requiredPublicUrl(DEV_API_URL, isProduction),
    // Dirección pública de la web (para volver al listado y abrir la ficha pública del negocio).
    VITE_WEB_URL: requiredPublicUrl(DEV_WEB_URL, isProduction),
  });
}

export type Env = z.infer<ReturnType<typeof createEnvSchema>>;

// Recibe el origen y el modo por parámetro para poder probarla sin tocar import.meta.env.
export function parseEnv(source: Record<string, unknown>, isProduction: boolean): Env {
  const result = createEnvSchema(isProduction).safeParse(source);
  if (!result.success) {
    throw new Error(`Variables de entorno inválidas:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

// Se valida al cargar la app: si la URL falta o está mal, falla enseguida y no en la primera llamada.
export const env = parseEnv(import.meta.env, import.meta.env.PROD);
