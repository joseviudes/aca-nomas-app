import { describe, expect, it } from 'vitest';
import { detectPhotoType, extensionOf } from '../../../src/modules/businesses/domain/photo-type.js';
import { EXE, GIF, JPEG, PNG, WEBP } from '../../support/photo-fixtures.js';

describe('detectPhotoType', () => {
  it.each([
    ['JPEG', JPEG, 'image/jpeg'],
    ['PNG', PNG, 'image/png'],
    ['WebP', WEBP, 'image/webp'],
  ])('reconoce un %s por sus primeros bytes', (_name, buffer, type) => {
    expect(detectPhotoType(buffer)).toBe(type);
  });

  it.each([
    ['un ejecutable', EXE],
    ['un GIF', GIF],
    ['un archivo vacío', Buffer.alloc(0)],
    ['texto', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')],
    ['una firma de JPEG cortada', Buffer.from([0xff, 0xd8])],
    [
      'un RIFF que no es WebP (un WAV)',
      Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WAVE')]),
    ],
  ])('rechaza %s', (_name, buffer) => {
    expect(detectPhotoType(buffer)).toBeNull();
  });

  it('da la extensión de cada formato', () => {
    expect(extensionOf('image/jpeg')).toBe('jpg');
    expect(extensionOf('image/png')).toBe('png');
    expect(extensionOf('image/webp')).toBe('webp');
  });
});
