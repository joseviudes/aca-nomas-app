import type {
  BusinessProfileFormValues,
  BusinessProfilePayload,
  ContactChannel,
  OwnerBusinessProfile,
  PaymentMethod,
} from '../schemas/business-profile.schema';

export type PaymentMethodOption = {
  value: PaymentMethod;
  label: string;
};

// Orden de visualización según el mockup de "Mi ficha" (docs/mockup/panel.md, sección 4).
export const PAYMENT_METHOD_OPTIONS: readonly PaymentMethodOption[] = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'transfer', label: 'Transferencia' },
  { value: 'mercado_pago', label: 'Mercado Pago' },
  { value: 'card', label: 'Tarjeta' },
];

export const EMPTY_BUSINESS_FORM: BusinessProfileFormValues = {
  name: '',
  categorySlug: '',
  description: '',
  whatsapp: '',
  whatsappPublic: true,
  instagram: '',
  instagramPublic: true,
  paymentMethods: [],
  offersDelivery: false,
};

export function profileToFormValues(
  profile: OwnerBusinessProfile | null,
): BusinessProfileFormValues {
  if (!profile) {
    return { ...EMPTY_BUSINESS_FORM, paymentMethods: [] };
  }

  const whatsappChannel = profile.contactChannels.find((channel) => channel.type === 'whatsapp');
  const instagramChannel = profile.contactChannels.find((channel) => channel.type === 'instagram');

  return {
    name: profile.name,
    categorySlug: profile.categorySlug,
    description: profile.description ?? '',
    whatsapp: whatsappChannel?.value ?? '',
    whatsappPublic: whatsappChannel?.isPublic ?? true,
    instagram: instagramChannel?.value ?? '',
    instagramPublic: instagramChannel?.isPublic ?? true,
    paymentMethods: [...profile.paymentMethods],
    offersDelivery: profile.offersDelivery,
  };
}

export function formValuesToPayload(values: BusinessProfileFormValues): BusinessProfilePayload {
  const description = values.description.trim();
  const whatsapp = values.whatsapp.trim();
  const instagram = values.instagram.trim().replace(/^@/, '');

  const contactChannels: ContactChannel[] = [];
  if (whatsapp) {
    contactChannels.push({
      type: 'whatsapp',
      value: whatsapp,
      isPublic: values.whatsappPublic,
    });
  }
  if (instagram) {
    contactChannels.push({
      type: 'instagram',
      value: instagram,
      isPublic: values.instagramPublic,
    });
  }

  return {
    name: values.name.trim(),
    categorySlug: values.categorySlug.trim(),
    description: description.length > 0 ? description : null,
    contactChannels,
    paymentMethods: [...new Set(values.paymentMethods)],
    offersDelivery: values.offersDelivery,
  };
}

// Mensajes según error.code, nunca según error.message (D-30).
export function getBusinessProfileErrorMessage(code: string | null): string {
  switch (code) {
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
