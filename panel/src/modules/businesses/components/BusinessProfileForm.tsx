import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { MAX_DESCRIPTION_LENGTH } from '../../../shared/api/contract/api-constants.generated';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { cx } from '../../../shared/ui/class-names';
import { Input } from '../../../shared/ui/Input';
import { PAYMENT_METHOD_OPTIONS } from '../domain/business-profile-mapper';
import {
  businessProfileFormSchema,
  type BusinessProfileFormValues,
  type Category,
  type PaymentMethod,
} from '../schemas/business-profile.schema';
import { BusinessLocationField } from './BusinessLocationField';

type FormField = 'name' | 'categorySlug' | 'description' | 'whatsapp' | 'instagram' | 'lat';
type FieldErrors = Partial<Record<FormField, string>>;

export type BusinessProfileFormProps = {
  initialValues: BusinessProfileFormValues;
  categories: Category[];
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
  'description',
  'whatsapp',
  'instagram',
  'lat',
]);

export function BusinessProfileForm({
  initialValues,
  categories,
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

  useEffect(() => {
    onDraftChange?.(values);
  }, [values, onDraftChange]);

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

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {saveError && (
        <div role="alert" className="rounded-field bg-alert px-4 py-3 text-sm font-bold text-ink">
          {saveError}
        </div>
      )}

      {saveSuccess && (
        <div role="status" className="rounded-field bg-mint px-4 py-3 text-sm font-bold text-brand">
          {saveSuccess}
        </div>
      )}

      <Card tone="surface" as="section" className="flex flex-col gap-5">
        <h2 className="font-display text-2xl leading-tight">Datos básicos</h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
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
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="business-description" className="text-sm font-bold">
              Descripción corta
            </label>
            <span
              className={cx(
                'text-xs font-bold',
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
              'w-full rounded-field border bg-surface px-4 py-3 text-base text-ink placeholder:text-muted',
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
      </Card>

      {photoSection}

      <Card tone="surface" as="section" className="flex flex-col gap-5">
        <h2 className="font-display text-2xl leading-tight">Contacto</h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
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
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-bold text-ink">
              <input
                type="checkbox"
                checked={values.whatsappPublic}
                onChange={(event) => updateField('whatsappPublic', event.target.checked)}
                disabled={isSaving}
                className="h-5 w-5 accent-brand"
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
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-bold text-ink">
              <input
                type="checkbox"
                checked={values.instagramPublic}
                onChange={(event) => updateField('instagramPublic', event.target.checked)}
                disabled={isSaving}
                className="h-5 w-5 accent-brand"
              />
              <span>
                Visible en la ficha<span className="sr-only"> (Instagram)</span>
              </span>
            </label>
          </div>
        </div>
      </Card>

      <Card tone="surface" as="section" className="flex flex-col gap-5">
        <h2 className="font-display text-2xl leading-tight">Pagos y entregas</h2>

        <fieldset className="flex flex-col gap-3">
          <legend className="text-sm font-bold text-ink">Medios de pago</legend>
          <div className="flex flex-wrap gap-2.5">
            {PAYMENT_METHOD_OPTIONS.map((option) => {
              const checked = values.paymentMethods.includes(option.value);
              return (
                <label
                  key={option.value}
                  className={cx(
                    'inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border px-4 text-sm font-bold',
                    checked ? 'border-brand bg-mint text-ink' : 'border-line bg-surface text-ink',
                    isSaving && 'cursor-not-allowed opacity-50',
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePaymentMethod(option.value)}
                    disabled={isSaving}
                    className="h-4 w-4 accent-brand"
                  />
                  <span>{option.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-bold text-ink">
          <input
            type="checkbox"
            checked={values.offersDelivery}
            onChange={(event) => updateField('offersDelivery', event.target.checked)}
            disabled={isSaving}
            className="h-5 w-5 accent-brand"
          />
          <span>Hago entregas a domicilio</span>
        </label>
      </Card>

      <BusinessLocationField
        lat={values.lat}
        lng={values.lng}
        businessName={values.name.trim() || 'Tu negocio'}
        canEdit={!isCreating}
        disabled={isSaving}
        error={fieldErrors.lat}
        onChange={updateLocation}
      />

      {/* En celular queda fijo sobre la barra de pestañas (docs/diseno.md, sección 9). */}
      <div className="sticky bottom-20 z-10 -mx-5 flex flex-col gap-3 border-t border-mint bg-paper px-5 py-3 sm:flex-row sm:justify-end md:static md:mx-0 md:border-t-0 md:bg-transparent md:p-0">
        <Button
          variant="secondary"
          type="button"
          onClick={handleDiscard}
          disabled={isSaving}
          className="w-full sm:w-auto"
        >
          Descartar
        </Button>
        <Button variant="brand" type="submit" disabled={isSaving} className="w-full sm:w-auto">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
