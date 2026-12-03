import { describe, expect, it } from 'vitest';
import {
  EMPTY_BUSINESS_FORM,
  PAYMENT_METHOD_OPTIONS,
  formValuesToPayload,
  getBusinessProfileErrorMessage,
  profileToFormValues,
} from '../../../../../src/modules/businesses/domain/business-profile-mapper';
import type { OwnerBusinessProfile } from '../../../../../src/modules/businesses/schemas/business-profile.schema';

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

  it('maps an existing owner profile into form values', () => {
    const profile: OwnerBusinessProfile = {
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      categorySlug: 'panaderia',
      description: null,
      contactChannels: [{ type: 'whatsapp', value: '+5493794123456', isPublic: false }],
      paymentMethods: ['cash', 'card'],
      offersDelivery: true,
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

  it('normalizes form values into payload omitting empty channels and blank description', () => {
    const payload = formValuesToPayload({
      name: '  Kiosco Sur  ',
      categorySlug: ' kiosco ',
      description: '   ',
      whatsapp: ' +5493794123456 ',
      whatsappPublic: false,
      instagram: '  ',
      instagramPublic: true,
      paymentMethods: ['cash', 'transfer', 'cash'],
      offersDelivery: false,
    });

    expect(payload).toEqual({
      name: 'Kiosco Sur',
      categorySlug: 'kiosco',
      description: null,
      contactChannels: [{ type: 'whatsapp', value: '+5493794123456', isPublic: false }],
      paymentMethods: ['cash', 'transfer'],
      offersDelivery: false,
    });
  });

  it('strips leading @ from instagram and keeps both channels when filled', () => {
    const payload = formValuesToPayload({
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

    expect(payload.contactChannels).toEqual([
      { type: 'whatsapp', value: '+5493794000111', isPublic: true },
      { type: 'instagram', value: 'cafecentro', isPublic: false },
    ]);
    expect(payload.description).toBe('Café de especialidad');
  });

  it('maps API error codes to Spanish messages', () => {
    expect(getBusinessProfileErrorMessage('VALIDATION_ERROR')).toContain('datos');
    expect(getBusinessProfileErrorMessage('FORBIDDEN')).toContain('permiso');
    expect(getBusinessProfileErrorMessage('BUSINESS_NOT_FOUND')).toContain('encontramos');
    expect(getBusinessProfileErrorMessage('NETWORK_ERROR')).toContain('conectar');
    expect(getBusinessProfileErrorMessage('UNKNOWN_CODE')).toContain('error');
    expect(getBusinessProfileErrorMessage(null)).toContain('error');
  });
});
