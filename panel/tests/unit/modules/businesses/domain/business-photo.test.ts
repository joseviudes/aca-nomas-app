import { describe, expect, it } from 'vitest';
import {
  MAX_PHOTO_SIZE_BYTES,
  PHOTO_ACCEPT_ATTRIBUTE,
  PHOTO_MIME_TYPES,
  getBusinessPhotoErrorMessage,
  validatePhotoFile,
} from '../../../../../src/modules/businesses/domain/business-photo';

describe('validatePhotoFile', () => {
  it('accepts JPG, PNG, and WebP files up to 5 MB', () => {
    for (const type of PHOTO_MIME_TYPES) {
      expect(validatePhotoFile({ type, size: 1 })).toEqual({ ok: true });
      expect(validatePhotoFile({ type, size: MAX_PHOTO_SIZE_BYTES })).toEqual({ ok: true });
    }
    expect(PHOTO_ACCEPT_ATTRIBUTE).toBe('image/jpeg,image/png,image/webp');
  });

  it('rejects unsupported MIME types such as PDF, GIF, and SVG', () => {
    for (const type of ['application/pdf', 'image/gif', 'image/svg+xml', '']) {
      const result = validatePhotoFile({ type, size: 1024 });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.code).toBe('INVALID_TYPE');
        expect(result.message).toContain('JPG, PNG o WebP');
      }
    }
  });

  it('rejects empty files (0 bytes)', () => {
    const result = validatePhotoFile({ type: 'image/jpeg', size: 0 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('FILE_EMPTY');
      expect(result.message).toContain('vacío');
    }
  });

  it('rejects files larger than 5 MB (5 MB + 1 byte)', () => {
    const result = validatePhotoFile({ type: 'image/png', size: MAX_PHOTO_SIZE_BYTES + 1 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('FILE_TOO_LARGE');
      expect(result.message).toContain('5 MB');
    }
  });
});

describe('getBusinessPhotoErrorMessage', () => {
  it('maps D-68 API error codes to Spanish messages and falls back safely', () => {
    expect(getBusinessPhotoErrorMessage('PHOTO_REQUIRED')).toContain('Seleccioná una foto');
    expect(getBusinessPhotoErrorMessage('INVALID_MULTIPART')).toContain('procesar el archivo');
    expect(getBusinessPhotoErrorMessage('UNSUPPORTED_MEDIA_TYPE')).toContain('JPG, PNG o WebP');
    expect(getBusinessPhotoErrorMessage('FILE_TOO_LARGE')).toContain('5 MB');
    expect(getBusinessPhotoErrorMessage('UNAUTHORIZED')).toContain('sesión');
    expect(getBusinessPhotoErrorMessage('FORBIDDEN')).toContain('permiso');
    expect(getBusinessPhotoErrorMessage('BUSINESS_NOT_FOUND')).toContain('Guardá tu ficha');
    expect(getBusinessPhotoErrorMessage('NETWORK_ERROR')).toContain('conectar');
    expect(getBusinessPhotoErrorMessage('INVALID_RESPONSE')).toContain('respuesta inesperada');
    expect(getBusinessPhotoErrorMessage('UNKNOWN')).toContain('No pudimos subir la foto');
    expect(getBusinessPhotoErrorMessage(null)).toContain('No pudimos subir la foto');
  });
});
