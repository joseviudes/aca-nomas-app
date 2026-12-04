import { useRef, type ChangeEvent } from 'react';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { PHOTO_ACCEPT_ATTRIBUTE } from '../domain/business-photo';
import { BusinessPreviewPhoto } from './BusinessPreviewPhoto';

export type BusinessPhotoFieldProps = {
  businessName: string;
  photoUrl: string | null;
  hasPendingFile: boolean;
  canUpload: boolean;
  isUploading: boolean;
  disabled?: boolean;
  validationError: string | null;
  uploadError: string | null;
  uploadSuccess: string | null;
  onSelectFile: (file: File | null) => void;
  onRemovePhoto: () => void;
  onUploadPhoto: () => void;
};

export function BusinessPhotoField({
  businessName,
  photoUrl,
  hasPendingFile,
  canUpload,
  isUploading,
  disabled = false,
  validationError,
  uploadError,
  uploadSuccess,
  onSelectFile,
  onRemovePhoto,
  onUploadPhoto,
}: BusinessPhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorMessage = validationError ?? uploadError;
  const isBusy = disabled || isUploading;

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    // Se limpia el valor para permitir volver a elegir el mismo archivo si hace falta.
    event.target.value = '';
    onSelectFile(file);
  }

  return (
    <Card tone="surface" as="section" className="flex flex-col gap-5">
      <h2 className="font-display text-2xl leading-tight">Foto del local</h2>

      {errorMessage && (
        <div role="alert" className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink">
          {errorMessage}
        </div>
      )}

      {uploadSuccess && (
        <div role="status" className="rounded-field bg-mint px-4 py-3 text-sm font-bold text-brand">
          {uploadSuccess}
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <BusinessPreviewPhoto photoUrl={photoUrl} businessName={businessName} variant="thumbnail" />

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <input
            ref={inputRef}
            id="business-photo-input"
            type="file"
            accept={PHOTO_ACCEPT_ATTRIBUTE}
            onChange={handleFileChange}
            disabled={isBusy}
            aria-label="Foto del local"
            className="sr-only"
          />

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="secondary"
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isBusy}
            >
              {photoUrl ? 'Cambiar foto' : 'Elegir foto'}
            </Button>

            {photoUrl && (
              <Button variant="secondary" type="button" onClick={onRemovePhoto} disabled={isBusy}>
                Quitar
              </Button>
            )}

            {hasPendingFile && canUpload && (
              <Button variant="brand" type="button" onClick={onUploadPhoto} disabled={isBusy}>
                {isUploading ? 'Subiendo…' : 'Subir foto'}
              </Button>
            )}
          </div>

          <p className="text-sm text-muted">
            JPG, PNG o WebP hasta 5 MB. Una sola foto del frente o tus productos.
          </p>

          {hasPendingFile && !canUpload && (
            <p className="text-sm font-bold text-brand">
              Guardá tu ficha primero para poder subir la foto.
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
