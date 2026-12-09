import { useMemo, useState } from 'react';
import { Button } from '../../../shared/ui/Button';
import { useOptionalOwnerBusinessContext } from '../../business-status';
import { BusinessLivePreview } from '../components/BusinessLivePreview';
import { BusinessPhotoField } from '../components/BusinessPhotoField';
import { BusinessProfileForm } from '../components/BusinessProfileForm';
import { isProfileDirty, profileToFormValues } from '../domain/business-profile-mapper';
import { useBusinessPhoto } from '../hooks/use-business-photo';
import { useBusinessProfile } from '../hooks/use-business-profile';
import type { BusinessProfileFormValues } from '../schemas/business-profile.schema';

const PROFILE_FORM_ID = 'business-profile-form';

export function BusinessProfilePage() {
  const ownerBusiness = useOptionalOwnerBusinessContext();
  const {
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
  } = useBusinessProfile();

  const defaultLocalitySlug = localities[0]?.slug ?? '';
  const initialValues = useMemo(
    () => profileToFormValues(profile, defaultLocalitySlug),
    [profile, defaultLocalitySlug],
  );
  const [draftValues, setDraftValues] = useState<BusinessProfileFormValues | null>(null);
  const [discardSignal, setDiscardSignal] = useState(0);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const previewValues = draftValues ?? initialValues;
  const isDirty = status === 'ready' && isProfileDirty(initialValues, previewValues);

  const photo = useBusinessPhoto({
    slug: profile?.slug ?? null,
    savedPhotoUrl: profile?.photoUrl ?? null,
  });

  async function handleSaveProfile(values: BusinessProfileFormValues) {
    const saved = await saveProfile(values);
    if (saved) {
      ownerBusiness?.retry();
    }
  }

  async function handleUploadPhoto() {
    const uploaded = await photo.uploadPhoto();
    if (uploaded) {
      ownerBusiness?.retry();
    }
  }

  function handleDiscard() {
    setDiscardSignal((count) => count + 1);
  }

  async function handleConfirmDelete() {
    const deleted = await deleteBusiness();
    if (deleted) {
      setIsConfirmingDelete(false);
      setDraftValues(null);
      ownerBusiness?.retry();
    }
  }

  const submitLabel = isSaving
    ? 'Guardando…'
    : profile === null
      ? 'Crear ficha'
      : 'Guardar cambios';

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-0 z-20 -mx-5 flex flex-wrap items-center justify-between gap-3 border-b border-line/20 bg-paper/95 px-5 py-3.5 backdrop-blur md:-mx-10 md:px-10">
        <div>
          <span className="caps-label text-muted-strong">Mi ficha</span>
          <div className="mt-0.5 flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl leading-tight font-bold tracking-tight text-ink sm:text-3xl">
              Datos de tu negocio
            </h1>
            {isDirty && (
              <span className="rounded-[6px] bg-accent px-2 py-0.5 text-xs font-bold text-accent-ink">
                Sin guardar
              </span>
            )}
          </div>
        </div>

        {status === 'ready' && (
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              type="button"
              onClick={handleDiscard}
              disabled={isSaving || isDeleting || !isDirty}
              className="rounded-field! border! border-line/40! bg-surface! px-3.5! text-sm! font-semibold! text-ink! hover:bg-sand/40!"
            >
              Descartar
            </Button>
            <Button
              variant="brand"
              type="submit"
              form={PROFILE_FORM_ID}
              disabled={isSaving || isDeleting}
              className="rounded-field! px-4! text-sm! font-semibold!"
            >
              {submitLabel}
            </Button>
          </div>
        )}
      </div>

      {status === 'loading' && (
        <div
          role="status"
          className="rounded-card border border-line/25 bg-surface p-6 shadow-card"
        >
          <p className="text-muted">Cargando tu ficha…</p>
        </div>
      )}

      {status === 'error' && (
        <div className="flex flex-col items-start gap-4 rounded-card border border-line/25 bg-surface p-6 shadow-card">
          <div
            role="alert"
            className="w-full rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink"
          >
            {loadError ?? 'No pudimos cargar tu ficha.'}
          </div>
          <Button variant="brand" onClick={reload} className="rounded-field!">
            Reintentar
          </Button>
        </div>
      )}

      {status === 'ready' && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <BusinessProfileForm
              key={profile?.slug ?? 'new-business'}
              formId={PROFILE_FORM_ID}
              discardSignal={discardSignal}
              hideActionBar
              initialValues={initialValues}
              categories={categories}
              localities={localities}
              isCreating={profile === null}
              isSaving={isSaving}
              saveError={saveError}
              saveSuccess={saveSuccess}
              onSubmit={handleSaveProfile}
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
                    void handleUploadPhoto();
                  }}
                />
              }
            />

            {profile !== null && (
              <section
                aria-labelledby="delete-business-heading"
                className="flex flex-col gap-3 rounded-card border border-line/25 bg-surface p-5 shadow-card sm:p-6"
              >
                <div>
                  <h2
                    id="delete-business-heading"
                    className="font-display text-base leading-tight font-bold text-ink"
                  >
                    Dar de baja tu negocio
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Tu negocio dejará de aparecer en AcáNomás. Podés crear una ficha nueva cuando
                    quieras.
                  </p>
                </div>

                {deleteError && (
                  <div
                    role="alert"
                    className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink"
                  >
                    {deleteError}
                  </div>
                )}

                {isConfirmingDelete ? (
                  <div className="flex flex-col gap-3 rounded-field border border-ink/20 bg-alert/35 p-4">
                    <p className="text-sm font-semibold text-ink">
                      ¿Seguro que querés dar de baja {profile.name}?
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="secondary"
                        type="button"
                        onClick={() => {
                          void handleConfirmDelete();
                        }}
                        disabled={isDeleting || isSaving}
                        className="rounded-field! border! border-ink/30! bg-alert! px-3.5! text-sm! font-bold! text-ink!"
                      >
                        {isDeleting ? 'Dando de baja…' : 'Sí, dar de baja'}
                      </Button>
                      <Button
                        variant="secondary"
                        type="button"
                        onClick={() => {
                          setIsConfirmingDelete(false);
                          clearFeedback();
                        }}
                        disabled={isDeleting}
                        className="rounded-field! border! border-line/40! bg-surface! px-3.5! text-sm! font-semibold! text-ink!"
                      >
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={() => {
                        clearFeedback();
                        setIsConfirmingDelete(true);
                      }}
                      disabled={isSaving || isDeleting}
                      className="rounded-field! border! border-line/40! bg-surface! px-3.5! text-sm! font-semibold! text-ink! hover:bg-alert/40!"
                    >
                      Dar de baja mi negocio
                    </Button>
                  </div>
                )}
              </section>
            )}
          </div>

          <div className="lg:sticky lg:top-24 lg:col-span-5 lg:max-h-[calc(100vh-7.5rem)] lg:overflow-y-auto lg:pr-1">
            <BusinessLivePreview
              values={previewValues}
              categories={categories}
              localities={localities}
              photoUrl={photo.photoUrl}
              isPaused={profile?.isPaused ?? false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
