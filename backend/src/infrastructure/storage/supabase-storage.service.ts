import type { StorageService, StorageUpload } from '../../shared/ports/storage.service.js';

const DEFAULT_TIMEOUT_MS = 15_000;
// Prefijo de las claves secretas nuevas de Supabase (`sb_secret_...`).
const NEW_KEY_PREFIX = 'sb_';

export interface SupabaseStorageOptions {
  // https://<proyecto>.supabase.co, sin `/` final.
  url: string;
  // Clave de servicio (service role clásica o `sb_secret_...`): solo vive en el servidor, nunca llega al navegador.
  serviceRoleKey: string;
  // Bucket público: las fotos de los negocios las ve cualquiera (RN-06 no las oculta).
  bucket: string;
  // Tiempo máximo de espera por solicitud HTTP en milisegundos.
  timeoutMs?: number;
  // Para poder probarlo sin red.
  fetchFn?: typeof fetch;
}

// Supabase Storage para staging y producción (D-14). Habla con su API REST con `fetch`, así no suma
// una dependencia (@supabase/supabase-js) para tres operaciones.
export class SupabaseStorageService implements StorageService {
  private readonly baseUrl: string;
  private readonly serviceRoleKey: string;
  private readonly bucket: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  constructor({
    url,
    serviceRoleKey,
    bucket,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    fetchFn = fetch,
  }: SupabaseStorageOptions) {
    this.baseUrl = `${url.replace(/\/+$/, '')}/storage/v1/object`;
    this.serviceRoleKey = serviceRoleKey;
    this.bucket = bucket;
    this.timeoutMs = timeoutMs;
    this.fetchFn = fetchFn;
  }

  async upload({ key, body, contentType }: StorageUpload): Promise<void> {
    const response = await this.fetchFn(this.objectUrl(key), {
      method: 'POST',
      headers: { ...this.authHeaders(), 'Content-Type': contentType, 'x-upsert': 'true' },
      body: new Uint8Array(body),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    await this.assertOk(response, 'subir', key);
  }

  async delete(key: string): Promise<void> {
    const response = await this.fetchFn(this.objectUrl(key), {
      method: 'DELETE',
      headers: this.authHeaders(),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    // Un archivo que ya no está no es un error (el puerto lo promete).
    if (response.status === 404) return;
    await this.assertOk(response, 'borrar', key);
  }

  getUrl(key: string): string {
    return `${this.baseUrl}/public/${this.bucket}/${this.encode(key)}`;
  }

  private objectUrl(key: string): string {
    return `${this.baseUrl}/${this.bucket}/${this.encode(key)}`;
  }

  private encode(key: string): string {
    return key.split('/').map(encodeURIComponent).join('/');
  }

  // `apikey` va siempre. `Authorization: Bearer` solo con la clave clásica (un JWT): Storage rechaza con
  // 400 una clave nueva `sb_secret_...` si viaja como Bearer, porque no es un JWT.
  private authHeaders(): Record<string, string> {
    const headers: Record<string, string> = { apikey: this.serviceRoleKey };
    if (!this.serviceRoleKey.startsWith(NEW_KEY_PREFIX)) {
      headers.Authorization = `Bearer ${this.serviceRoleKey}`;
    }
    return headers;
  }

  // El cuerpo de Supabase puede traer detalles del bucket: va al log del servidor, no al cliente.
  private async assertOk(response: Response, action: string, key: string): Promise<void> {
    if (response.ok) return;
    const detail = await response.text().catch(() => '');
    throw new Error(`Supabase Storage no pudo ${action} ${key}: ${response.status} ${detail}`);
  }
}
