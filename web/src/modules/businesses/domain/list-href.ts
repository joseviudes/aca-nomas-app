// Única forma de armar una URL del listado, así la paginación, "Reintentar", los estados vacíos y
// el filtro por rubro conservan la búsqueda y el rubro. Los parámetros van como pide D-44: ?q=,
// ?rubro= y ?pagina=. La primera página, "Todo" y una búsqueda vacía no llevan parámetro: el
// listado completo queda en "/".
export function listHref({
  page = 1,
  category,
  search,
}: { page?: number; category?: string; search?: string } = {}): string {
  const params = new URLSearchParams();
  if (search) params.set('q', search);
  if (category) params.set('rubro', category);
  if (page > 1) params.set('pagina', String(page));

  const query = params.toString();
  return query ? `/?${query}` : '/';
}
