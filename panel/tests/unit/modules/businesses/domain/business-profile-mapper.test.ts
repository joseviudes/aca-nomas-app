import { describe, expect, it } from 'vitest';
import {
  EMPTY_BUSINESS_FORM,
  PAYMENT_METHOD_OPTIONS,
  formValuesToCreateBody,
  formValuesToUpdateBody,
  getBusinessProfileErrorMessage,
  isProfileDirty,
  profileToFormValues,
} from '../../../../../src/modules/businesses/domain/business-profile-mapper';
import type { OwnerBusiness } from '../../../../../src/modules/businesses/schemas/business-profile.schema';

const BASE_PROFILE: OwnerBusiness = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  category: { slug: 'panaderia', name: 'Panadería' },
  locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
  description: 'Pan casero y facturas.',
  photoUrl: null,
  channels: {
    whatsapp: { value: '+5493794123456', isPublic: true },
    instagram: { value: 'laespiga', isPublic: false },
  },
  paymentMethods: ['cash', 'card'],
  offersDelivery: true,
  isPaused: false,
  approvalStatus: 'approved',
  rejectionReason: null,
  lat: -28.7506,
  lng: -58.6537,
  ratingAverage: 4.5,
  ratingCount: 2,
};

describe('business-profile-mapper', () => {
  it('exposes Spanish labels for the three simplified payment methods', () => {
    expect(PAYMENT_METHOD_OPTIONS).toEqual([
      { value: 'cash', label: 'Efectivo' },
      { value: 'transfer', label: 'Transferencia' },
      { value: 'card', label: 'Tarjeta' },
    ]);
  });

  it('returns an independent copy of EMPTY_BUSINESS_FORM when profile is null and applies defaultLocalitySlug', () => {
    const formValues = profileToFormValues(null, 'bella-vista');

    expect(formValues).toEqual({ ...EMPTY_BUSINESS_FORM, localitySlug: 'bella-vista' });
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
      localitySlug: 'mantilla',
      description: '',
      whatsapp: '+5493794123456',
      whatsappPublic: false,
      instagram: '',
      instagramPublic: true,
      paymentMethods: ['cash', 'card'],
      offersDelivery: true,
      lat: -28.7506,
      lng: -58.6537,
    });
  });

  it('normalizes legacy mercado_pago into transfer and deduplicates in profileToFormValues', () => {
    const legacyOnly = profileToFormValues({
      ...BASE_PROFILE,
      paymentMethods: ['cash', 'mercado_pago'],
    });
    expect(legacyOnly.paymentMethods).toEqual(['cash', 'transfer']);

    const bothPresent = profileToFormValues({
      ...BASE_PROFILE,
      paymentMethods: ['transfer', 'mercado_pago', 'card'],
    });
    expect(bothPresent.paymentMethods).toEqual(['transfer', 'card']);
  });

  it('preserves (0, 0) coordinates in profileToFormValues without falsy coercion (D-69)', () => {
    const formValues = profileToFormValues({ ...BASE_PROFILE, lat: 0, lng: 0 });

    expect(formValues.lat).toBe(0);
    expect(formValues.lng).toBe(0);
  });

  it('builds CreateBusinessBody with lat/lng when provided, omitting empty channels and normalizing description and whatsapp', () => {
    const body = formValuesToCreateBody({
      name: '  Kiosco Sur  ',
      categorySlug: ' kiosco ',
      localitySlug: ' bella-vista ',
      description: '   ',
      whatsapp: ' +54 9 (379) 412-3456 ',
      whatsappPublic: false,
      instagram: '  ',
      instagramPublic: true,
      paymentMethods: ['cash', 'transfer', 'cash'],
      offersDelivery: false,
      lat: -28.7506,
      lng: -58.6537,
    });

    expect(body).toEqual({
      name: 'Kiosco Sur',
      categorySlug: 'kiosco',
      localitySlug: 'bella-vista',
      description: null,
      channels: {
        whatsapp: { value: '+5493794123456', isPublic: false },
      },
      paymentMethods: ['cash', 'transfer'],
      offersDelivery: false,
      lat: -28.7506,
      lng: -58.6537,
    });
  });

  it('preserves (0, 0) coordinates in CreateBusinessBody without falsy coercion', () => {
    const body = formValuesToCreateBody({
      ...EMPTY_BUSINESS_FORM,
      name: 'Kiosco Cero',
      categorySlug: 'kiosco',
      localitySlug: 'mantilla',
      lat: 0,
      lng: 0,
    });

    expect(body.lat).toBe(0);
    expect(body.lng).toBe(0);
  });

  it('omits channels key in CreateBusinessBody when both channels are empty', () => {
    const body = formValuesToCreateBody({
      name: 'Kiosco Sur',
      categorySlug: 'kiosco',
      localitySlug: 'mantilla',
      description: 'Abierto todos los días',
      whatsapp: '',
      whatsappPublic: true,
      instagram: '',
      instagramPublic: true,
      paymentMethods: [],
      offersDelivery: false,
      lat: null,
      lng: null,
    });

    expect(body).toEqual({
      name: 'Kiosco Sur',
      categorySlug: 'kiosco',
      localitySlug: 'mantilla',
      description: 'Abierto todos los días',
      paymentMethods: [],
      offersDelivery: false,
    });
    expect('channels' in body).toBe(false);
    expect('lat' in body).toBe(false);
    expect('lng' in body).toBe(false);
  });

  it('strips leading @ from instagram and keeps both channels in CreateBusinessBody', () => {
    const body = formValuesToCreateBody({
      name: 'Café Centro',
      categorySlug: 'cafeteria',
      localitySlug: 'mantilla',
      description: 'Café de especialidad',
      whatsapp: '+5493794000111',
      whatsappPublic: true,
      instagram: '@cafecentro',
      instagramPublic: false,
      paymentMethods: ['mercado_pago'],
      offersDelivery: true,
      lat: null,
      lng: null,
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
        localitySlug: 'bella-vista',
        description: '',
        whatsapp: '+5493794123456',
        whatsappPublic: true,
        instagram: '',
        instagramPublic: false,
        paymentMethods: ['card', 'cash'],
        offersDelivery: true,
        lat: -28.7506,
        lng: -58.6537,
      },
      BASE_PROFILE,
    );

    expect(patch).toEqual({
      localitySlug: 'bella-vista',
      description: null,
      channels: {
        instagram: null,
      },
    });
  });

  it('includes both lat and lng with full precision in UpdateBusinessBody only when location changes (D-69)', () => {
    const movedPatch = formValuesToUpdateBody(
      { ...profileToFormValues(BASE_PROFILE), lat: -28.75123456, lng: -58.65432198 },
      BASE_PROFILE,
    );
    expect(movedPatch).toEqual({ lat: -28.75123456, lng: -58.65432198 });

    const zeroPatch = formValuesToUpdateBody(
      { ...profileToFormValues(BASE_PROFILE), lat: 0, lng: 0 },
      BASE_PROFILE,
    );
    expect(zeroPatch).toEqual({ lat: 0, lng: 0 });

    const clearedPatch = formValuesToUpdateBody(
      { ...profileToFormValues(BASE_PROFILE), lat: null, lng: null },
      BASE_PROFILE,
    );
    expect(clearedPatch).toEqual({ lat: null, lng: null });

    const unchangedZeroPatch = formValuesToUpdateBody(
      { ...profileToFormValues(BASE_PROFILE), lat: 0, lng: 0 },
      { ...BASE_PROFILE, lat: 0, lng: 0 },
    );
    expect(unchangedZeroPatch).toEqual({});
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

  it('detects profile dirtiness ignoring whitespace, @ prefix, phone formatting, and payment order', () => {
    const initial = profileToFormValues(BASE_PROFILE);

    expect(isProfileDirty(initial, { ...initial })).toBe(false);
    expect(
      isProfileDirty(initial, {
        ...initial,
        name: '  Panadería La Espiga  ',
        whatsapp: '+54 9 (379) 412-3456',
        instagram: '@laespiga',
        paymentMethods: ['card', 'cash'],
      }),
    ).toBe(false);

    expect(isProfileDirty(initial, { ...initial, name: 'Otro nombre' })).toBe(true);
    expect(isProfileDirty(initial, { ...initial, localitySlug: 'bella-vista' })).toBe(true);
    expect(isProfileDirty(initial, { ...initial, offersDelivery: false })).toBe(true);
    expect(isProfileDirty(initial, { ...initial, paymentMethods: ['cash'] })).toBe(true);
    expect(isProfileDirty(initial, { ...initial, lat: 0, lng: 0 })).toBe(true);
    expect(isProfileDirty({ ...initial, lat: 0, lng: 0 }, { ...initial, lat: 0, lng: 0 })).toBe(
      false,
    );
  });
});
