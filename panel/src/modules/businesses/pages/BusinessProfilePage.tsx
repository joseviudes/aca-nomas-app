import { useMemo, useState } from 'react';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { BusinessLivePreview } from '../components/BusinessLivePreview';
import { BusinessPhotoField } from '../components/BusinessPhotoField';
import { BusinessProfileForm } from '../components/BusinessProfileForm';
import { profileToFormValues } from '../domain/business-profile-mapper';
import { useBusinessPhoto } from '../hooks/use-business-photo';
import { useBusinessProfile } from '../hooks/use-business-profile';
import type { BusinessProfileFormValues } from '../schemas/business-profile.schema';

export function BusinessProfilePage() {
  const {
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
  } = useBusinessProfile();

  const initialValues = useMemo(() => profileToFormValues(profile), [profile]);
  const [draftValues, setDraftValues] = useState<BusinessProfileFormValues | null>(null);
  const previewValues = draftValues ?? initialValues;

  const photo = useBusinessPhoto({
    slug: profile?.slug ?? null,
    savedPhotoUrl: profile?.photoUrl ?? null,
  });

  return (
    <div className="mx-auto flex max-w-page flex-col gap-6">
      <div>
        <span className="caps-label text-brand">Mi ficha</span>
        <h1 className="mt-2 font-display text-4xl leading-none md:text-5xl">Datos de tu negocio</h1>
      </div>

      {status === 'loading' && (
        <Card tone="surface" role="status">
          <p className="text-muted">Cargando tu ficha…</p>
        </Card>
      )}

      {status === 'error' && (
        <Card tone="surface" className="flex flex-col items-start gap-4">
          <div
            role="alert"
            className="w-full rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink"
          >
            {loadError ?? 'No pudimos cargar tu ficha.'}
          </div>
          <Button variant="brand" onClick={reload}>
            Reintentar
          </Button>
        </Card>
      )}

      {status === 'ready' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <BusinessProfileForm
            key={profile?.slug ?? 'new-business'}
            initialValues={initialValues}
            categories={categories}
            isCreating={profile === null}
            isSaving={isSaving}
            saveError={saveError}
            saveSuccess={saveSuccess}
            onSubmit={saveProfile}
            onInteraction={clearFeedback}
            onDraftChange={setDraftValues}
            photoSection={
              <BusinessPhotoField
                businessName={previewValues.name.trim() || profile?.name || 'Tu negocio'}
                photoUrl={photo.photoUrl}
                hasPendingFile={photo.selectedFile !== null}
                canUpload={profile !== null}
                isUploading={photo.isUploading}
                disabled={isSaving}
                validationError={photo.validationError}
                uploadError={photo.uploadError}
                uploadSuccess={photo.uploadSuccess}
                onSelectFile={photo.selectFile}
                onRemovePhoto={photo.removePhoto}
                onUploadPhoto={() => {
                  void photo.uploadPhoto();
                }}
              />
            }
          />

          <div className="lg:sticky lg:top-6">
            <BusinessLivePreview
              values={previewValues}
              categories={categories}
              photoUrl={photo.photoUrl}
              isPaused={profile?.isPaused ?? false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
