import { listHref } from './list-href';

// El texto del campo como lo recibe la API: sin espacios en los bordes, y vacío es sin búsqueda.
export function normalizeSearchInput(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

// Adónde navegar después de escribir, o null si no hace falta: el texto (sin los espacios de los
// bordes) es la búsqueda que ya se ve. Una búsqueda nueva vuelve a la primera página y conserva
// el rubro.
export function searchHrefIfChanged({
  input,
  current,
  category,
}: {
  input: string;
  current?: string;
  category?: string;
}): string | null {
  const search = normalizeSearchInput(input);
  if (search === current) return null;
  return listHref({ category, search });
}
