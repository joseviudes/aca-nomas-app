import type { StorageService, StorageUpload } from '../../src/shared/ports/storage.service.js';

// Almacenamiento en memoria para las pruebas: guarda lo subido y arma URLs falsas, sin disco ni red.
export class InMemoryStorageService implements StorageService {
  readonly files = new Map<string, StorageUpload>();
  // Para probar qué pasa si el almacenamiento falla.
  failOnDelete = false;

  upload(file: StorageUpload): Promise<void> {
    this.files.set(file.key, file);
    return Promise.resolve();
  }

  delete(key: string): Promise<void> {
    if (this.failOnDelete) return Promise.reject(new Error('el almacenamiento no responde'));
    this.files.delete(key);
    return Promise.resolve();
  }

  getUrl(key: string): string {
    return `http://storage.test/${key}`;
  }
}
