// Los primeros bytes reales de cada formato, seguidos de relleno: alcanza para que el servidor
// reconozca el tipo sin necesitar una imagen entera.
const padding = (size: number): Buffer => Buffer.alloc(size, 0x20);

export const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), padding(64)]);
export const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  padding(64),
]);
// "RIFF" + tamaño + "WEBP".
export const WEBP = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from('WEBP'),
  padding(64),
]);
// Un ejecutable de Windows ("MZ") o un GIF no son fotos admitidas, se llamen como se llamen.
export const EXE = Buffer.concat([Buffer.from('MZ'), padding(64)]);
export const GIF = Buffer.concat([Buffer.from('GIF89a'), padding(64)]);
