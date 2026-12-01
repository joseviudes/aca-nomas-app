'use client';

import { useId } from 'react';
import { Button } from '@/shared/ui/Button';
import { cx } from '@/shared/ui/class-names';
import { useSearchField } from '../hooks/use-search-field';
import { MAX_SEARCH_LENGTH } from '../schemas/business-list.schema';

// Campo de búsqueda del listado (US-02). Busca solo cuando el vecino deja de escribir, o enseguida
// con "Buscar". Es un formulario GET a "/" que manda ?q= y el rubro elegido, para que el envío
// tenga una URL válida aunque falle el JavaScript. Sin JavaScript no alcanza: el contenido de los
// <Suspense> no reemplaza al campo vacío del fallback y se pierden el texto y el rubro (D-54).
// En el celular, el botón va debajo del campo a todo el ancho, como el mockup; desde sm,
// a la derecha.
export function BusinessSearch({
  search,
  category,
  openNow,
}: {
  search?: string;
  category?: string;
  openNow?: boolean;
}) {
  const id = useId();
  const { value, onChange, onSubmit, isPending } = useSearchField({ search, category, openNow });

  return (
    <form
      role="search"
      method="get"
      action="/"
      onSubmit={onSubmit}
      aria-busy={isPending}
      className="flex flex-col gap-2 sm:flex-row"
    >
      <label htmlFor={id} className="sr-only">
        Buscar negocios
      </label>
      <div className="relative min-w-0 flex-1">
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        {/* 48 px de alto y texto de 16 px, como Input, para que el celular no haga zoom. No se usa
            Input de shared/ui porque la lupa va dentro del campo. */}
        <input
          id={id}
          type="search"
          name="q"
          value={value}
          onChange={onChange}
          maxLength={MAX_SEARCH_LENGTH}
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Buscá por nombre o lo que vende"
          className="h-12 w-full rounded-field border border-line bg-surface pr-4 pl-11 text-base text-ink placeholder:text-muted"
        />
      </div>
      {category && <input type="hidden" name="rubro" value={category} />}
      {openNow && <input type="hidden" name="abierto" value="si" />}
      <Button
        type="submit"
        variant="primary"
        className={cx('h-12 w-full sm:w-auto', isPending && 'opacity-70')}
      >
        Buscar
      </Button>
      {/* Mientras llega la lista nueva, la anterior sigue a la vista: esto avisa al lector de
          pantalla, y el botón atenuado, a la vista. */}
      <p role="status" className="sr-only">
        {isPending ? 'Buscando…' : ''}
      </p>
    </form>
  );
}
