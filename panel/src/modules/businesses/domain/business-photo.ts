// Reglas de validación de foto del negocio (D-14, D-22): JPG, PNG o WebP hasta 5 MB.
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export const PHOTO_ACCEPT_ATTRIBUTE = ALLOWED_PHOTO_MIME_TYPES.join(',');

export type PhotoValidationErrorCode = 'INVALID_TYPE' | 'FILE_EMPTY' | 'FILE_TOO_LARGE';

export type PhotoValidationResult =
  { ok: true } | { ok: false; code: PhotoValidationErrorCode; message: string };

const ALLOWED_MIME_SET = new Set<string>(ALLOWED_PHOTO_MIME_TYPES);

export function validatePhotoFile(file: Pick<File, 'type' | 'size'>): PhotoValidationResult {
  if (!ALLOWED_MIME_SET.has(file.type)) {
    return {
      ok: false,
      code: 'INVALID_TYPE',
      message: 'Elegí una imagen en formato JPG, PNG o WebP.',
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      code: 'FILE_EMPTY',
      message: 'El archivo seleccionado está vacío. Elegí otra imagen.',
    };
  }

  if (file.size > MAX_PHOTO_SIZE_BYTES) {
    return {
      ok: false,
      code: 'FILE_TOO_LARGE',
      message: 'La foto no puede superar los 5 MB.',
    };
  }

  return { ok: true };
}

// Mensajes según error.code, nunca según error.message (D-30).
export function getBusinessPhotoErrorMessage(code: string | null): string {
  switch (code) {
    case 'INVALID_FILE_TYPE':
    case 'UNSUPPORTED_MEDIA_TYPE':
      return 'Elegí una imagen en formato JPG, PNG o WebP.';
    case 'FILE_TOO_LARGE':
    case 'PAYLOAD_TOO_LARGE':
      return 'La foto no puede superar los 5 MB.';
    case 'FORBIDDEN':
      return 'No tenés permiso para actualizar la foto de esta ficha.';
    case 'BUSINESS_NOT_FOUND':
      return 'Guardá tu ficha primero antes de subir una foto.';
    case 'NETWORK_ERROR':
      return 'No pudimos conectar con el servidor. Intentá de nuevo en unos momentos.';
    default:
      return 'No pudimos subir la foto. Intentá de nuevo.';
  }
}
