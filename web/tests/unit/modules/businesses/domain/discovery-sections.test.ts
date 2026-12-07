import { describe, expect, it } from 'vitest';
import { businessListFixture } from '@/modules/businesses/api/businesses.fixtures';
import {
  groupBusinessesByStatus,
  isDiscoveryMode,
} from '@/modules/businesses/domain/discovery-sections';
import type {
  BusinessListItem,
  BusinessState,
} from '@/modules/businesses/schemas/business-list.schema';

function makeBusiness(slug: string, state: BusinessState): BusinessListItem {
  const sample = businessListFixture({ page: 1, limit: 1 }).data[0];
  return {
    ...sample,
    slug,
    name: `Comercio ${slug}`,
    status: {
      ...sample.status,
      state,
    },
  };
}

describe('groupBusinessesByStatus', () => {
  it('separates open businesses from closed, closed_today and paused while preserving order', () => {
    const openFirst = makeBusiness('abierto-1', 'open');
    const closedRegular = makeBusiness('cerrado-1', 'closed');
    const closedToday = makeBusiness('hoy-no-abre', 'closed_today');
    const openSecond = makeBusiness('abierto-2', 'open');
    const paused = makeBusiness('pausado', 'paused');

    const grouped = groupBusinessesByStatus([
      openFirst,
      closedRegular,
      closedToday,
      openSecond,
      paused,
    ]);

    expect(grouped.open.map((item) => item.slug)).toEqual(['abierto-1', 'abierto-2']);
    expect(grouped.closed.map((item) => item.slug)).toEqual([
      'cerrado-1',
      'hoy-no-abre',
      'pausado',
    ]);
  });

  it('handles empty, all-open and all-closed lists', () => {
    expect(groupBusinessesByStatus([])).toEqual({ open: [], closed: [] });

    const onlyOpen = [makeBusiness('a', 'open')];
    expect(groupBusinessesByStatus(onlyOpen)).toEqual({ open: onlyOpen, closed: [] });

    const onlyClosed = [makeBusiness('b', 'closed'), makeBusiness('c', 'paused')];
    expect(groupBusinessesByStatus(onlyClosed)).toEqual({ open: [], closed: onlyClosed });
  });
});

describe('isDiscoveryMode', () => {
  it('returns true only on page 1 without search, category or openNow', () => {
    expect(isDiscoveryMode({ page: 1 })).toBe(true);
    expect(isDiscoveryMode({ page: 1, search: '', openNow: false })).toBe(true);
    expect(isDiscoveryMode({ page: 1, search: '   ', category: undefined, openNow: false })).toBe(
      true,
    );
  });

  it('returns false when page is greater than 1 or any filter is active', () => {
    expect(isDiscoveryMode({ page: 2 })).toBe(false);
    expect(isDiscoveryMode({ page: 1, search: 'pan' })).toBe(false);
    expect(isDiscoveryMode({ page: 1, category: 'panaderia' })).toBe(false);
    expect(isDiscoveryMode({ page: 1, openNow: true })).toBe(false);
  });
});
