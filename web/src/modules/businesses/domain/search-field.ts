import { CONTROL_CHARACTERS } from '../schemas/business-list.schema';
import { listHref } from './list-href';

// El texto del campo como lo recibe la API: sin espacios en los bordes, y vacío es sin búsqueda.
// Los caracteres de control que se cuelan al pegar un texto se sacan, en lugar de descartar toda
// la búsqueda: lo demás es lo que el vecino quiso buscar. La URL nunca los lleva, así que
// listSearchParamSchema no la ignora.
export function normalizeSearchInput(value: string): string | undefined {
  const trimmed = value.replace(new RegExp(CONTROL_CHARACTERS, 'g'), '').trim();
  return trimmed === '' ? undefined : trimmed;
}

// Adónde navegar después de escribir, o null si no hace falta: el texto (sin los espacios de los
// bordes) es la búsqueda que ya se ve. Una búsqueda nueva vuelve a la primera página y conserva
// la localidad, el rubro y el filtro "abierto ahora".
export function searchHrefIfChanged({
  input,
  current,
  locality,
  category,
  openNow,
}: {
  input: string;
  current?: string;
  locality?: string;
  category?: string;
  openNow?: boolean;
}): string | null {
  const search = normalizeSearchInput(input);
  if (search === current) return null;
  return listHref({ locality, category, search, openNow });
}
