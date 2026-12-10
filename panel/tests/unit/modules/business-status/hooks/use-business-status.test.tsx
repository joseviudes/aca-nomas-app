// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { BusinessStatusAdapter } from '../../../../../src/modules/business-status/api/business-status.api';
import { useBusinessStatus } from '../../../../../src/modules/business-status/hooks/use-business-status';
import type {
  OwnerBusinessStatus,
  OwnerStatusSnapshot,
} from '../../../../../src/modules/business-status/schemas/business-status.schema';
import { ApiError } from '../../../../../src/shared/api/api-error';

const openStatus: OwnerBusinessStatus = {
  state: 'open',
  reason: 'within_hours',
  closesAt: '2026-11-17T23:00:00.000Z',
  nextOpeningAt: null,
  isPaused: false,
  closedToday: false,
};

const closedTodayStatus: OwnerBusinessStatus = {
  state: 'closed_today',
  reason: 'closed_today',
  closesAt: null,
  nextOpeningAt: '2026-11-18T11:00:00.000Z',
  isPaused: false,
  closedToday: true,
};

const pausedAndClosedTodayStatus: OwnerBusinessStatus = {
  state: 'paused',
  reason: 'paused',
  closesAt: null,
  nextOpeningAt: null,
  isPaused: true,
  closedToday: true,
};

const snapshotFixture = (status: OwnerBusinessStatus = openStatus): OwnerStatusSnapshot => ({
  business: {
    slug: 'panaderia-la-espiga',
    name: 'Panadería La Espiga',
    approvalStatus: 'approved',
    rejectionReason: null,
  },
  status,
});

function createAdapter(overrides: Partial<BusinessStatusAdapter> = {}): BusinessStatusAdapter {
  return {
    loadOwnerStatus: vi.fn().mockResolvedValue(snapshotFixture()),
    markClosedToday: vi.fn().mockResolvedValue(closedTodayStatus),
    undoClosedToday: vi.fn().mockResolvedValue(openStatus),
    pauseBusiness: vi.fn().mockResolvedValue(pausedAndClosedTodayStatus),
    reactivateBusiness: vi.fn().mockResolvedValue(closedTodayStatus),
    ...overrides,
  };
}

describe('useBusinessStatus', () => {
  it('loads owner status and transitions from loading to ready', async () => {
    const adapter = createAdapter();
    const { result } = renderHook(() => useBusinessStatus(adapter));

    expect(result.current.viewState).toBe('loading');
    await waitFor(() => expect(result.current.viewState).toBe('ready'));
    expect(result.current.snapshot).toEqual(snapshotFixture());
  });

  it('transitions to empty when owner has no business', async () => {
    const adapter = createAdapter({ loadOwnerStatus: vi.fn().mockResolvedValue(null) });
    const { result } = renderHook(() => useBusinessStatus(adapter));

    await waitFor(() => expect(result.current.viewState).toBe('empty'));
    expect(result.current.snapshot).toBeNull();
  });

  it('handles load failure and recovers on retry', async () => {
    const loadOwnerStatus = vi
      .fn()
      .mockRejectedValueOnce(ApiError.network())
      .mockResolvedValueOnce(snapshotFixture());
    const adapter = createAdapter({ loadOwnerStatus });
    const { result } = renderHook(() => useBusinessStatus(adapter));

    await waitFor(() => expect(result.current.viewState).toBe('error'));
    expect(result.current.loadError).toContain('conexión');

    act(() => {
      result.current.retry();
    });

    await waitFor(() => expect(result.current.viewState).toBe('ready'));
    expect(loadOwnerStatus).toHaveBeenCalledTimes(2);
  });

  it('toggles closedToday and pause based on flags even when both are active', async () => {
    const adapter = createAdapter({
      loadOwnerStatus: vi.fn().mockResolvedValue(snapshotFixture(pausedAndClosedTodayStatus)),
    });
    const { result } = renderHook(() => useBusinessStatus(adapter));
    await waitFor(() => expect(result.current.viewState).toBe('ready'));

    // Even though state is 'paused', closedToday is true so toggleClosedToday must undo it.
    await act(async () => {
      await result.current.toggleClosedToday();
    });
    expect(adapter.undoClosedToday).toHaveBeenCalledWith('panaderia-la-espiga');

    // Reactivating when paused calls reactivateBusiness and applies server status.
    const adapter2 = createAdapter({
      loadOwnerStatus: vi.fn().mockResolvedValue(snapshotFixture(pausedAndClosedTodayStatus)),
    });
    const { result: result2 } = renderHook(() => useBusinessStatus(adapter2));
    await waitFor(() => expect(result2.current.viewState).toBe('ready'));

    await act(async () => {
      await result2.current.togglePause();
    });
    expect(adapter2.reactivateBusiness).toHaveBeenCalledWith('panaderia-la-espiga');
    expect(result2.current.snapshot?.status).toEqual(closedTodayStatus);
  });

  it('keeps last known snapshot and sets actionError when a mutation fails', async () => {
    const adapter = createAdapter({
      markClosedToday: vi.fn().mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'Error')),
    });
    const { result } = renderHook(() => useBusinessStatus(adapter));
    await waitFor(() => expect(result.current.viewState).toBe('ready'));

    await act(async () => {
      const ok = await result.current.toggleClosedToday();
      expect(ok).toBe(false);
    });

    expect(result.current.snapshot?.status).toEqual(openStatus);
    expect(result.current.actionError).toBeTruthy();
    expect(result.current.actionSuccess).toBeNull();
  });

  it('prevents concurrent mutations while an action is pending', async () => {
    let resolvePending!: (value: OwnerBusinessStatus) => void;
    const markClosedToday = vi.fn(
      () =>
        new Promise<OwnerBusinessStatus>((resolve) => {
          resolvePending = resolve;
        }),
    );
    const adapter = createAdapter({ markClosedToday });
    const { result } = renderHook(() => useBusinessStatus(adapter));
    await waitFor(() => expect(result.current.viewState).toBe('ready'));

    let firstPromise!: Promise<boolean>;
    let secondResult!: boolean;
    await act(async () => {
      firstPromise = result.current.toggleClosedToday();
      secondResult = await result.current.togglePause();
    });

    expect(secondResult).toBe(false);
    expect(adapter.pauseBusiness).not.toHaveBeenCalled();
    expect(result.current.pendingAction).toBe('closed_today');

    await act(async () => {
      resolvePending(closedTodayStatus);
      await firstPromise;
    });

    expect(result.current.pendingAction).toBeNull();
    expect(result.current.snapshot?.status).toEqual(closedTodayStatus);
  });

  it('applies both closedToday and pause mutations sequentially in saveStatusChanges', async () => {
    const adapter = createAdapter();
    const { result } = renderHook(() => useBusinessStatus(adapter));
    await waitFor(() => expect(result.current.viewState).toBe('ready'));

    await act(async () => {
      const ok = await result.current.saveStatusChanges({ closedToday: true, isPaused: true });
      expect(ok).toBe(true);
    });

    expect(adapter.markClosedToday).toHaveBeenCalledWith('panaderia-la-espiga');
    expect(adapter.pauseBusiness).toHaveBeenCalledWith('panaderia-la-espiga');
    expect(result.current.snapshot?.status).toEqual(pausedAndClosedTodayStatus);
    expect(result.current.actionSuccess).toBe('Estado actualizado.');
    expect(result.current.actionError).toBeNull();
  });

  it('does not call adapter in saveStatusChanges when nothing changed', async () => {
    const adapter = createAdapter();
    const { result } = renderHook(() => useBusinessStatus(adapter));
    await waitFor(() => expect(result.current.viewState).toBe('ready'));

    await act(async () => {
      const ok = await result.current.saveStatusChanges({ closedToday: false, isPaused: false });
      expect(ok).toBe(true);
    });

    expect(adapter.markClosedToday).not.toHaveBeenCalled();
    expect(adapter.pauseBusiness).not.toHaveBeenCalled();
  });
});
