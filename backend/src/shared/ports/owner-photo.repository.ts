// La foto del negocio del dueño (US-19). Guarda solo la clave del archivo, no la URL (D-14). Quién es
// el dueño lo comprueba requireBusinessOwner antes (US-14): acá el negocio tiene que existir.
export interface OwnerPhotoRepository {
  // La clave de la foto actual, o null si el negocio no tiene.
  findPhotoKey(slug: string): Promise<string | null>;
  // null deja el negocio sin foto.
  setPhotoKey(slug: string, photoKey: string | null): Promise<void>;
  // Si el negocio estaba rechazado, vuelve a pendiente y limpia el motivo de rechazo.
  resubmitIfRejected(slug: string): Promise<boolean>;
}
