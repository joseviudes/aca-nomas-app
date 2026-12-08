import { describe, expect, it } from 'vitest';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
} from '../../../../../src/shared/api/contract/api-constants.generated';
import {
  businessProfileFormSchema,
  categoryListResponseSchema,
  categorySchema,
  ownerBusinessListResponseSchema,
  ownerBusinessSchema,
} from '../../../../../src/modules/businesses/schemas/business-profile.schema';

const validForm = {
  name: 'Panadería La Espiga',
  categorySlug: 'panaderia',
  localitySlug: 'mantilla',
  description: 'Pan casero y facturas.',
  whatsapp: '+5493794123456',
  whatsappPublic: true,
  instagram: 'panaderialaespiga',
  instagramPublic: true,
  paymentMethods: ['cash', 'mercado_pago'] as const,
  offersDelivery: true,
  lat: null,
  lng: null,
};

describe('business-profile.schema', () => {
  it('validates category and categoryListResponse schemas', () => {
    expect(categorySchema.parse({ slug: 'panaderia', name: 'Panadería' })).toEqual({
      slug: 'panaderia',
      name: 'Panadería',
    });

    const list = categoryListResponseSchema.parse({
      data: [{ slug: 'panaderia', name: 'Panadería' }],
      page: 1,
      limit: 20,
      total: 1,
    });
    expect(list.data).toHaveLength(1);
    expect(
      categoryListResponseSchema.safeParse({ data: [], page: 0, limit: 10, total: 0 }).success,
    ).toBe(false);
  });

  it('validates ownerBusinessSchema and ownerBusinessListResponseSchema', () => {
    const business = ownerBusinessSchema.parse({
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      description: null,
      category: { slug: 'panaderia', name: 'Panadería' },
      locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
      photoUrl: null,
      channels: {
        whatsapp: { value: '+5493794123456', isPublic: false },
        instagram: null,
      },
      paymentMethods: ['cash'],
      offersDelivery: false,
      isPaused: false,
      approvalStatus: 'approved',
      rejectionReason: null,
      lat: null,
      lng: null,
      ratingAverage: null,
      ratingCount: 0,
    });

    expect(business.description).toBeNull();
    expect(business.channels.whatsapp?.isPublic).toBe(false);
    expect(business.channels.instagram).toBeNull();

    const list = ownerBusinessListResponseSchema.parse({
      data: [business],
      page: 1,
      limit: 20,
      total: 1,
    });
    expect(list.data).toHaveLength(1);
  });

  it('accepts a valid form, trims text fields, cleans whatsapp punctuation, and strips leading @ from instagram', () => {
    const parsed = businessProfileFormSchema.parse({
      ...validForm,
      name: '  Panadería La Espiga  ',
      categorySlug: ' panaderia ',
      description: '  Pan recién horneado  ',
      whatsapp: ' +54 9 (379) 412-3456 ',
      instagram: '  @la.espiga_ok  ',
    });

    expect(parsed.name).toBe('Panadería La Espiga');
    expect(parsed.categorySlug).toBe('panaderia');
    expect(parsed.description).toBe('Pan recién horneado');
    expect(parsed.whatsapp).toBe('+5493794123456');
    expect(parsed.instagram).toBe('la.espiga_ok');
  });

  it('accepts empty optional description, whatsapp, and instagram', () => {
    const parsed = businessProfileFormSchema.parse({
      ...validForm,
      description: '',
      whatsapp: '',
      instagram: '',
      paymentMethods: [],
    });

    expect(parsed.description).toBe('');
    expect(parsed.whatsapp).toBe('');
    expect(parsed.instagram).toBe('');
  });

  it('rejects empty name or name above MAX_NAME_LENGTH', () => {
    const emptyResult = businessProfileFormSchema.safeParse({ ...validForm, name: '   ' });
    expect(emptyResult.success).toBe(false);

    const maxResult = businessProfileFormSchema.safeParse({
      ...validForm,
      name: 'a'.repeat(MAX_NAME_LENGTH),
    });
    expect(maxResult.success).toBe(true);

    const longResult = businessProfileFormSchema.safeParse({
      ...validForm,
      name: 'a'.repeat(MAX_NAME_LENGTH + 1),
    });
    expect(longResult.success).toBe(false);
  });

  it('rejects empty categorySlug and localitySlug', () => {
    expect(businessProfileFormSchema.safeParse({ ...validForm, categorySlug: '' }).success).toBe(
      false,
    );
    expect(businessProfileFormSchema.safeParse({ ...validForm, localitySlug: '' }).success).toBe(
      false,
    );
  });

  it('enforces MAX_DESCRIPTION_LENGTH from the contract', () => {
    expect(
      businessProfileFormSchema.safeParse({
        ...validForm,
        description: 'a'.repeat(MAX_DESCRIPTION_LENGTH),
      }).success,
    ).toBe(true);

    expect(
      businessProfileFormSchema.safeParse({
        ...validForm,
        description: 'a'.repeat(MAX_DESCRIPTION_LENGTH + 1),
      }).success,
    ).toBe(false);
  });

  it('validates international whatsapp format when provided', () => {
    expect(
      businessProfileFormSchema.safeParse({ ...validForm, whatsapp: '+5493794123456' }).success,
    ).toBe(true);
    expect(
      businessProfileFormSchema.safeParse({ ...validForm, whatsapp: '3794123456' }).success,
    ).toBe(false);
    expect(
      businessProfileFormSchema.safeParse({ ...validForm, whatsapp: '+0123456789' }).success,
    ).toBe(false);
    expect(businessProfileFormSchema.safeParse({ ...validForm, whatsapp: '+12345' }).success).toBe(
      false,
    );
    expect(
      businessProfileFormSchema.safeParse({ ...validForm, whatsapp: 'abc1234567' }).success,
    ).toBe(false);
  });

  it('validates instagram username format when provided', () => {
    expect(
      businessProfileFormSchema.safeParse({ ...validForm, instagram: 'usuario invalido' }).success,
    ).toBe(false);
    expect(
      businessProfileFormSchema.safeParse({ ...validForm, instagram: 'a'.repeat(31) }).success,
    ).toBe(false);
  });

  it('rejects duplicate or unknown payment methods', () => {
    expect(
      businessProfileFormSchema.safeParse({
        ...validForm,
        paymentMethods: ['cash', 'cash'],
      }).success,
    ).toBe(false);

    expect(
      businessProfileFormSchema.safeParse({
        ...validForm,
        paymentMethods: ['crypto'],
      }).success,
    ).toBe(false);
  });

  it('validates complete coordinate pairs and accepts (0, 0) in businessProfileFormSchema (D-69)', () => {
    expect(businessProfileFormSchema.safeParse({ ...validForm, lat: 0, lng: 0 }).success).toBe(
      true,
    );
    expect(
      businessProfileFormSchema.safeParse({ ...validForm, lat: -28.7506, lng: -58.6537 }).success,
    ).toBe(true);
    expect(
      businessProfileFormSchema.safeParse({ ...validForm, lat: -28.7506, lng: null }).success,
    ).toBe(false);
    expect(
      businessProfileFormSchema.safeParse({ ...validForm, lat: null, lng: -58.6537 }).success,
    ).toBe(false);
    expect(businessProfileFormSchema.safeParse({ ...validForm, lat: 91, lng: 0 }).success).toBe(
      false,
    );
    expect(businessProfileFormSchema.safeParse({ ...validForm, lat: 0, lng: 181 }).success).toBe(
      false,
    );
  });
});
