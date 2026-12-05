// Contrato para saber de quién es un negocio (US-14). Lo implementa el servicio de negocios y lo usa
// el middleware requireBusinessOwner, que no conoce el módulo de negocios.
export interface BusinessOwnership {
  // Lanza 404 BUSINESS_NOT_FOUND si no existe el negocio y 403 FORBIDDEN si es de otro dueño.
  assertOwner(slug: string, userId: string): Promise<void>;
}
