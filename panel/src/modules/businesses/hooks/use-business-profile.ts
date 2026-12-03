import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api/api-error';
import { defaultBusinessProfileAdapter, type BusinessProfileAdapter } from '../api/businesses.api';
import {
  formValuesToPayload,
  getBusinessProfileErrorMessage,
} from '../domain/business-profile-mapper';
import type {
  BusinessProfileFormValues,
  Category,
  OwnerBusinessProfile,
} from '../schemas/business-profile.schema';

export type BusinessProfileStatus = 'loading' | 'ready' | 'error';

export function useBusinessProfile(
  adapter: BusinessProfileAdapter = defaultBusinessProfileAdapter,
) {
  const [status, setStatus] = useState<BusinessProfileStatus>('loading');
  const [profile, setProfile] = useState<OwnerBusinessProfile | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const requestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const requestId = ++requestIdRef.current;

    Promise.all([adapter.getMyBusiness(), adapter.listCategories()])
      .then(([loadedProfile, loadedCategories]) => {
        if (!isMountedRef.current || requestId !== requestIdRef.current) return;
        setProfile(loadedProfile);
        setCategories(loadedCategories);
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

    Promise.all([adapter.getMyBusiness(), adapter.listCategories()])
      .then(([loadedProfile, loadedCategories]) => {
        if (!isMountedRef.current || requestId !== requestIdRef.current) return;
        setProfile(loadedProfile);
        setCategories(loadedCategories);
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
  }, []);

  const saveProfile = useCallback(
    async (values: BusinessProfileFormValues): Promise<boolean> => {
      setIsSaving(true);
      setSaveError(null);
      setSaveSuccess(null);

      try {
        const payload = formValuesToPayload(values);
        const isCreating = profile === null;
        const saved = isCreating
          ? await adapter.createBusiness(payload)
          : await adapter.updateBusiness(profile.slug, payload);

        if (!isMountedRef.current) return false;
        setProfile(saved);
        setSaveSuccess(
          isCreating ? 'Creamos la ficha de tu negocio.' : 'Guardamos los cambios de tu ficha.',
        );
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

  return {
    status,
    profile,
    categories,
    loadError,
    isSaving,
    saveError,
    saveSuccess,
    reload,
    saveProfile,
    clearFeedback,
  };
}
