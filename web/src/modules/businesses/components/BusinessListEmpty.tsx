import Link from 'next/link';
import { Card } from '@/shared/ui/Card';
import { listHref } from '../domain/list-href';

const linkClass =
  'inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-base font-bold text-accent-ink';

// La API devuelve data vacía, no un error, en estos casos. Si está activo "Abierto ahora" se
// explica que no hay negocios abiertos con los filtros actuales y se ofrece ver todos aunque estén
// cerrados. Sin "Abierto ahora", la búsqueda se mira primero: si hay texto buscado, lo que falta
// son coincidencias, no negocios.
// - total 0 con openNow, búsqueda y rubro: nada abierto que coincida en ese rubro;
// - total 0 con openNow y búsqueda: nada abierto que coincida con la búsqueda;
// - total 0 con openNow y rubro: nada abierto en ese rubro;
// - total 0 con openNow sin otros filtros: nada abierto ahora en Mantilla;
// - total 0 con búsqueda y rubro: nada coincide en ese rubro. Se ofrece buscar en todos o borrar
//   la búsqueda y quedarse en el rubro;
// - total 0 con búsqueda: nada coincide. Se ofrece borrar la búsqueda;
// - total 0 sin rubro: todavía no hay negocios;
// - total 0 con rubro: el rubro no tiene negocios, o no existe (un enlace mal copiado);
// - con negocios pero sin data: la página pedida no existe. Se vuelve a la primera, con los
//   filtros activos.
export function BusinessListEmpty({
  total,
  locality,
  localityName,
  category,
  search,
  openNow,
}: {
  total: number;
  locality?: string;
  localityName?: string;
  category?: string;
  search?: string;
  openNow?: boolean;
}) {
  if (total === 0 && openNow && search && category) {
    return (
      <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
        <p className="text-base">No encontramos «{search}» abierto ahora en este rubro.</p>
        <div className="flex flex-wrap gap-3">
          <Link href={listHref({ locality, search, category })} className={linkClass}>
            Ver todos, aunque estén cerrados
          </Link>
          <Link href={listHref({ locality, search, openNow: true })} className={linkClass}>
            Buscar en todos los rubros
          </Link>
        </div>
      </Card>
    );
  }

  if (total === 0 && openNow && search) {
    return (
      <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
        <p className="text-base">No encontramos negocios abiertos ahora para «{search}».</p>
        <div className="flex flex-wrap gap-3">
          <Link href={listHref({ locality, search })} className={linkClass}>
            Ver todos, aunque estén cerrados
          </Link>
          <Link href={listHref({ locality, openNow: true })} className={linkClass}>
            Borrar la búsqueda
          </Link>
        </div>
      </Card>
    );
  }

  if (total === 0 && openNow && category) {
    return (
      <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
        <p className="text-base">No hay negocios de este rubro abiertos ahora.</p>
        <div className="flex flex-wrap gap-3">
          <Link href={listHref({ locality, category })} className={linkClass}>
            Ver todos, aunque estén cerrados
          </Link>
          <Link href={listHref({ locality, openNow: true })} className={linkClass}>
            Ver abiertos en todos los rubros
          </Link>
        </div>
      </Card>
    );
  }

  if (total === 0 && openNow) {
    return (
      <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <p className="font-display text-xl font-bold">Nada abierto por ahora.</p>
          <p className="text-base">
            {localityName
              ? `Podés probar más tarde o ver todos los negocios de ${localityName}.`
              : 'Podés probar más tarde o ver todos los negocios.'}
          </p>
        </div>
        <Link href={listHref({ locality })} className={linkClass}>
          Ver todos, aunque estén cerrados
        </Link>
      </Card>
    );
  }

  if (total === 0 && search && category) {
    return (
      <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
        <p className="text-base">No encontramos «{search}» en este rubro.</p>
        <div className="flex flex-wrap gap-3">
          <Link href={listHref({ locality, search })} className={linkClass}>
            Buscar en todos los rubros
          </Link>
          <Link href={listHref({ locality, category })} className={linkClass}>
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
        <Link href={listHref({ locality })} className={linkClass}>
          Borrar la búsqueda
        </Link>
      </Card>
    );
  }

  if (total === 0 && !category && locality) {
    return (
      <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
        <p className="text-base">
          Todavía no hay negocios cargados en {localityName ?? 'esta localidad'}.
        </p>
        <Link href={listHref()} className={linkClass}>
          Ver todas las localidades
        </Link>
      </Card>
    );
  }

  if (total === 0 && !category) {
    return (
      <Card tone="mint" as="section">
        <p className="text-base">Todavía no hay negocios cargados.</p>
      </Card>
    );
  }

  if (total === 0) {
    return (
      <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
        <p className="text-base">No hay negocios de este rubro todavía.</p>
        <Link href={listHref({ locality })} className={linkClass}>
          Ver todos
        </Link>
      </Card>
    );
  }

  return (
    <Card tone="mint" as="section" className="flex flex-col items-start gap-4">
      <p className="text-base">Esta página no tiene negocios.</p>
      <Link href={listHref({ locality, category, search, openNow })} className={linkClass}>
        Ir a la primera página
      </Link>
    </Card>
  );
}
