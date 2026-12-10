// @vitest-environment jsdom
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { businessListFixture } from '@/modules/businesses/api/businesses.fixtures';
import { useLocatedBusinessList } from '@/modules/businesses/hooks/use-located-business-list';

const initialResult = businessListFixture({ page: 1, limit: 2 });
const calls = vi.fn();

// En el build de producción, el import de listBusinesses llegó como una función distinta en cada
// render. El getter lo simula: cada acceso devuelve una función nueva.
vi.mock('@/modules/businesses/api/businesses.api', () => ({
  get listBusinesses() {
    return (params: unknown) => {
      calls(params);
      return Promise.resolve(initialResult);
    };
  },
}));

afterEach(() => {
  cleanup();
  calls.mockClear();
});

describe('useLocatedBusinessList con el fetcher por defecto', () => {
  it('pide el listado una sola vez aunque la referencia a listBusinesses cambie en cada render', async () => {
    const { result } = renderHook(() =>
      useLocatedBusinessList({ initialResult, page: 1, coords: { lat: -27.4671, lng: -58.83 } }),
    );

    await waitFor(() => expect(result.current.hasLocatedResult).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(calls).toHaveBeenCalledTimes(1);
  });
});
