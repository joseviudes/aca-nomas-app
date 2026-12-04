// Contrato para guardar archivos (D-14): fotos hoy, y lo que venga. La base guarda la clave y este
// puerto la convierte en una URL, así cambiar de almacenamiento no toca la base ni el dominio.
// Lo implementan el disco local (desarrollo y pruebas) y Supabase Storage (staging y producción).
export interface StorageUpload {
  // Ruta del archivo dentro del almacenamiento, con `/` como separador (businesses/panaderia/ab12.jpg).
  key: string;
  body: Buffer;
  contentType: string;
}

export interface StorageService {
  // Si ya había un archivo con esa clave, lo reemplaza.
  upload(file: StorageUpload): Promise<void>;
  // Borrar una clave que no existe no es un error.
  delete(key: string): Promise<void>;
  // URL pública del archivo. No consulta el almacenamiento: arma la dirección a partir de la clave.
  getUrl(key: string): string;
}
