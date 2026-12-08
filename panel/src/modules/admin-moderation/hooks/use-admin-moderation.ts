import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api/api-error';
import { approveBusiness, listAdminBusinesses, rejectBusiness } from '../api/admin-moderation.api';
import type { AdminBusinessItem, ApprovalStatus } from '../schemas/admin-moderation.schema';

export type AdminModerationViewState = 'loading' | 'ready' | 'error';

export interface AdminModerationAdapter {
  listAdminBusinesses: (status: ApprovalStatus) => Promise<AdminBusinessItem[]>;
  approveBusiness: (slug: string) => Promise<AdminBusinessItem>;
  rejectBusiness: (slug: string, reason?: string) => Promise<AdminBusinessItem>;
}

const defaultAdminModerationAdapter: AdminModerationAdapter = {
  listAdminBusinesses,
  approveBusiness,
  rejectBusiness,
};

export function getModerationErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'NETWORK_ERROR':
        return 'No pudimos conectarnos con el servidor. Verificá tu conexión e intentá de nuevo.';
      case 'BUSINESS_NOT_FOUND':
      case 'NOT_FOUND':
        return 'No encontramos ese negocio. Actualizá la lista e intentá de nuevo.';
      case 'FORBIDDEN':
        return 'No tenés permisos para moderar negocios.';
      case 'UNAUTHORIZED':
        return 'Tu sesión venció. Volvé a ingresar para continuar.';
      case 'VALIDATION_ERROR':
        return 'Revisá el motivo ingresado e intentá de nuevo.';
      default:
        return error.message || fallback;
    }
  }
  return fallback;
}

export function useAdminModeration(
  adapter: AdminModerationAdapter = defaultAdminModerationAdapter,
) {
  const [activeStatus, setActiveStatus] = useState<ApprovalStatus>('pending');
  const [viewState, setViewState] = useState<AdminModerationViewState>('loading');
  const [items, setItems] = useState<AdminBusinessItem[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [reloadToken, setReloadToken] = useState(0);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;

    adapter
      .listAdminBusinesses(activeStatus)
      .then((data) => {
        if (requestId !== requestIdRef.current) return;
        setItems(data);
        setLoadError(null);
        setViewState('ready');
      })
      .catch((error: unknown) => {
        if (requestId !== requestIdRef.current) return;
        setLoadError(
          getModerationErrorMessage(error, 'No pudimos cargar las solicitudes de negocios.'),
        );
        setViewState('error');
      });
  }, [activeStatus, adapter, reloadToken]);

  async function refreshCurrentTab() {
    const requestId = ++requestIdRef.current;
    try {
      const data = await adapter.listAdminBusinesses(activeStatus);
      if (requestId !== requestIdRef.current) return;
      setItems(data);
      setLoadError(null);
      setViewState('ready');
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      setLoadError(
        getModerationErrorMessage(error, 'No pudimos cargar las solicitudes de negocios.'),
      );
      setViewState('error');
    }
  }

  function selectStatus(nextStatus: ApprovalStatus) {
    if (nextStatus === activeStatus) return;
    setActiveStatus(nextStatus);
    setViewState('loading');
    setLoadError(null);
    setActionError(null);
  }

  function retry() {
    setViewState('loading');
    setLoadError(null);
    setReloadToken((count) => count + 1);
  }

  function clearActionError() {
    setActionError(null);
  }

  async function approve(slug: string): Promise<boolean> {
    setBusySlug(slug);
    setActionError(null);
    setStatusMessage(null);

    try {
      await adapter.approveBusiness(slug);
      setStatusMessage('Negocio aprobado y publicado.');
      await refreshCurrentTab();
      return true;
    } catch (error) {
      setActionError(
        getModerationErrorMessage(error, 'No pudimos aprobar el negocio. Intentá de nuevo.'),
      );
      return false;
    } finally {
      setBusySlug(null);
    }
  }

  async function reject(slug: string, reason?: string): Promise<boolean> {
    setBusySlug(slug);
    setActionError(null);
    setStatusMessage(null);

    const targetItem = items.find((item) => item.slug === slug);
    const isDeactivating = targetItem
      ? targetItem.approvalStatus === 'approved'
      : activeStatus === 'approved';

    try {
      await adapter.rejectBusiness(slug, reason);
      setStatusMessage(
        isDeactivating ? 'Negocio dado de baja. Se notificó al dueño.' : 'Solicitud rechazada.',
      );
      await refreshCurrentTab();
      return true;
    } catch (error) {
      setActionError(
        getModerationErrorMessage(
          error,
          isDeactivating
            ? 'No pudimos dar de baja el negocio. Intentá de nuevo.'
            : 'No pudimos rechazar la solicitud. Intentá de nuevo.',
        ),
      );
      return false;
    } finally {
      setBusySlug(null);
    }
  }

  return {
    activeStatus,
    viewState,
    items,
    loadError,
    busySlug,
    actionError,
    statusMessage,
    selectStatus,
    retry,
    approve,
    reject,
    clearActionError,
  };
}
