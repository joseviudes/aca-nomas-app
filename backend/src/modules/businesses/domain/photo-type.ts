import type { PhotoMimeType } from '../../../shared/contract/constants.js';

// Qué tipo de imagen es un archivo, mirando sus primeros bytes (US-19). El Content-Type y el nombre
// los manda el cliente y se falsean con facilidad: un .exe renombrado a .jpg llegaría con
// image/jpeg. Lo que hay adentro, no.

const hasBytes = (buffer: Buffer, offset: number, bytes: readonly number[]): boolean =>
  buffer.length >= offset + bytes.length && bytes.every((byte, i) => buffer[offset + i] === byte);

// "RIFF" + tamaño de 4 bytes + "WEBP".
const RIFF = [0x52, 0x49, 0x46, 0x46];
const WEBP = [0x57, 0x45, 0x42, 0x50];

export function detectPhotoType(buffer: Buffer): PhotoMimeType | null {
  if (hasBytes(buffer, 0, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  if (hasBytes(buffer, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png';
  if (hasBytes(buffer, 0, RIFF) && hasBytes(buffer, 8, WEBP)) return 'image/webp';
  return null;
}

const EXTENSIONS: Record<PhotoMimeType, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export const extensionOf = (type: PhotoMimeType): string => EXTENSIONS[type];
