import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { MAX_DESCRIPTION_LENGTH } from '../../../shared/api/contract/api-constants.generated';
import { Button } from '../../../shared/ui/Button';
import { cx } from '../../../shared/ui/class-names';
import { Input } from '../../../shared/ui/Input';
import { PAYMENT_METHOD_OPTIONS } from '../domain/business-profile-mapper';
import {
  businessProfileFormSchema,
  type BusinessProfileFormValues,
  type Category,
  type LocalityOption,
  type PaymentMethod,
} from '../schemas/business-profile.schema';
import { BusinessLocationField } from './BusinessLocationField';

type FormField =
  'name' | 'categorySlug' | 'localitySlug' | 'description' | 'whatsapp' | 'instagram' | 'lat';
type FieldErrors = Partial<Record<FormField, string>>;

export type BusinessProfileFormProps = {
  formId?: string;
  discardSignal?: number;
  hideActionBar?: boolean;
  initialValues: BusinessProfileFormValues;
  categories: Category[];
  localities?: readonly LocalityOption[];
  isCreating: boolean;
  isSaving: boolean;
  saveError: string | null;
  saveSuccess: string | null;
  onSubmit: (values: BusinessProfileFormValues) => void | Promise<unknown>;
  onInteraction?: () => void;
  onDraftChange?: (values: BusinessProfileFormValues) => void;
  photoSection?: ReactNode;
};

const VALIDATED_FIELDS = new Set<string>([
  'name',
  'categorySlug',
  'localitySlug',
  'description',
  'whatsapp',
  'instagram',
  'lat',
]);

export function BusinessProfileForm({
  formId,
  discardSignal = 0,
  hideActionBar = false,
  initialValues,
  categories,
  localities = [],
  isCreating,
  isSaving,
  saveError,
  saveSuccess,
  onSubmit,
  onInteraction,
  onDraftChange,
  photoSection,
}: BusinessProfileFormProps) {
  const [values, setValues] = useState<BusinessProfileFormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const lastDiscardSignalRef = useRef(discardSignal);

  useEffect(() => {
    onDraftChange?.(values);
  }, [values, onDraftChange]);

  useEffect(() => {
    if (discardSignal === lastDiscardSignalRef.current) return;
    lastDiscardSignalRef.current = discardSignal;
    setValues(initialValues);
    setFieldErrors({});
    onInteraction?.();
  }, [discardSignal, initialValues, onInteraction]);

  function updateField<K extends keyof BusinessProfileFormValues>(
    field: K,
    nextValue: BusinessProfileFormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: nextValue }));
    onInteraction?.();
  }

  function updateLocation(coords: { lat: number | null; lng: number | null }) {
    setValues((current) => ({ ...current, lat: coords.lat, lng: coords.lng }));
    onInteraction?.();
  }

  function togglePaymentMethod(method: PaymentMethod) {
    setValues((current) => {
      const exists = current.paymentMethods.includes(method);
      const paymentMethods = exists
        ? current.paymentMethods.filter((item) => item !== method)
        : [...current.paymentMethods, method];
      return { ...current, paymentMethods };
    });
    onInteraction?.();
  }

  function handleDiscard() {
    setValues(initialValues);
    setFieldErrors({});
    onInteraction?.();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = businessProfileFormSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === 'string' && VALIDATED_FIELDS.has(field)) {
          const typedField = field as FormField;
          if (!nextErrors[typedField]) {
            nextErrors[typedField] = issue.message;
          }
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setValues(parsed.data);
    void onSubmit(parsed.data);
  }

  const descriptionCount = values.description.length;
  const isDescriptionOverLimit = descriptionCount > MAX_DESCRIPTION_LENGTH;
  const submitLabel = isSaving ? 'Guardando…' : isCreating ? 'Crear ficha' : 'Guardar cambios';
  const selectedLocality = localities.find((locality) => locality.slug === values.localitySlug);
  const localityCenter = selectedLocality
    ? { lat: selectedLocality.lat, lng: selectedLocality.lng }
    : undefined;

  return (
    <form id={formId} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {saveError && (
        <div role="alert" className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink">
          {saveError}
        </div>
      )}

      {saveSuccess && (
        <div
          role="status"
          className="rounded-field bg-mint px-4 py-3 text-sm font-bold text-brand dark:text-mint-light"
        >
          {saveSuccess}
        </div>
      )}

      <div className="divide-y divide-line/20 rounded-card border border-line/25 bg-surface shadow-card">
        <section className="flex flex-col gap-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg leading-tight font-bold text-ink">1. Identidad</h2>
            <p className="mt-0.5 text-xs text-muted">Lo primero que ven los vecinos al buscarte.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="business-name"
              label="Nombre"
              name="name"
              placeholder="Panadería La Espiga"
              value={values.name}
              onChange={(event) => updateField('name', event.target.value)}
              error={fieldErrors.name}
              disabled={isSaving}
            />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="business-category" className="text-sm font-bold">
                Rubro
              </label>
              <select
                id="business-category"
                name="categorySlug"
                value={values.categorySlug}
                onChange={(event) => updateField('categorySlug', event.target.value)}
                disabled={isSaving}
                aria-invalid={fieldErrors.categorySlug ? true : undefined}
                aria-describedby={fieldErrors.categorySlug ? 'business-category-error' : undefined}
                className={cx(
                  'h-12 w-full rounded-field border bg-surface px-4 text-base text-ink',
                  fieldErrors.categorySlug ? 'border-2 border-ink' : 'border-line',
                )}
              >
                <option value="">Elegí un rubro</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
              {fieldErrors.categorySlug && (
                <p
                  id="business-category-error"
                  className="rounded-field bg-alert px-3 py-2 text-sm text-ink"
                >
                  {fieldErrors.categorySlug}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="business-locality" className="text-sm font-bold">
              Localidad
            </label>
            <select
              id="business-locality"
              name="localitySlug"
              value={values.localitySlug}
              onChange={(event) => updateField('localitySlug', event.target.value)}
              disabled={isSaving}
              aria-invalid={fieldErrors.localitySlug ? true : undefined}
              aria-describedby={fieldErrors.localitySlug ? 'business-locality-error' : undefined}
              className={cx(
                'h-12 w-full rounded-field border bg-surface px-4 text-base text-ink',
                fieldErrors.localitySlug ? 'border-2 border-ink' : 'border-line',
              )}
            >
              <option value="">Elegí una localidad</option>
              {localities.map((locality) => (
                <option key={locality.slug} value={locality.slug}>
                  {locality.name}, {locality.province}
                </option>
              ))}
            </select>
            {fieldErrors.localitySlug && (
              <p
                id="business-locality-error"
                className="rounded-field bg-alert px-3 py-2 text-sm text-ink"
              >
                {fieldErrors.localitySlug}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="business-description" className="text-sm font-bold">
                Descripción corta
              </label>
              <span
                className={cx(
                  'text-xs font-bold tabular-nums',
                  isDescriptionOverLimit
                    ? 'rounded-field bg-alert px-2 py-0.5 text-ink'
                    : 'text-muted',
                )}
              >
                {descriptionCount} / {MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
            <textarea
              id="business-description"
              name="description"
              rows={3}
              placeholder="Contá en una línea qué ofrecés."
              value={values.description}
              onChange={(event) => updateField('description', event.target.value)}
              disabled={isSaving}
              aria-invalid={fieldErrors.description ? true : undefined}
              aria-describedby={fieldErrors.description ? 'business-description-error' : undefined}
              className={cx(
                'min-h-12 w-full rounded-field border bg-surface px-4 py-3 text-base text-ink placeholder:text-muted',
                fieldErrors.description ? 'border-2 border-ink' : 'border-line',
              )}
            />
            {fieldErrors.description && (
              <p
                id="business-description-error"
                className="rounded-field bg-alert px-3 py-2 text-sm text-ink"
              >
                {fieldErrors.description}
              </p>
            )}
          </div>
        </section>

        {photoSection}

        <section className="flex flex-col gap-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg leading-tight font-bold text-ink">3. Contacto</h2>
            <p className="mt-0.5 text-xs text-muted">Elegí por dónde te pueden escribir.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Input
                id="business-whatsapp"
                label="WhatsApp"
                name="whatsapp"
                type="tel"
                inputMode="tel"
                placeholder="+5493794123456"
                value={values.whatsapp}
                onChange={(event) => updateField('whatsapp', event.target.value)}
                error={fieldErrors.whatsapp}
                disabled={isSaving}
              />
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-xs font-medium text-muted-strong">
                <input
                  type="checkbox"
                  checked={values.whatsappPublic}
                  onChange={(event) => updateField('whatsappPublic', event.target.checked)}
                  disabled={isSaving}
                  className="size-4 accent-brand"
                />
                <span>
                  Visible en la ficha<span className="sr-only"> (WhatsApp)</span>
                </span>
              </label>
            </div>

            <div className="flex flex-col gap-2">
              <Input
                id="business-instagram"
                label="Instagram"
                name="instagram"
                placeholder="panaderialaespiga"
                hint="Escribí solo tu usuario; si ponés @ lo quitamos al guardar."
                value={values.instagram}
                onChange={(event) => updateField('instagram', event.target.value)}
                error={fieldErrors.instagram}
                disabled={isSaving}
              />
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-xs font-medium text-muted-strong">
                <input
                  type="checkbox"
                  checked={values.instagramPublic}
                  onChange={(event) => updateField('instagramPublic', event.target.checked)}
                  disabled={isSaving}
                  className="size-4 accent-brand"
                />
                <span>
                  Visible en la ficha<span className="sr-only"> (Instagram)</span>
                </span>
              </label>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg leading-tight font-bold text-ink">
              4. Pagos y entregas
            </h2>
            <p className="mt-0.5 text-xs text-muted">Marcá las opciones que aceptás en el local.</p>
          </div>

          <fieldset className="flex flex-col gap-3">
            <legend className="sr-only">Medios de pago</legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {PAYMENT_METHOD_OPTIONS.map((option) => {
                const checked = values.paymentMethods.includes(option.value);
                return (
                  <label
                    key={option.value}
                    className={cx(
                      'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-field border px-3.5 py-2.5 text-sm font-semibold transition-colors',
                      checked
                        ? 'border-brand bg-mint/45 text-ink'
                        : 'border-line/35 bg-paper/30 text-muted-strong hover:border-line',
                      isSaving && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePaymentMethod(option.value)}
                      disabled={isSaving}
                      className="size-4 accent-brand"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="flex min-h-11 items-center justify-between gap-3 rounded-field border border-line/25 bg-sand/30 px-4 py-3">
            <div>
              <label
                htmlFor="business-delivery"
                className="block cursor-pointer text-sm font-semibold text-ink"
              >
                Hago entregas a domicilio
              </label>
              <p id="business-delivery-hint" className="text-xs text-muted">
                Se muestra como etiqueta en tu ficha pública.
              </p>
            </div>
            <input
              id="business-delivery"
              type="checkbox"
              checked={values.offersDelivery}
              onChange={(event) => updateField('offersDelivery', event.target.checked)}
              disabled={isSaving}
              aria-describedby="business-delivery-hint"
              className="size-4 shrink-0 cursor-pointer accent-brand"
            />
          </div>
        </section>

        <BusinessLocationField
          lat={values.lat}
          lng={values.lng}
          defaultCenter={localityCenter}
          businessName={values.name.trim() || 'Tu negocio'}
          canEdit={true}
          disabled={isSaving}
          error={fieldErrors.lat}
          onChange={updateLocation}
        />
      </div>

      {!hideActionBar && (
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            type="button"
            onClick={handleDiscard}
            disabled={isSaving}
            className="w-full rounded-field! sm:w-auto"
          >
            Descartar
          </Button>
          <Button
            variant="brand"
            type="submit"
            disabled={isSaving}
            className="w-full rounded-field! sm:w-auto"
          >
            {submitLabel}
          </Button>
        </div>
      )}
    </form>
  );
}
