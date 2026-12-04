import { z } from 'zod';

// Foto del negocio (US-19). La subida es multipart/form-data con un solo campo, `photo`; el archivo
// no lo valida Zod (no hay un JSON que parsear) sino el servicio de la foto, que mira el contenido
// real. Acá queda la forma que ve Swagger y la respuesta.

export const PHOTO_FIELD_NAME = 'photo';

export const uploadPhotoBodySchema = z.object({
  [PHOTO_FIELD_NAME]: z.string().meta({
    type: 'string',
    format: 'binary',
    description: 'La imagen: JPG, PNG o WebP de hasta 5 MB',
  }),
});

export const uploadPhotoResponseSchema = z
  .object({
    photoUrl: z.url().meta({
      description:
        'URL pública de la foto guardada. Cambia en cada subida, así el navegador no muestra la anterior',
      example: 'http://localhost:3000/uploads/businesses/panaderia-la-espiga/1f0c6c2e.jpg',
    }),
  })
  .meta({ id: 'UploadPhotoResponse' });

export type UploadPhotoResponse = z.infer<typeof uploadPhotoResponseSchema>;
