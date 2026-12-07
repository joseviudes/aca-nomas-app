// Anonimiza el correo del autor para mostrar en reseñas públicas sin exponer el email completo.
// Ejemplo: "customer1@example.com" -> "cu***@example.com".
export function toAuthorLabel(email: string): string {
  const atIndex = email.indexOf('@');
  if (atIndex <= 0) {
    return '***';
  }

  const localPart = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);
  const visiblePrefix = localPart.length <= 2 ? localPart.slice(0, 1) : localPart.slice(0, 2);

  return `${visiblePrefix}***@${domain}`;
}
