// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { businessListFixture } from '@/modules/businesses/api/businesses.fixtures';
import {
  useLocatedBusinessList,
  type LocatedBusinessListFetcher,
} from '@/modules/businesses/hooks/use-located-business-list';
import type { BusinessListResponse } from '@/modules/businesses/schemas/business-list.schema';
import { ApiError } from '@/shared/api/api-error';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const initialResult = businessListFixture({ page: 1, limit: 2 });
const locatedResult: BusinessListResponse = {
  ...initialResult,
  data: [...initialResult.data].reverse(),
};

describe('useLocatedBusinessList', () => {
  it('keeps initialResult when coords are null without calling fetcher', () => {
    const fetcher = vi.fn<LocatedBusinessListFetcher>();

    const withoutCoords = renderHook(() =>
      useLocatedBusinessList({
        initialResult,
        page: 1,
        coords: null,
        fetcher,
      }),
    );

    expect(withoutCoords.result.current).toEqual({
      result: initialResult,
      isUpdating: false,
      hasLocatedResult: false,
    });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('uses listBusinesses by default when fetcher is omitted and coords are provided', async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve(new Response(JSON.stringify(locatedResult), { status: 200 })),
    );
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() =>
      useLocatedBusinessList({
        initialResult,
        page: 1,
        category: 'panaderia',
        coords: { lat: -28.761, lng: -58.859 },
      }),
    );

    await waitFor(() => {
      expect(result.current.hasLocatedResult).toBe(true);
    });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/businesses?page=1&category=panaderia&lat=-28.761&lng=-58.859',
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
    expect(result.current.result).toEqual(locatedResult);
  });

  it('fetches located businesses with filters and updates the result', async () => {
    let resolveFetch!: (value: BusinessListResponse) => void;
    const fetcher = vi.fn<LocatedBusinessListFetcher>(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );

    const { result } = renderHook(() =>
      useLocatedBusinessList({
        initialResult,
        page: 2,
        locality: 'goya',
        category: 'panaderia',
        search: 'pan',
        openNow: true,
        coords: { lat: -28.74, lng: -58.92 },
        fetcher,
      }),
    );

    expect(result.current.isUpdating).toBe(true);
    expect(result.current.hasLocatedResult).toBe(false);
    expect(fetcher).toHaveBeenCalledWith({
      page: 2,
      locality: 'goya',
      category: 'panaderia',
      search: 'pan',
      openNow: true,
      lat: -28.74,
      lng: -58.92,
    });

    act(() => {
      resolveFetch(locatedResult);
    });

    await waitFor(() => {
      expect(result.current.isUpdating).toBe(false);
    });
    expect(result.current.hasLocatedResult).toBe(true);
    expect(result.current.result).toEqual(locatedResult);
  });

  it('keeps initialResult gracefully when fetcher rejects with ApiError', async () => {
    const fetcher = vi
      .fn<LocatedBusinessListFetcher>()
      .mockRejectedValue(new ApiError(0, 'NETWORK_ERROR', 'Sin conexión'));

    const { result } = renderHook(() =>
      useLocatedBusinessList({
        initialResult,
        page: 1,
        coords: { lat: -28.74, lng: -58.92 },
        fetcher,
      }),
    );

    await waitFor(() => {
      expect(result.current.isUpdating).toBe(false);
    });
    expect(result.current.hasLocatedResult).toBe(false);
    expect(result.current.result).toEqual(initialResult);
  });

  it('discards out-of-order responses from older requests', async () => {
    const resolvers: Array<(value: BusinessListResponse) => void> = [];
    const fetcher = vi.fn<LocatedBusinessListFetcher>(
      () =>
        new Promise((resolve) => {
          resolvers.push(resolve);
        }),
    );

    const secondLocatedResult: BusinessListResponse = {
      ...initialResult,
      total: 1,
      data: [initialResult.data[0]],
    };

    const { result, rerender } = renderHook(
      ({ lat }: { lat: number }) =>
        useLocatedBusinessList({
          initialResult,
          page: 1,
          coords: { lat, lng: -58.92 },
          fetcher,
        }),
      { initialProps: { lat: -28.74 } },
    );

    rerender({ lat: -28.75 });
    expect(fetcher).toHaveBeenCalledTimes(2);

    // Resuelve primero la segunda petición y después la primera (vieja).
    act(() => {
      resolvers[1](secondLocatedResult);
    });
    await waitFor(() => {
      expect(result.current.result).toEqual(secondLocatedResult);
    });

    act(() => {
      resolvers[0](locatedResult);
    });

    expect(result.current.result).toEqual(secondLocatedResult);
    expect(result.current.hasLocatedResult).toBe(true);
    expect(result.current.isUpdating).toBe(false);
  });

  // Es lo que pasaba en producción: el minificador copió listBusinesses dentro del valor por
  // defecto y cada render recibía una función nueva. Cada respuesta provocaba otro pedido.
  it('pide una sola vez aunque el fetcher llegue con una referencia nueva en cada render', async () => {
    const calls = vi.fn();

    const { result } = renderHook(() =>
      useLocatedBusinessList({
        initialResult,
        page: 1,
        coords: { lat: -27.4671, lng: -58.8334 },
        fetcher: (params) => {
          calls(params);
          return Promise.resolve(locatedResult);
        },
      }),
    );

    await waitFor(() => expect(result.current.hasLocatedResult).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(calls).toHaveBeenCalledTimes(1);
  });
});
