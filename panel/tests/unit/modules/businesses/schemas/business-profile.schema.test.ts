import { describe, expect, it } from 'vitest';
import { MAX_DESCRIPTION_LENGTH } from '../../../../../src/shared/api/contract/api-constants.generated';
import {
  businessProfileFormSchema,
  categoryListResponseSchema,
  categorySchema,
  ownerBusinessProfileSchema,
} from '../../../../../src/modules/businesses/schemas/business-profile.schema';

const validForm = {
  name: 'Panadería La Espiga',
  categorySlug: 'panaderia',
  description: 'Pan casero y facturas.',
  whatsapp: '+5493794123456',
  whatsappPublic: true,
  instagram: 'panaderialaespiga',
  instagramPublic: true,
  paymentMethods: ['cash', 'mercado_pago'] as const,
  offersDelivery: true,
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

  it('validates ownerBusinessProfileSchema', () => {
    const parsed = ownerBusinessProfileSchema.parse({
      slug: 'panaderia-la-espiga',
      name: 'Panadería La Espiga',
      categorySlug: 'panaderia',
      description: null,
      contactChannels: [{ type: 'whatsapp', value: '+5493794123456', isPublic: false }],
      paymentMethods: ['cash'],
      offersDelivery: false,
    });

    expect(parsed.description).toBeNull();
    expect(parsed.contactChannels[0]?.isPublic).toBe(false);
  });

  it('accepts a valid form, trims text fields, and strips leading @ from instagram', () => {
    const parsed = businessProfileFormSchema.parse({
      ...validForm,
      name: '  Panadería La Espiga  ',
      categorySlug: ' panaderia ',
      description: '  Pan recién horneado  ',
      whatsapp: ' +5493794123456 ',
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

  it('rejects empty name or name above 120 characters', () => {
    const emptyResult = businessProfileFormSchema.safeParse({ ...validForm, name: '   ' });
    expect(emptyResult.success).toBe(false);

    const longResult = businessProfileFormSchema.safeParse({
      ...validForm,
      name: 'a'.repeat(121),
    });
    expect(longResult.success).toBe(false);
  });

  it('rejects empty categorySlug', () => {
    const result = businessProfileFormSchema.safeParse({ ...validForm, categorySlug: '' });
    expect(result.success).toBe(false);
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

  it('validates whatsapp format when provided', () => {
    expect(
      businessProfileFormSchema.safeParse({ ...validForm, whatsapp: '3794123456' }).success,
    ).toBe(true);
    expect(businessProfileFormSchema.safeParse({ ...validForm, whatsapp: '12345' }).success).toBe(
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
});
