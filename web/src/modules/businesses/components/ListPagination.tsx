import Link from 'next/link';
import { listHref } from '../domain/list-href';
import { hasNextPage, hasPreviousPage, totalPages } from '../domain/pagination';

// Al menos 44 px de alto (docs/diseno.md, sección 6), con el estilo del botón secundario.
const linkClass =
  'inline-flex min-h-11 items-center rounded-full border-2 border-brand px-4 text-base font-bold text-brand transition-[transform,background-color] duration-150 hover:bg-mint motion-safe:active:scale-[0.98] dark:border-brand-light dark:text-brand-light';

export function ListPagination({
  page,
  limit,
  total,
  locality,
  category,
  search,
  openNow,
}: {
  page: number;
  limit: number;
  total: number;
  // La localidad, el rubro elegido, el texto buscado y "abierto ahora": al cambiar de página se mantienen.
  locality?: string;
  category?: string;
  search?: string;
  openNow?: boolean;
}) {
  const pages = totalPages({ limit, total });
  if (pages <= 1) return null;

  return (
    // Tres columnas: las de los costados miden lo mismo, así el texto queda siempre al centro
    // aunque falte uno de los enlaces.
    <nav aria-label="Paginación" className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <div className="justify-self-start">
        {hasPreviousPage({ page }) && (
          <Link
            href={listHref({ page: page - 1, locality, category, search, openNow })}
            className={linkClass}
          >
            Anterior
          </Link>
        )}
      </div>
      <span className="text-center text-base text-muted tabular-nums">
        Página {page} de {pages}
      </span>
      <div className="justify-self-end">
        {hasNextPage({ page, limit, total }) && (
          <Link
            href={listHref({ page: page + 1, locality, category, search, openNow })}
            className={linkClass}
          >
            Siguiente
          </Link>
        )}
      </div>
    </nav>
  );
}
