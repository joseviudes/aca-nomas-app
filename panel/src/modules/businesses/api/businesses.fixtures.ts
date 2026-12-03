import type { Category, OwnerBusinessProfile } from '../schemas/business-profile.schema';

// Datos de ejemplo para Fase A y pruebas (D-40), basados en el seed de Mantilla.
export const CATEGORIES_FIXTURE: Category[] = [
  { slug: 'almacen', name: 'Almacén' },
  { slug: 'cafeteria', name: 'Cafetería' },
  { slug: 'ferreteria', name: 'Ferretería' },
  { slug: 'kiosco', name: 'Kiosco' },
  { slug: 'panaderia', name: 'Panadería' },
  { slug: 'verduleria', name: 'Verdulería' },
];

export const OWNER_BUSINESS_FIXTURE: OwnerBusinessProfile = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  categorySlug: 'panaderia',
  description: 'Pan casero, facturas y tortas por encargo.',
  contactChannels: [
    { type: 'whatsapp', value: '+5493794123456', isPublic: true },
    { type: 'instagram', value: 'panaderialaespiga', isPublic: true },
  ],
  paymentMethods: ['cash', 'transfer', 'mercado_pago'],
  offersDelivery: true,
};
