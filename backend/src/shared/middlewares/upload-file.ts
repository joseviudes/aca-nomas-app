import type { RequestHandler } from 'express';
import multer, { MulterError } from 'multer';
import { BadRequestError, PayloadTooLargeError } from '../errors/http-errors.js';

// Lee un archivo de una petición multipart/form-data y lo deja en `req.file`, en memoria: las fotos
// pesan hasta 5 MB y después se mandan al almacenamiento (D-14), no se procesan en disco.
//
// Va después de requireAuth y requireBusinessOwner: sin sesión, el cuerpo ni se lee. Corta apenas
// el archivo pasa de `maxBytes`, sin esperar a recibirlo entero.
//
// Si la petición no es multipart o el campo no viene, no falla: `req.file` queda vacío y decide el
// servicio (es él quien sabe cómo se llama el archivo que espera y qué error corresponde).
export function createFileUpload(field: string, maxBytes: number): RequestHandler {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1 },
  }).single(field);

  return (req, res, next) => {
    upload(req, res, (error: unknown) => {
      if (error === undefined || error === null) {
        next();
      } else if (error instanceof MulterError && error.code === 'LIMIT_FILE_SIZE') {
        next(new PayloadTooLargeError('La foto no puede pesar más de 5 MB'));
      } else if (error instanceof MulterError && error.code === 'LIMIT_UNEXPECTED_FILE') {
        // Mandó un archivo, pero en otro campo: para el servicio es como si no hubiera mandado.
        next();
      } else if (error instanceof Error) {
        // Multipart mal armado (sin boundary, cortado a la mitad…): el cliente se equivocó.
        next(
          new BadRequestError('La petición multipart/form-data no es válida', 'INVALID_MULTIPART'),
        );
      } else {
        next(error);
      }
    });
  };
}
