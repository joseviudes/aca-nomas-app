import { describe, expect, it } from 'vitest';
import {
  buildBusinessPreviewModel,
  getBusinessInitial,
} from '../../../../../src/modules/businesses/domain/business-preview';
import { EMPTY_BUSINESS_FORM } from '../../../../../src/modules/businesses/domain/business-profile-mapper';
import type {
  BusinessProfileFormValues,
  Category,
  LocalityOption,
} from '../../../../../src/modules/businesses/schemas/business-profile.schema';

const CATEGORIES: Category[] = [
  { slug: 'almacen', name: 'Almacén' },
  { slug: 'panaderia', name: 'Panadería' },
];

const LOCALITIES: LocalityOption[] = [
  {
    slug: 'bella-vista',
    name: 'Bella Vista',
    province: 'Corrientes',
    lat: -28.5082,
    lng: -59.0445,
  },
];

describe('getBusinessInitial', () => {
  it('returns the uppercase first character in Spanish locale', () => {
    expect(getBusinessInitial('panadería la espiga')).toBe('P');
    expect(getBusinessInitial('  ñandú')).toBe('Ñ');
    expect(getBusinessInitial('   ')).toBe('');
  });
});

describe('buildBusinessPreviewModel', () => {
  it('builds a complete preview model with ordered payment labels and open reference status', () => {
    const values: BusinessProfileFormValues = {
      name: '  Panadería La Espiga  ',
      categorySlug: 'panaderia',
      localitySlug: 'bella-vista',
      description: '  Pan casero y facturas.  ',
      whatsapp: '+5493794123456',
      whatsappPublic: true,
      instagram: '@laespiga',
      instagramPublic: true,
      paymentMethods: ['card', 'cash'],
      offersDelivery: true,
      lat: null,
      lng: null,
    };

    const model = buildBusinessPreviewModel({
      values,
      categories: CATEGORIES,
      localities: LOCALITIES,
      photoUrl: 'blob:photo-1',
      isPaused: false,
    });

    expect(model).toEqual({
      name: 'Panadería La Espiga',
      hasCustomName: true,
      categoryName: 'Panadería',
      localityName: 'Bella Vista',
      description: 'Pan casero y facturas.',
      photoUrl: 'blob:photo-1',
      status: 'open',
      hasWhatsapp: true,
      hasInstagram: true,
      paymentLabels: ['Efectivo', 'Tarjeta'],
      offersDelivery: true,
      hasPaymentOrDelivery: true,
    });
  });

  it('falls back cleanly when draft values are empty and reflects paused status', () => {
    const model = buildBusinessPreviewModel({
      values: EMPTY_BUSINESS_FORM,
      categories: CATEGORIES,
      photoUrl: null,
      isPaused: true,
    });

    expect(model.name).toBe('Nombre de tu negocio');
    expect(model.hasCustomName).toBe(false);
    expect(model.categoryName).toBe('Rubro');
    expect(model.localityName).toBeNull();
    expect(model.description).toBeNull();
    expect(model.status).toBe('paused');
    expect(model.hasWhatsapp).toBe(false);
    expect(model.hasInstagram).toBe(false);
    expect(model.hasPaymentOrDelivery).toBe(false);
  });

  it('hides contact channels when isPublic is false or value is effectively empty (RN-06)', () => {
    const values: BusinessProfileFormValues = {
      ...EMPTY_BUSINESS_FORM,
      whatsapp: '+5493794123456',
      whatsappPublic: false,
      instagram: '@',
      instagramPublic: true,
    };

    const model = buildBusinessPreviewModel({
      values,
      categories: CATEGORIES,
      photoUrl: null,
      isPaused: false,
    });

    expect(model.hasWhatsapp).toBe(false);
    expect(model.hasInstagram).toBe(false);
  });
});
