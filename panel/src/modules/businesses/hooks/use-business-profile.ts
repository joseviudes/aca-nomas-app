import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api/api-error';
import { defaultBusinessProfileAdapter, type BusinessProfileAdapter } from '../api/businesses.api';
import {
  formValuesToCreateBody,
  formValuesToUpdateBody,
  getBusinessProfileErrorMessage,
} from '../domain/business-profile-mapper';
import type {
  BusinessProfileFormValues,
  Category,
  LocalityOption,
  OwnerBusiness,
} from '../schemas/business-profile.schema';

export type BusinessProfileStatus = 'loading' | 'ready' | 'error';

export function useBusinessProfile(
  adapter: BusinessProfileAdapter = defaultBusinessProfileAdapter,
) {
  const [status, setStatus] = useState<BusinessProfileStatus>('loading');
  const [profile, setProfile] = useState<OwnerBusiness | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [localities, setLocalities] = useState<LocalityOption[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const requestId = ++requestIdRef.current;

    Promise.all([adapter.getMyBusiness(), adapter.listCategories(), adapter.listLocalities()])
      .then(([loadedProfile, loadedCategories, loadedLocalities]) => {
        if (!isMountedRef.current || requestId !== requestIdRef.current) return;
        setProfile(loadedProfile);
        setCategories(loadedCategories);
        setLocalities(loadedLocalities);
        setLoadError(null);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (!isMountedRef.current || requestId !== requestIdRef.current) return;
        setLoadError(getBusinessProfileErrorMessage(error instanceof ApiError ? error.code : null));
        setStatus('error');
      });

    return () => {
      isMountedRef.current = false;
    };
  }, [adapter]);

  const reload = useCallback(() => {
    const requestId = ++requestIdRef.current;
    setStatus('loading');
    setLoadError(null);
    setSaveError(null);
    setSaveSuccess(null);
    setDeleteError(null);

    Promise.all([adapter.getMyBusiness(), adapter.listCategories(), adapter.listLocalities()])
      .then(([loadedProfile, loadedCategories, loadedLocalities]) => {
        if (!isMountedRef.current || requestId !== requestIdRef.current) return;
        setProfile(loadedProfile);
        setCategories(loadedCategories);
        setLocalities(loadedLocalities);
        setLoadError(null);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (!isMountedRef.current || requestId !== requestIdRef.current) return;
        setLoadError(getBusinessProfileErrorMessage(error instanceof ApiError ? error.code : null));
        setStatus('error');
      });
  }, [adapter]);

  const clearFeedback = useCallback(() => {
    setSaveError(null);
    setSaveSuccess(null);
    setDeleteError(null);
  }, []);

  const saveProfile = useCallback(
    async (values: BusinessProfileFormValues): Promise<boolean> => {
      setIsSaving(true);
      setSaveError(null);
      setSaveSuccess(null);

      try {
        if (profile === null) {
          const body = formValuesToCreateBody(values);
          const created = await adapter.createBusiness(body);
          if (!isMountedRef.current) return false;
          setProfile(created);
          setSaveSuccess('Creamos la ficha de tu negocio.');
          return true;
        }

        const body = formValuesToUpdateBody(values, profile);
        if (Object.keys(body).length === 0) {
          if (!isMountedRef.current) return false;
          setSaveSuccess('No hay cambios para guardar.');
          return true;
        }

        const updated = await adapter.updateBusiness(profile.slug, body);
        if (!isMountedRef.current) return false;
        setProfile(updated);
        setSaveSuccess('Guardamos los cambios de tu ficha.');
        return true;
      } catch (error) {
        if (!isMountedRef.current) return false;
        setSaveError(getBusinessProfileErrorMessage(error instanceof ApiError ? error.code : null));
        return false;
      } finally {
        if (isMountedRef.current) {
          setIsSaving(false);
        }
      }
    },
    [adapter, profile],
  );

  const deleteBusiness = useCallback(async (): Promise<boolean> => {
    if (profile === null) return false;
    setIsDeleting(true);
    setDeleteError(null);
    setSaveError(null);
    setSaveSuccess(null);

    try {
      await adapter.deleteBusiness(profile.slug);
      if (!isMountedRef.current) return false;
      setProfile(null);
      setSaveError(null);
      setDeleteError(null);
      setSaveSuccess('Tu negocio fue dado de baja. Podés crear una ficha nueva cuando quieras.');
      return true;
    } catch (error) {
      if (!isMountedRef.current) return false;
      setDeleteError(getBusinessProfileErrorMessage(error instanceof ApiError ? error.code : null));
      return false;
    } finally {
      if (isMountedRef.current) {
        setIsDeleting(false);
      }
    }
  }, [adapter, profile]);

  return {
    status,
    profile,
    categories,
    localities,
    loadError,
    isSaving,
    saveError,
    saveSuccess,
    isDeleting,
    deleteError,
    reload,
    saveProfile,
    deleteBusiness,
    clearFeedback,
  };
}
