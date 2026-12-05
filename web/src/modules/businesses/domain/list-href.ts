// Única forma de armar una URL del listado, así la paginación, "Reintentar", los estados vacíos y
// los filtros conservan la localidad, la búsqueda, el rubro y "abierto ahora". Los parámetros van
// como pide D-44: ?locality=, ?q=, ?rubro=, ?abierto=si y ?pagina=. La primera página, "Todas las
// localidades", "Todo", una búsqueda vacía y el filtro "abierto ahora" desactivado no llevan
// parámetro: el listado completo queda en "/".
export function listHref({
  page = 1,
  locality,
  category,
  search,
  openNow,
}: {
  page?: number;
  locality?: string;
  category?: string;
  search?: string;
  openNow?: boolean;
} = {}): string {
  const params = new URLSearchParams();
  if (locality) params.set('locality', locality);
  if (search) params.set('q', search);
  if (category) params.set('rubro', category);
  if (openNow) params.set('abierto', 'si');
  if (page > 1) params.set('pagina', String(page));

  const query = params.toString();
  return query ? `/?${query}` : '/';
}
