import { useRef, type ChangeEvent } from 'react';
import { Button } from '../../../shared/ui/Button';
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
    <section className="flex flex-col gap-4 p-5 sm:p-6">
      <div>
        <h2 className="font-display text-lg leading-tight font-bold text-ink">2. Foto del local</h2>
        <p className="mt-0.5 text-xs text-muted">
          Una foto clara del frente o tus productos ayuda a que te reconozcan.
        </p>
      </div>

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

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isBusy}
              className="rounded-field! border! border-brand! bg-surface! px-3.5! text-sm! font-semibold!"
            >
              {photoUrl ? 'Cambiar foto' : 'Elegir foto'}
            </Button>

            {/* Solo permite descartar una selección local pendiente; la foto guardada se reemplaza eligiendo otra. */}
            {hasPendingFile && (
              <Button
                variant="secondary"
                type="button"
                onClick={onRemovePhoto}
                disabled={isBusy}
                className="rounded-field! border! border-line/40! bg-surface! px-3.5! text-sm! font-semibold! text-muted-strong! hover:bg-sand/40! hover:text-ink!"
              >
                Quitar
              </Button>
            )}

            {hasPendingFile && canUpload && (
              <Button
                variant="brand"
                type="button"
                onClick={onUploadPhoto}
                disabled={isBusy}
                className="rounded-field! px-4! text-sm! font-semibold!"
              >
                {isUploading ? 'Subiendo…' : 'Subir foto'}
              </Button>
            )}
          </div>

          <p className="text-xs text-muted">
            JPG, PNG o WebP hasta 5 MB. Una sola foto del frente o tus productos.
          </p>

          {hasPendingFile && !canUpload && (
            <p className="text-sm font-bold text-brand">
              Guardá tu ficha primero para poder subir la foto.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
