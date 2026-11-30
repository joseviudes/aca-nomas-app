import Link from 'next/link';
import { Card } from '@/shared/ui/Card';
import { listHref } from '../domain/list-href';

const linkClass =
  'inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-base font-bold text-ink';

// La API devuelve data vacía, no un error, en estos casos. La búsqueda se mira primero: si hay
// texto buscado, lo que falta son coincidencias, no negocios.
// - total 0 con búsqueda y rubro: nada coincide en ese rubro. Se ofrece buscar en todos o borrar
//   la búsqueda y quedarse en el rubro;
// - total 0 con búsqueda: nada coincide. Se ofrece borrar la búsqueda;
// - total 0 sin rubro: todavía no hay negocios;
// - total 0 con rubro: el rubro no tiene negocios, o no existe (un enlace mal copiado);
// - con negocios pero sin data: la página pedida no existe. Se vuelve a la primera, con el rubro
//   y la búsqueda.
export function BusinessListEmpty({
  total,
  category,
  search,
}: {
  total: number;
  category?: string;
  search?: string;
}) {
  if (total === 0 && search && category) {
    return (
      <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
        <p className="text-base">No encontramos «{search}» en este rubro.</p>
        <div className="flex flex-wrap gap-3">
          <Link href={listHref({ search })} className={linkClass}>
            Buscar en todos los rubros
          </Link>
          <Link href={listHref({ category })} className={linkClass}>
            Borrar la búsqueda
          </Link>
        </div>
      </Card>
    );
  }

  if (total === 0 && search) {
    return (
      <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
        <p className="text-base">No encontramos negocios para «{search}».</p>
        <Link href={listHref()} className={linkClass}>
          Borrar la búsqueda
        </Link>
      </Card>
    );
  }

  if (total === 0 && !category) {
    return (
      <Card tone="mint" as="section">
        <p className="text-base">Todavía no hay negocios cargados en Mantilla.</p>
      </Card>
    );
  }

  if (total === 0) {
    return (
      <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
        <p className="text-base">No hay negocios de este rubro todavía.</p>
        <Link href={listHref()} className={linkClass}>
          Ver todos
        </Link>
      </Card>
    );
  }

  return (
    <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
      <p className="text-base">Esta página no tiene negocios.</p>
      <Link href={listHref({ category, search })} className={linkClass}>
        Ir a la primera página
      </Link>
    </Card>
  );
}
