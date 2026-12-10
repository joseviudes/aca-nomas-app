import { randomUUID } from 'node:crypto';
import { MAX_PHOTO_SIZE_BYTES } from '../../../shared/contract/constants.js';
import {
  BadRequestError,
  PayloadTooLargeError,
  UnsupportedMediaTypeError,
} from '../../../shared/errors/http-errors.js';
import type { OwnerPhotoRepository } from '../../../shared/ports/owner-photo.repository.js';
import type { StorageService } from '../../../shared/ports/storage.service.js';
import { detectPhotoType, extensionOf } from '../domain/photo-type.js';
import { PHOTO_FIELD_NAME, type UploadPhotoResponse } from '../schemas/owner-photo.schema.js';

// Foto del negocio del dueño (US-19). Que el negocio sea del usuario lo comprueba
// requireBusinessOwner antes de llegar acá (US-14, D-64).
export class OwnerPhotoService {
  constructor(
    private readonly repository: OwnerPhotoRepository,
    private readonly storage: StorageService,
  ) {}

  async upload(slug: string, file: Buffer | undefined): Promise<UploadPhotoResponse> {
    if (file === undefined || file.length === 0) {
      throw new BadRequestError(
        `Falta la foto: mandala en el campo "${PHOTO_FIELD_NAME}"`,
        'PHOTO_REQUIRED',
      );
    }
    // El tope también lo corta la subida antes de leer el archivo entero; esto es la red de seguridad.
    if (file.length > MAX_PHOTO_SIZE_BYTES) {
      throw new PayloadTooLargeError('La foto no puede pesar más de 5 MB');
    }
    const type = detectPhotoType(file);
    if (type === null) {
      throw new UnsupportedMediaTypeError('La foto tiene que ser JPG, PNG o WebP');
    }

    // La clave cambia en cada subida: la URL nueva no queda atada a la foto anterior que el
    // navegador o una CDN tengan guardada.
    const key = `businesses/${slug}/${randomUUID()}.${extensionOf(type)}`;
    const previousKey = await this.repository.findPhotoKey(slug);

    await this.storage.upload({ key, body: file, contentType: type });
    try {
      await this.repository.setPhotoKey(slug, key);
      // Si el negocio había sido rechazado, al subir una foto nueva vuelve a revisión.
      await this.repository.resubmitIfRejected(slug);
    } catch (error) {
      // No dejar un archivo huérfano si la base no pudo guardar la clave.
      await this.storage.delete(key).catch(() => undefined);
      throw error;
    }

    if (previousKey !== null) {
      // La foto nueva ya quedó guardada: que no se pueda borrar la vieja no es un error del dueño.
      await this.storage.delete(previousKey).catch((error: unknown) => {
        console.error(`No se pudo borrar la foto anterior ${previousKey}`, error);
      });
    }

    return { photoUrl: this.storage.getUrl(key) };
  }
}
