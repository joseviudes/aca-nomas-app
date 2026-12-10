// Etiqueta pública del autor de una reseña: muestra su nombre visible y nunca su correo electrónico.
// Si el usuario no cargó nombre, se muestra "Vecino".
export function toAuthorLabel(name: string | null | undefined): string {
  const trimmed = name?.trim();
  return trimmed ? trimmed : 'Vecino';
}
