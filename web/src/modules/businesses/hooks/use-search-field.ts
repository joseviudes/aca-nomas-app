import { useRouter } from 'next/navigation';
import { useState, useTransition, type ChangeEvent, type FormEvent } from 'react';
import { listHref } from '../domain/list-href';
import { normalizeSearchInput } from '../domain/search-field';

// Estado del campo de búsqueda del listado (US-02). Mientras el vecino escribe solo actualiza el
// estado local; recién navega con router.push al enviar el formulario (Enter o botón Buscar),
// preservando localidad, rubro y "abierto ahora" y volviendo a la primera página.
export function useSearchField({
  search,
  locality,
  category,
  openNow,
}: {
  search?: string;
  locality?: string;
  category?: string;
  openNow?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [value, setValue] = useState(search ?? '');
  const [previousSearch, setPreviousSearch] = useState(search);

  // Si la búsqueda cambia desde la URL (botón atrás, "Borrar la búsqueda"), el campo se sincroniza.
  if (search !== previousSearch) {
    setPreviousSearch(search);
    setValue(search ?? '');
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value);
  }

  function onClear() {
    setValue('');
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuery = normalizeSearchInput(value);
    const href = listHref({
      search: trimmedQuery,
      locality,
      category,
      openNow,
    });
    startTransition(() => router.push(href));
  }

  return { value, onChange, onClear, onSubmit, isPending };
}
