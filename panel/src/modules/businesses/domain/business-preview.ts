import type {
  BusinessProfileFormValues,
  Category,
  LocalityOption,
  PaymentMethod,
} from '../schemas/business-profile.schema';
import { PAYMENT_METHOD_OPTIONS } from './business-profile-mapper';

export type BusinessPreviewStatus = 'open' | 'paused';

export type BusinessPreviewModel = {
  name: string;
  hasCustomName: boolean;
  categoryName: string;
  localityName: string | null;
  description: string | null;
  photoUrl: string | null;
  status: BusinessPreviewStatus;
  hasWhatsapp: boolean;
  hasInstagram: boolean;
  paymentLabels: string[];
  offersDelivery: boolean;
  hasPaymentOrDelivery: boolean;
};

export type BuildBusinessPreviewInput = {
  values: BusinessProfileFormValues;
  categories: readonly Category[];
  localities?: readonly Pick<LocalityOption, 'slug' | 'name'>[];
  photoUrl: string | null;
  isPaused: boolean;
};

// Inicial para el marcador cuando falta la foto (misma regla que web/business-display.ts).
export function getBusinessInitial(name: string): string {
  const [first = ''] = Array.from(name.trim());
  return first.toLocaleUpperCase('es');
}

export function buildBusinessPreviewModel({
  values,
  categories,
  localities = [],
  photoUrl,
  isPaused,
}: BuildBusinessPreviewInput): BusinessPreviewModel {
  const trimmedName = values.name.trim();
  const matchedCategory = categories.find((category) => category.slug === values.categorySlug);
  const matchedLocality = localities.find((locality) => locality.slug === values.localitySlug);
  const trimmedDescription = values.description.trim();

  // Un canal oculto (isPublic === false) o vacío nunca se muestra en la vista previa (RN-06).
  const hasWhatsapp =
    values.whatsappPublic && values.whatsapp.trim().replace(/[\s()-]/g, '').length > 0;
  const hasInstagram =
    values.instagramPublic && values.instagram.trim().replace(/^@/, '').length > 0;

  const selectedMethods = new Set<PaymentMethod>(
    values.paymentMethods.map((method) => (method === 'mercado_pago' ? 'transfer' : method)),
  );
  const paymentLabels = PAYMENT_METHOD_OPTIONS.filter((option) =>
    selectedMethods.has(option.value),
  ).map((option) => option.label);

  return {
    name: trimmedName.length > 0 ? trimmedName : 'Nombre de tu negocio',
    hasCustomName: trimmedName.length > 0,
    categoryName: matchedCategory?.name ?? 'Rubro',
    localityName: matchedLocality?.name ?? null,
    description: trimmedDescription.length > 0 ? trimmedDescription : null,
    photoUrl,
    // El frontend no calcula isOpenNow (RN-01): solo refleja pausa o referencia ilustrativa.
    status: isPaused ? 'paused' : 'open',
    hasWhatsapp,
    hasInstagram,
    paymentLabels,
    offersDelivery: values.offersDelivery,
    hasPaymentOrDelivery: paymentLabels.length > 0 || values.offersDelivery,
  };
}
