import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import type { StorageService, StorageUpload } from '../../shared/ports/storage.service.js';

export interface LocalStorageOptions {
  // Carpeta donde se guardan los archivos. La API la sirve como estática (ver app.ts).
  directory: string;
  // Dirección pública de esa carpeta, sin `/` final (http://localhost:3000/uploads).
  publicUrl: string;
}

// Guarda en disco, para desarrollo y pruebas (D-14). En staging y producción se usa Supabase Storage:
// el disco de un contenedor se pierde en cada despliegue.
export class LocalStorageService implements StorageService {
  private readonly root: string;
  private readonly publicUrl: string;

  constructor({ directory, publicUrl }: LocalStorageOptions) {
    this.root = resolve(directory);
    this.publicUrl = publicUrl.replace(/\/+$/, '');
  }

  async upload({ key, body }: StorageUpload): Promise<void> {
    const path = this.pathOf(key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, body);
  }

  async delete(key: string): Promise<void> {
    await rm(this.pathOf(key), { force: true });
  }

  getUrl(key: string): string {
    return `${this.publicUrl}/${key.split('/').map(encodeURIComponent).join('/')}`;
  }

  // Las claves las arma el servidor, pero igual nunca se sale de la carpeta raíz con un `..`.
  private pathOf(key: string): string {
    const path = resolve(this.root, key);
    if (!path.startsWith(this.root + sep)) {
      throw new Error(`Clave de almacenamiento inválida: ${key}`);
    }
    return path;
  }
}
