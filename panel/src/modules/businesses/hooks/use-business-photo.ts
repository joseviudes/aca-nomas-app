import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '../../../shared/api/api-error';
import { defaultBusinessPhotoAdapter, type BusinessPhotoAdapter } from '../api/business-photo.api';
import { getBusinessPhotoErrorMessage, validatePhotoFile } from '../domain/business-photo';

export type UseBusinessPhotoOptions = {
  slug: string | null;
  savedPhotoUrl: string | null;
  adapter?: BusinessPhotoAdapter;
};

export function useBusinessPhoto({
  slug,
  savedPhotoUrl,
  adapter = defaultBusinessPhotoAdapter,
}: UseBusinessPhotoOptions) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [isCleared, setIsCleared] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const localPreviewUrlRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);
  const previousSlugRef = useRef(slug);

  const revokeLocalPreviewUrl = useCallback(() => {
    if (localPreviewUrlRef.current) {
      URL.revokeObjectURL(localPreviewUrlRef.current);
      localPreviewUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      revokeLocalPreviewUrl();
    };
  }, [revokeLocalPreviewUrl]);

  // Al cambiar de negocio o darlo de baja (slug -> null), limpia el estado local para no mostrar fotos residuales.
  useEffect(() => {
    if (previousSlugRef.current === slug) return;
    previousSlugRef.current = slug;

    revokeLocalPreviewUrl();
    setSelectedFile(null);
    setLocalPreviewUrl(null);
    setUploadedPhotoUrl(null);
    setIsCleared(false);
    setValidationError(null);
    setUploadError(null);
    setUploadSuccess(null);
  }, [slug, revokeLocalPreviewUrl]);

  const selectFile = useCallback(
    (file: File | null) => {
      if (!file) return;

      setUploadError(null);
      setUploadSuccess(null);

      const validation = validatePhotoFile(file);
      if (!validation.ok) {
        setValidationError(validation.message);
        return;
      }

      revokeLocalPreviewUrl();
      const nextUrl = URL.createObjectURL(file);
      localPreviewUrlRef.current = nextUrl;

      setSelectedFile(file);
      setLocalPreviewUrl(nextUrl);
      setIsCleared(false);
      setValidationError(null);
    },
    [revokeLocalPreviewUrl],
  );

  const removePhoto = useCallback(() => {
    revokeLocalPreviewUrl();
    setSelectedFile(null);
    setLocalPreviewUrl(null);
    setUploadedPhotoUrl(null);
    setIsCleared(true);
    setValidationError(null);
    setUploadError(null);
    setUploadSuccess(null);
  }, [revokeLocalPreviewUrl]);

  const uploadPhoto = useCallback(async (): Promise<boolean> => {
    if (!selectedFile || !slug) return false;

    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const result = await adapter.uploadPhoto(slug, selectedFile);
      if (!isMountedRef.current) return false;

      revokeLocalPreviewUrl();
      setSelectedFile(null);
      setLocalPreviewUrl(null);
      setUploadedPhotoUrl(result.photoUrl);
      setIsCleared(false);
      setUploadSuccess('Actualizamos la foto de tu negocio.');
      return true;
    } catch (error: unknown) {
      if (!isMountedRef.current) return false;
      setUploadError(getBusinessPhotoErrorMessage(error instanceof ApiError ? error.code : null));
      return false;
    } finally {
      if (isMountedRef.current) {
        setIsUploading(false);
      }
    }
  }, [adapter, revokeLocalPreviewUrl, selectedFile, slug]);

  const photoUrl = localPreviewUrl ?? (isCleared ? null : (uploadedPhotoUrl ?? savedPhotoUrl));

  return {
    photoUrl,
    selectedFile,
    localPreviewUrl,
    uploadedPhotoUrl,
    validationError,
    uploadError,
    uploadSuccess,
    isUploading,
    selectFile,
    removePhoto,
    uploadPhoto,
  };
}
