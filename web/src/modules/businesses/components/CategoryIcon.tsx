import type { ReactNode } from 'react';
import { cx } from '@/shared/ui/class-names';

type CategoryIconProps = {
  slug?: string;
  className?: string;
};

// Íconos SVG limpios (24x24, trazo actual) por rubro para filtros y marcadores de foto.
// Sin slug representa "Todos los rubros"; cualquier slug desconocido usa el ícono de tienda.
export function CategoryIcon({ slug, className }: CategoryIconProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx('shrink-0', className ?? 'size-4')}
    >
      {iconPaths(slug)}
    </svg>
  );
}

function iconPaths(slug?: string): ReactNode {
  if (!slug) {
    // Grilla de 4 cuadrados para "Todos los rubros".
    return (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    );
  }

  switch (slug) {
    case 'panaderia':
      return (
        <>
          <path d="M4.6 13.11 5.79 11a4.5 4.5 0 0 1 6.21-1.6l.5.29.5-.29a4.5 4.5 0 0 1 6.21 1.6l1.19 2.11a3 3 0 0 1-2.61 4.49H7.21a3 3 0 0 1-2.61-4.49Z" />
          <path d="M9.5 11.5 8 15" />
          <path d="M14.5 11.5 16 15" />
        </>
      );
    case 'cafeteria':
      return (
        <>
          <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
          <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
          <path d="M6 2v3" />
          <path d="M10 2v3" />
          <path d="M14 2v3" />
        </>
      );
    case 'almacen':
      return (
        <>
          <path d="m5 11 4-7" />
          <path d="m19 11-4-7" />
          <path d="M2 11h20" />
          <path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.6-7.4" />
          <path d="M9 11v9" />
          <path d="M15 11v9" />
        </>
      );
    case 'kiosco':
      return (
        <>
          <path d="M6 8V6a6 6 0 0 1 12 0v2" />
          <path d="M4 8h16l-1.2 11.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8Z" />
          <path d="M9 12h6" />
        </>
      );
    case 'farmacia':
      return (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M12 8v8" />
          <path d="M8 12h8" />
        </>
      );
    case 'verduleria':
      return (
        <>
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </>
      );
    case 'ferreteria':
      return (
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
      );
    case 'comidas':
      return (
        <>
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Z" />
          <path d="M21 15v7" />
        </>
      );
    case 'rotiseria':
      return (
        <>
          <path d="M2 18h20" />
          <path d="M4 18a8 8 0 0 1 16 0" />
          <path d="M12 6v4" />
          <path d="M10 6h4" />
        </>
      );
    case 'carniceria':
      return (
        <>
          <path d="M14.5 12.5 5 22l-3-3 9.5-9.5" />
          <path d="m11.5 9.5 6.8-6.8a1.5 1.5 0 0 1 2.12 0l.88.88a1.5 1.5 0 0 1 0 2.12L14.5 12.5" />
        </>
      );
    case 'heladeria':
      return (
        <>
          <path d="m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11" />
          <path d="M17 7A5 5 0 0 0 7 7" />
          <path d="M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4" />
        </>
      );
    case 'supermercado':
      return (
        <>
          <circle cx="8" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </>
      );
    case 'peluqueria':
      return (
        <>
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <path d="M20 4 8.12 15.88" />
          <path d="M14.47 14.48 20 20" />
          <path d="M8.12 8.12 12 12" />
        </>
      );
    case 'bicicleteria':
      return (
        <>
          <circle cx="5.5" cy="17.5" r="3.5" />
          <circle cx="18.5" cy="17.5" r="3.5" />
          <path d="M15 6h3l2 4.5" />
          <path d="M12 17.5V14l-3-3 4-3 2 3h2" />
        </>
      );
    case 'veterinaria':
      return (
        <>
          <circle cx="11" cy="4" r="2" />
          <circle cx="18" cy="8" r="2" />
          <circle cx="20" cy="16" r="2" />
          <path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z" />
        </>
      );
    case 'indumentaria':
      return (
        <path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z" />
      );
    case 'libreria':
      return (
        <>
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2Z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z" />
        </>
      );
    default:
      // Fallback limpio de tienda (Store) para cualquier otro rubro.
      return (
        <>
          <path d="m3 9 1.5-5h15L21 9" />
          <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M5 12v8h14v-8" />
          <path d="M10 20v-5h4v5" />
        </>
      );
  }
}
