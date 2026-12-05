import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api/api-error';
import {
  defaultBusinessStatusAdapter,
  type BusinessStatusAdapter,
} from '../api/business-status.api';
import { getBusinessStatusErrorMessage } from '../domain/status-copy';
import type { OwnerBusinessStatus, OwnerStatusSnapshot } from '../schemas/business-status.schema';

export type BusinessStatusViewState = 'loading' | 'error' | 'empty' | 'ready';
export type StatusPendingAction = 'closed_today' | 'pause' | 'save' | null;

export interface StatusChangesInput {
  closedToday: boolean;
  isPaused: boolean;
}

const getErrorCode = (error: unknown): string | null =>
  error instanceof ApiError ? error.code : null;

export function useBusinessStatus(adapter: BusinessStatusAdapter = defaultBusinessStatusAdapter) {
  const [viewState, setViewState] = useState<BusinessStatusViewState>('loading');
  const [snapshot, setSnapshot] = useState<OwnerStatusSnapshot | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<StatusPendingAction>(null);
  const [reloadCount, setReloadCount] = useState(0);

  const isMountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const pendingActionRef = useRef<StatusPendingAction>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const requestId = ++requestIdRef.current;

    adapter
      .loadOwnerStatus()
      .then((data) => {
        if (cancelled || !isMountedRef.current || requestId !== requestIdRef.current) return;
        setSnapshot(data);
        setViewState(data === null ? 'empty' : 'ready');
      })
      .catch((error: unknown) => {
        if (cancelled || !isMountedRef.current || requestId !== requestIdRef.current) return;
        setLoadError(getBusinessStatusErrorMessage(getErrorCode(error)));
        setViewState('error');
      });

    return () => {
      cancelled = true;
    };
  }, [adapter, reloadCount]);

  const runAction = useCallback(
    async (
      action: Exclude<StatusPendingAction, null>,
      execute: (slug: string) => Promise<OwnerBusinessStatus>,
      successMessage: string,
    ): Promise<boolean> => {
      if (!snapshot || pendingActionRef.current !== null) return false;

      pendingActionRef.current = action;
      setPendingAction(action);
      setActionError(null);
      setActionSuccess(null);

      try {
        const nextStatus = await execute(snapshot.business.slug);
        if (!isMountedRef.current) return false;
        setSnapshot((prev) => (prev ? { ...prev, status: nextStatus } : prev));
        setActionSuccess(successMessage);
        return true;
      } catch (error) {
        if (!isMountedRef.current) return false;
        setActionError(getBusinessStatusErrorMessage(getErrorCode(error)));
        return false;
      } finally {
        pendingActionRef.current = null;
        if (isMountedRef.current) setPendingAction(null);
      }
    },
    [snapshot],
  );

  const toggleClosedToday = useCallback(() => {
    if (!snapshot) return Promise.resolve(false);
    // El toggle se guía por closedToday, nunca por state (D-66).
    return snapshot.status.closedToday
      ? runAction('closed_today', adapter.undoClosedToday, 'Se deshizo «Hoy no abro».')
      : runAction('closed_today', adapter.markClosedToday, 'Marcaste «Hoy no abro».');
  }, [adapter, runAction, snapshot]);

  const togglePause = useCallback(() => {
    if (!snapshot) return Promise.resolve(false);
    // El toggle se guía por isPaused, nunca por state (D-66).
    return snapshot.status.isPaused
      ? runAction('pause', adapter.reactivateBusiness, 'Tu negocio volvió a estar activo.')
      : runAction('pause', adapter.pauseBusiness, 'Tu negocio quedó pausado.');
  }, [adapter, runAction, snapshot]);

  const saveStatusChanges = useCallback(
    async (next: StatusChangesInput): Promise<boolean> => {
      if (!snapshot || pendingActionRef.current !== null) return false;

      const closedChanged = next.closedToday !== snapshot.status.closedToday;
      const pausedChanged = next.isPaused !== snapshot.status.isPaused;
      if (!closedChanged && !pausedChanged) return true;

      pendingActionRef.current = 'save';
      setPendingAction('save');
      setActionError(null);
      setActionSuccess(null);

      let latestStatus = snapshot.status;

      try {
        // Las mutaciones se guían por los flags explícitos, nunca por state (D-66).
        if (closedChanged) {
          latestStatus = next.closedToday
            ? await adapter.markClosedToday(snapshot.business.slug)
            : await adapter.undoClosedToday(snapshot.business.slug);
        }

        if (pausedChanged) {
          latestStatus = next.isPaused
            ? await adapter.pauseBusiness(snapshot.business.slug)
            : await adapter.reactivateBusiness(snapshot.business.slug);
        }

        if (!isMountedRef.current) return false;
        setSnapshot((prev) => (prev ? { ...prev, status: latestStatus } : prev));
        setActionSuccess('Estado actualizado.');
        return true;
      } catch (error) {
        if (!isMountedRef.current) return false;
        if (latestStatus !== snapshot.status) {
          setSnapshot((prev) => (prev ? { ...prev, status: latestStatus } : prev));
        }
        setActionError(getBusinessStatusErrorMessage(getErrorCode(error)));
        return false;
      } finally {
        pendingActionRef.current = null;
        if (isMountedRef.current) setPendingAction(null);
      }
    },
    [adapter, snapshot],
  );

  const clearFeedback = useCallback(() => {
    setActionError(null);
    setActionSuccess(null);
  }, []);

  const retry = useCallback(() => {
    setViewState('loading');
    setLoadError(null);
    setActionError(null);
    setActionSuccess(null);
    setReloadCount((count) => count + 1);
  }, []);

  return {
    viewState,
    snapshot,
    loadError,
    actionError,
    actionSuccess,
    pendingAction,
    toggleClosedToday,
    togglePause,
    saveStatusChanges,
    clearFeedback,
    retry,
  };
}
