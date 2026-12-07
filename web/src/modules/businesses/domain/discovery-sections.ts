import type { BusinessListItem } from '../schemas/business-list.schema';

export type GroupedBusinessesByStatus = {
  open: BusinessListItem[];
  closed: BusinessListItem[];
};

export type DiscoveryModeParams = {
  search?: string;
  category?: string;
  openNow?: boolean;
  page: number;
};

// Agrupa los comercios según el estado ya calculado por la API, sin recalcular horarios en la web.
export function groupBusinessesByStatus(items: BusinessListItem[]): GroupedBusinessesByStatus {
  const open: BusinessListItem[] = [];
  const closed: BusinessListItem[] = [];

  for (const item of items) {
    if (item.status.state === 'open') {
      open.push(item);
    } else {
      closed.push(item);
    }
  }

  return { open, closed };
}

// El modo descubrimiento aplica solo en la primera página sin búsqueda ni filtros activos.
export function isDiscoveryMode({ search, category, openNow, page }: DiscoveryModeParams): boolean {
  return page === 1 && !search?.trim() && !category && !openNow;
}
