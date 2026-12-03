import { useMemo } from 'react';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { BusinessProfileForm } from '../components/BusinessProfileForm';
import { profileToFormValues } from '../domain/business-profile-mapper';
import { useBusinessProfile } from '../hooks/use-business-profile';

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
        />
      )}
    </div>
  );
}
