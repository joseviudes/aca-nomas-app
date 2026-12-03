import { describe, expect, it } from 'vitest';
import {
  EMPTY_BUSINESS_FORM,
  PAYMENT_METHOD_OPTIONS,
  formValuesToCreateBody,
  formValuesToUpdateBody,
  getBusinessProfileErrorMessage,
  profileToFormValues,
} from '../../../../../src/modules/businesses/domain/business-profile-mapper';
import type { OwnerBusiness } from '../../../../../src/modules/businesses/schemas/business-profile.schema';

const BASE_PROFILE: OwnerBusiness = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  category: { slug: 'panaderia', name: 'Panadería' },
  description: 'Pan casero y facturas.',
  photoUrl: null,
  channels: {
    whatsapp: { value: '+5493794123456', isPublic: true },
    instagram: { value: 'laespiga', isPublic: false },
  },
  paymentMethods: ['cash', 'card'],
  offersDelivery: true,
  isPaused: false,
};

describe('business-profile-mapper', () => {
  it('exposes Spanish labels for every supported payment method', () => {
    expect(PAYMENT_METHOD_OPTIONS).toEqual([
      { value: 'cash', label: 'Efectivo' },
      { value: 'transfer', label: 'Transferencia' },
      { value: 'mercado_pago', label: 'Mercado Pago' },
      { value: 'card', label: 'Tarjeta' },
    ]);
  });

  it('returns an independent copy of EMPTY_BUSINESS_FORM when profile is null', () => {
    const formValues = profileToFormValues(null);

    expect(formValues).toEqual(EMPTY_BUSINESS_FORM);
    expect(formValues).not.toBe(EMPTY_BUSINESS_FORM);
    expect(formValues.paymentMethods).not.toBe(EMPTY_BUSINESS_FORM.paymentMethods);
  });

  it('maps an existing OwnerBusiness into form values', () => {
    const profile: OwnerBusiness = {
      ...BASE_PROFILE,
      description: null,
      channels: {
        whatsapp: { value: '+5493794123456', isPublic: false },
        instagram: null,
      },
    };

    expect(profileToFormValues(profile)).toEqual({
      name: 'Panadería La Espiga',
      categorySlug: 'panaderia',
      description: '',
      whatsapp: '+5493794123456',
      whatsappPublic: false,
      instagram: '',
      instagramPublic: true,
      paymentMethods: ['cash', 'card'],
      offersDelivery: true,
    });
  });

  it('builds CreateBusinessBody omitting empty channels and normalizing description and whatsapp', () => {
    const body = formValuesToCreateBody({
      name: '  Kiosco Sur  ',
      categorySlug: ' kiosco ',
      description: '   ',
      whatsapp: ' +54 9 (379) 412-3456 ',
      whatsappPublic: false,
      instagram: '  ',
      instagramPublic: true,
      paymentMethods: ['cash', 'transfer', 'cash'],
      offersDelivery: false,
    });

    expect(body).toEqual({
      name: 'Kiosco Sur',
      categorySlug: 'kiosco',
      description: null,
      channels: {
        whatsapp: { value: '+5493794123456', isPublic: false },
      },
      paymentMethods: ['cash', 'transfer'],
      offersDelivery: false,
    });
  });

  it('omits channels key in CreateBusinessBody when both channels are empty', () => {
    const body = formValuesToCreateBody({
      name: 'Kiosco Sur',
      categorySlug: 'kiosco',
      description: 'Abierto todos los días',
      whatsapp: '',
      whatsappPublic: true,
      instagram: '',
      instagramPublic: true,
      paymentMethods: [],
      offersDelivery: false,
    });

    expect(body).toEqual({
      name: 'Kiosco Sur',
      categorySlug: 'kiosco',
      description: 'Abierto todos los días',
      paymentMethods: [],
      offersDelivery: false,
    });
    expect('channels' in body).toBe(false);
  });

  it('strips leading @ from instagram and keeps both channels in CreateBusinessBody', () => {
    const body = formValuesToCreateBody({
      name: 'Café Centro',
      categorySlug: 'cafeteria',
      description: 'Café de especialidad',
      whatsapp: '+5493794000111',
      whatsappPublic: true,
      instagram: '@cafecentro',
      instagramPublic: false,
      paymentMethods: ['mercado_pago'],
      offersDelivery: true,
    });

    expect(body.channels).toEqual({
      whatsapp: { value: '+5493794000111', isPublic: true },
      instagram: { value: 'cafecentro', isPublic: false },
    });
    expect(body.description).toBe('Café de especialidad');
  });

  it('builds partial UpdateBusinessBody with only changed fields and null for deleted channels', () => {
    const patch = formValuesToUpdateBody(
      {
        name: 'Panadería La Espiga',
        categorySlug: 'panaderia',
        description: '',
        whatsapp: '+5493794123456',
        whatsappPublic: true,
        instagram: '',
        instagramPublic: false,
        paymentMethods: ['card', 'cash'],
        offersDelivery: true,
      },
      BASE_PROFILE,
    );

    expect(patch).toEqual({
      description: null,
      channels: {
        instagram: null,
      },
    });
  });

  it('returns an empty object from formValuesToUpdateBody when nothing changed', () => {
    const patch = formValuesToUpdateBody(profileToFormValues(BASE_PROFILE), BASE_PROFILE);

    expect(patch).toEqual({});
  });

  it('maps API error codes to Spanish messages', () => {
    expect(getBusinessProfileErrorMessage('BUSINESS_ALREADY_EXISTS')).toContain('ficha');
    expect(getBusinessProfileErrorMessage('VALIDATION_ERROR')).toContain('datos');
    expect(getBusinessProfileErrorMessage('FORBIDDEN')).toContain('permiso');
    expect(getBusinessProfileErrorMessage('BUSINESS_NOT_FOUND')).toContain('encontramos');
    expect(getBusinessProfileErrorMessage('NETWORK_ERROR')).toContain('conectar');
    expect(getBusinessProfileErrorMessage('UNKNOWN_CODE')).toContain('error');
    expect(getBusinessProfileErrorMessage(null)).toContain('error');
  });
});
