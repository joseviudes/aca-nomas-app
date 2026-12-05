// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  resetVisitorLocationCacheForTests,
  useVisitorLocation,
} from '@/modules/businesses/hooks/use-visitor-location';

type GeolocationMock = {
  getCurrentPosition: ReturnType<typeof vi.fn>;
};

const originalGeolocation = Object.getOwnPropertyDescriptor(navigator, 'geolocation');
const originalPermissions = Object.getOwnPropertyDescriptor(navigator, 'permissions');

function setNavigatorGeolocation(value: GeolocationMock | undefined) {
  if (value === undefined) {
    // Eliminamos la propiedad para simular navegadores sin 'geolocation' in navigator.
    Reflect.deleteProperty(navigator, 'geolocation');
    return;
  }

  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value,
  });
}

function setNavigatorPermissions(query?: ReturnType<typeof vi.fn>) {
  Object.defineProperty(navigator, 'permissions', {
    configurable: true,
    value: query ? { query } : undefined,
  });
}

beforeEach(() => {
  resetVisitorLocationCacheForTests();
  setNavigatorPermissions(undefined);
});

afterEach(() => {
  cleanup();
  resetVisitorLocationCacheForTests();
  if (originalGeolocation) {
    Object.defineProperty(navigator, 'geolocation', originalGeolocation);
  } else {
    Reflect.deleteProperty(navigator, 'geolocation');
  }
  if (originalPermissions) {
    Object.defineProperty(navigator, 'permissions', originalPermissions);
  } else {
    Reflect.deleteProperty(navigator, 'permissions');
  }
  vi.restoreAllMocks();
});

describe('useVisitorLocation', () => {
  it('returns unavailable when geolocation is not supported', async () => {
    setNavigatorGeolocation(undefined);

    const { result } = renderHook(() => useVisitorLocation());

    await waitFor(() => {
      expect(result.current.status).toBe('unavailable');
    });
    expect(result.current.coords).toBeNull();
  });

  it('sets denied without calling getCurrentPosition when permission is already denied', async () => {
    const getCurrentPosition = vi.fn();
    setNavigatorGeolocation({ getCurrentPosition });
    const query = vi.fn().mockResolvedValue({ state: 'denied' });
    setNavigatorPermissions(query);

    const { result } = renderHook(() => useVisitorLocation());

    await waitFor(() => {
      expect(result.current.status).toBe('denied');
    });
    expect(query).toHaveBeenCalledWith({ name: 'geolocation' });
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it('requests position and caches coordinates for subsequent mounts', async () => {
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      success({
        coords: { latitude: -28.7421, longitude: -58.9213 },
      } as GeolocationPosition);
    });
    setNavigatorGeolocation({ getCurrentPosition });

    const first = renderHook(() => useVisitorLocation());

    await waitFor(() => {
      expect(first.result.current.status).toBe('granted');
    });
    expect(first.result.current.coords).toEqual({ lat: -28.7421, lng: -58.9213 });
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(getCurrentPosition).toHaveBeenCalledWith(expect.any(Function), expect.any(Function), {
      enableHighAccuracy: false,
      timeout: 10_000,
      maximumAge: 300_000,
    });

    first.unmount();

    const second = renderHook(() => useVisitorLocation());
    expect(second.result.current.status).toBe('granted');
    expect(second.result.current.coords).toEqual({ lat: -28.7421, lng: -58.9213 });
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
  });

  it('marks wasRetriedAfterDenial when retrying from denied still receives PERMISSION_DENIED', async () => {
    const getCurrentPosition = vi.fn(
      (_success: PositionCallback, error?: PositionErrorCallback) => {
        error?.({ code: 1 } as GeolocationPositionError);
      },
    );
    setNavigatorGeolocation({ getCurrentPosition });

    const { result } = renderHook(() => useVisitorLocation());

    await waitFor(() => {
      expect(result.current.status).toBe('denied');
    });
    expect(result.current.wasRetriedAfterDenial).toBe(false);

    act(() => {
      result.current.requestLocation();
    });

    await waitFor(() => {
      expect(result.current.wasRetriedAfterDenial).toBe(true);
    });
    expect(result.current.status).toBe('denied');
    expect(result.current.isRetrying).toBe(false);
  });

  it('transitions to error on timeout/position unavailable and can retry to granted', async () => {
    let callCount = 0;
    let pendingSuccess: PositionCallback | undefined;
    const getCurrentPosition = vi.fn((success: PositionCallback, error?: PositionErrorCallback) => {
      callCount += 1;
      if (callCount === 1) {
        error?.({ code: 3 } as GeolocationPositionError);
        return;
      }
      pendingSuccess = success;
    });
    setNavigatorGeolocation({ getCurrentPosition });

    const { result } = renderHook(() => useVisitorLocation());

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    act(() => {
      result.current.requestLocation();
    });
    expect(result.current.isRetrying).toBe(true);

    act(() => {
      pendingSuccess?.({
        coords: { latitude: -28.75, longitude: -58.93 },
      } as GeolocationPosition);
    });

    expect(result.current.status).toBe('granted');
    expect(result.current.isRetrying).toBe(false);
    expect(result.current.coords).toEqual({ lat: -28.75, lng: -58.93 });
  });

  it('ignores late geolocation callbacks after unmount', async () => {
    let pendingSuccess: PositionCallback | undefined;
    const getCurrentPosition = vi.fn((success: PositionCallback) => {
      pendingSuccess = success;
    });
    setNavigatorGeolocation({ getCurrentPosition });

    const { result, unmount } = renderHook(() => useVisitorLocation());

    await waitFor(() => {
      expect(result.current.status).toBe('locating');
    });

    unmount();

    expect(() => {
      pendingSuccess?.({
        coords: { latitude: -28.74, longitude: -58.92 },
      } as GeolocationPosition);
    }).not.toThrow();
  });
});
