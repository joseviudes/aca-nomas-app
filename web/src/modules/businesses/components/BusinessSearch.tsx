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
  locality,
  category,
  openNow,
}: {
  search?: string;
  locality?: string;
  category?: string;
  openNow?: boolean;
}) {
  const id = useId();
  const { value, onChange, onSubmit, isPending } = useSearchField({
    search,
    locality,
    category,
    openNow,
  });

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
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        {/* Texto de 16 px en celular para evitar zoom automático; compacto en escritorio. */}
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
          className="h-11 w-full rounded-field border border-line/35 bg-surface pr-3.5 pl-10 text-base text-ink transition-colors duration-150 placeholder:text-muted focus:border-accent sm:text-sm"
        />
      </div>
      {locality && <input type="hidden" name="locality" value={locality} />}
      {category && <input type="hidden" name="rubro" value={category} />}
      {openNow && <input type="hidden" name="abierto" value="si" />}
      <Button
        type="submit"
        variant="primary"
        className={cx('h-11 w-full px-4 text-sm sm:w-auto', isPending && 'opacity-70')}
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
