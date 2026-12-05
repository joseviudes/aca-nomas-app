import { useRouter } from 'next/navigation';
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { normalizeSearchInput, searchHrefIfChanged } from '../domain/search-field';

// La pausa al escribir antes de buscar: corta para que se sienta inmediato, y suficiente para no
// pedir una lista por cada letra.
export const SEARCH_DEBOUNCE_MS = 300;

// Estado del campo de búsqueda del listado (US-02). Busca cuando el vecino deja de escribir o
// cuando aprieta "Buscar". Navega con replace y no con push: cada pausa al escribir no tiene que
// quedar como un paso del botón "atrás".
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
  // Las búsquedas que el campo pidió y todavía no llegaron a la URL, en orden.
  const [requested, setRequested] = useState<Array<string | undefined>>([]);
  const [previousSearch, setPreviousSearch] = useState(search);
  const [previousLocality, setPreviousLocality] = useState(locality);
  const [previousCategory, setPreviousCategory] = useState(category);
  const [previousOpenNow, setPreviousOpenNow] = useState(openNow);
  const [wasPending, setWasPending] = useState(isPending);

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Lo que leen la espera y "Buscar", siempre al día aunque cambien entre una tecla y la búsqueda.
  const latest = useRef({ value, locality, category, openNow, current: search });

  // La búsqueda de la URL cambió. Si es una que pidió el campo, no se toca lo escrito: el vecino
  // pudo seguir escribiendo mientras llegaba ("caf" no pisa "cafe"). Si vino de afuera (atrás,
  // "Borrar la búsqueda"), el campo la muestra. No se usa key={search}: perdería el foco.
  if (search !== previousSearch) {
    setPreviousSearch(search);
    const index = requested.indexOf(search);
    if (index >= 0) {
      setRequested(requested.slice(index + 1));
    } else {
      setRequested([]);
      setValue(search ?? '');
    }
  }

  // Lo pedido no sobrevive a la navegación. Si otra le ganó (un clic en un rubro o en "Abierto
  // ahora" mientras llegaba la búsqueda), la URL vuelve con la búsqueda de antes y la pedida queda
  // sin llegar: guardarla haría creer que ya se busca lo del campo, y "Buscar" no haría nada. Al
  // terminar la transición, o con un filtro nuevo desde afuera, manda la URL. Con un filtro nuevo,
  // el campo también muestra la búsqueda de la URL: si dijera "pan" sobre una lista sin filtrar, el
  // vecino creería que buscó.
  const externalFilterChanged =
    locality !== previousLocality || category !== previousCategory || openNow !== previousOpenNow;
  if (externalFilterChanged || isPending !== wasPending) {
    setPreviousLocality(locality);
    setPreviousCategory(category);
    setPreviousOpenNow(openNow);
    setWasPending(isPending);
    if ((externalFilterChanged || !isPending) && requested.length > 0) setRequested([]);
    if (externalFilterChanged) setValue(search ?? '');
  }

  const current = requested.length > 0 ? requested[requested.length - 1] : search;

  useEffect(() => {
    latest.current = { value, locality, category, openNow, current };
  });

  // Un filtro nuevo desde afuera cancela la espera, para que no busque con los filtros anteriores.
  // La limpieza también corre al desmontar.
  useEffect(() => () => clearTimeout(timer.current), [locality, category, openNow]);

  function navigate() {
    clearTimeout(timer.current);
    const {
      value: input,
      locality: activeLocality,
      category: activeCategory,
      openNow: activeOpenNow,
      current: shown,
    } = latest.current;
    const href = searchHrefIfChanged({
      input,
      current: shown,
      locality: activeLocality,
      category: activeCategory,
      openNow: activeOpenNow,
    });
    if (!href) return;

    const next = normalizeSearchInput(input);
    latest.current = { ...latest.current, current: next };
    setRequested((list) => [...list, next]);
    startTransition(() => router.replace(href, { scroll: false }));
  }

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.value;
    setValue(next);
    latest.current = { ...latest.current, value: next };
    clearTimeout(timer.current);
    timer.current = setTimeout(navigate, SEARCH_DEBOUNCE_MS);
  }

  // Con JavaScript, "Buscar" no recarga la página: busca enseguida, sin esperar la pausa.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate();
  }

  return { value, onChange, onSubmit, isPending };
}
