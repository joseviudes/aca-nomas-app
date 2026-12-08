import type {
  BusinessProfileFormValues,
  CreateBusinessBody,
  OwnerBusiness,
  OwnerContactChannel,
  PaymentMethod,
  UpdateBusinessBody,
} from '../schemas/business-profile.schema';
import { areLocationsEqual } from './business-location';

export type PaymentMethodOption = {
  value: PaymentMethod;
  label: string;
};

// Orden de visualización según el mockup de "Mi ficha" (docs/mockup/panel.md, sección 4).
export const PAYMENT_METHOD_OPTIONS: readonly PaymentMethodOption[] = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'transfer', label: 'Transferencia' },
  { value: 'card', label: 'Tarjeta' },
];

export const EMPTY_BUSINESS_FORM: BusinessProfileFormValues = {
  name: '',
  categorySlug: '',
  localitySlug: '',
  description: '',
  whatsapp: '',
  whatsappPublic: true,
  instagram: '',
  instagramPublic: true,
  paymentMethods: [],
  offersDelivery: false,
  lat: null,
  lng: null,
};

function normalizeWhatsapp(value: string): string {
  return value.trim().replace(/[\s()-]/g, '');
}

function normalizeInstagram(value: string): string {
  return value.trim().replace(/^@/, '');
}

function areChannelsEqual(a: OwnerContactChannel | null, b: OwnerContactChannel | null): boolean {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  return a.value === b.value && a.isPublic === b.isPublic;
}

function arePaymentMethodsEqual(
  nextMethods: PaymentMethod[],
  currentMethods: PaymentMethod[],
): boolean {
  if (nextMethods.length !== currentMethods.length) return false;
  const currentSet = new Set(currentMethods);
  return nextMethods.every((method) => currentSet.has(method));
}

// Unifica el valor legado "mercado_pago" en "transfer" sin duplicados.
function normalizePaymentMethods(methods: readonly PaymentMethod[]): PaymentMethod[] {
  return [...new Set(methods.map((method) => (method === 'mercado_pago' ? 'transfer' : method)))];
}

export function profileToFormValues(
  profile: OwnerBusiness | null,
  defaultLocalitySlug = '',
): BusinessProfileFormValues {
  if (!profile) {
    return { ...EMPTY_BUSINESS_FORM, localitySlug: defaultLocalitySlug, paymentMethods: [] };
  }

  return {
    name: profile.name,
    categorySlug: profile.category.slug,
    localitySlug: profile.locality.slug,
    description: profile.description ?? '',
    whatsapp: profile.channels.whatsapp?.value ?? '',
    whatsappPublic: profile.channels.whatsapp?.isPublic ?? true,
    instagram: profile.channels.instagram?.value ?? '',
    instagramPublic: profile.channels.instagram?.isPublic ?? true,
    paymentMethods: normalizePaymentMethods(profile.paymentMethods),
    offersDelivery: profile.offersDelivery,
    lat: profile.lat,
    lng: profile.lng,
  };
}

export function formValuesToCreateBody(values: BusinessProfileFormValues): CreateBusinessBody {
  const description = values.description.trim();
  const whatsapp = normalizeWhatsapp(values.whatsapp);
  const instagram = normalizeInstagram(values.instagram);

  const channels: NonNullable<CreateBusinessBody['channels']> = {};
  if (whatsapp) {
    channels.whatsapp = { value: whatsapp, isPublic: values.whatsappPublic };
  }
  if (instagram) {
    channels.instagram = { value: instagram, isPublic: values.instagramPublic };
  }

  return {
    name: values.name.trim(),
    categorySlug: values.categorySlug.trim(),
    localitySlug: values.localitySlug.trim(),
    description: description.length > 0 ? description : null,
    ...(Object.keys(channels).length > 0 ? { channels } : {}),
    paymentMethods: [...new Set(values.paymentMethods)],
    offersDelivery: values.offersDelivery,
    ...(values.lat !== null && values.lng !== null ? { lat: values.lat, lng: values.lng } : {}),
  };
}

export function formValuesToUpdateBody(
  values: BusinessProfileFormValues,
  current: OwnerBusiness,
): UpdateBusinessBody {
  const patch: UpdateBusinessBody = {};

  const name = values.name.trim();
  if (name !== current.name) {
    patch.name = name;
  }

  const categorySlug = values.categorySlug.trim();
  if (categorySlug !== current.category.slug) {
    patch.categorySlug = categorySlug;
  }

  const localitySlug = values.localitySlug.trim();
  if (localitySlug !== current.locality.slug) {
    patch.localitySlug = localitySlug;
  }

  const trimmedDescription = values.description.trim();
  const nextDescription = trimmedDescription.length > 0 ? trimmedDescription : null;
  if (nextDescription !== current.description) {
    patch.description = nextDescription;
  }

  const whatsapp = normalizeWhatsapp(values.whatsapp);
  const nextWhatsapp: OwnerContactChannel | null = whatsapp
    ? { value: whatsapp, isPublic: values.whatsappPublic }
    : null;

  const instagram = normalizeInstagram(values.instagram);
  const nextInstagram: OwnerContactChannel | null = instagram
    ? { value: instagram, isPublic: values.instagramPublic }
    : null;

  const channelsPatch: NonNullable<UpdateBusinessBody['channels']> = {};
  if (!areChannelsEqual(nextWhatsapp, current.channels.whatsapp)) {
    channelsPatch.whatsapp = nextWhatsapp;
  }
  if (!areChannelsEqual(nextInstagram, current.channels.instagram)) {
    channelsPatch.instagram = nextInstagram;
  }
  if (Object.keys(channelsPatch).length > 0) {
    patch.channels = channelsPatch;
  }

  const nextPaymentMethods = [...new Set(values.paymentMethods)];
  if (!arePaymentMethodsEqual(nextPaymentMethods, current.paymentMethods)) {
    patch.paymentMethods = nextPaymentMethods;
  }

  if (values.offersDelivery !== current.offersDelivery) {
    patch.offersDelivery = values.offersDelivery;
  }

  if (!areLocationsEqual(values, current)) {
    patch.lat = values.lat;
    patch.lng = values.lng;
  }

  return patch;
}

export function isProfileDirty(
  initial: BusinessProfileFormValues,
  draft: BusinessProfileFormValues,
): boolean {
  if (initial.name.trim() !== draft.name.trim()) return true;
  if (initial.categorySlug.trim() !== draft.categorySlug.trim()) return true;
  if (initial.localitySlug.trim() !== draft.localitySlug.trim()) return true;
  if (initial.description.trim() !== draft.description.trim()) return true;
  if (normalizeWhatsapp(initial.whatsapp) !== normalizeWhatsapp(draft.whatsapp)) return true;
  if (initial.whatsappPublic !== draft.whatsappPublic) return true;
  if (normalizeInstagram(initial.instagram) !== normalizeInstagram(draft.instagram)) return true;
  if (initial.instagramPublic !== draft.instagramPublic) return true;
  if (
    !arePaymentMethodsEqual(
      [...new Set(draft.paymentMethods)],
      [...new Set(initial.paymentMethods)],
    )
  ) {
    return true;
  }
  if (initial.offersDelivery !== draft.offersDelivery) return true;
  if (!areLocationsEqual(initial, draft)) return true;
  return false;
}

// Mensajes según error.code, nunca según error.message (D-30).
export function getBusinessProfileErrorMessage(code: string | null): string {
  switch (code) {
    case 'BUSINESS_ALREADY_EXISTS':
      return 'Ya tenés una ficha creada para tu negocio.';
    case 'VALIDATION_ERROR':
      return 'Revisá los datos ingresados e intentá de nuevo.';
    case 'FORBIDDEN':
      return 'No tenés permiso para editar esta ficha.';
    case 'BUSINESS_NOT_FOUND':
      return 'No encontramos la ficha de tu negocio.';
    case 'NETWORK_ERROR':
      return 'No pudimos conectar con el servidor. Intentá de nuevo en unos momentos.';
    default:
      return 'Ocurrió un error al guardar los cambios. Intentá de nuevo.';
  }
}
