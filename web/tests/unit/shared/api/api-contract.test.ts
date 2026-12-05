import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  businessDetailSchema,
  type BusinessDetail,
  type ContactChannel,
  type PaymentMethod,
} from '@/modules/businesses/schemas/business-detail.schema';
import {
  businessListResponseSchema,
  type BusinessListItem,
  type BusinessListResponse,
  type BusinessStatus,
} from '@/modules/businesses/schemas/business-list.schema';
import {
  categoryListResponseSchema,
  type Category,
  type CategoryListResponse,
} from '@/modules/businesses/schemas/category-list.schema';
import {
  localityListResponseSchema,
  type Locality,
  type LocalityListResponse,
} from '@/modules/businesses/schemas/locality-list.schema';
import type { components, paths } from '@/shared/api/contract/api-types.generated';

type ApiSchemas = components['schemas'];
type BusinessesQuery = paths['/businesses']['get']['parameters']['query'];

describe('contrato de tipos con el backend (D-57)', () => {
  it('los tipos generados del contrato cubren los esquemas Zod de businesses y categories', () => {
    // Cambios aditivos del backend (campos nuevos aún no consumidos) son compatibles (D-60).
    // Cualquier campo borrado, renombrado o con tipo incompatible rompe este chequeo.
    expectTypeOf<ApiSchemas['BusinessStatus']>().toExtend<BusinessStatus>();
    expectTypeOf<ApiSchemas['BusinessListItem']>().toExtend<BusinessListItem>();
    expectTypeOf<ApiSchemas['BusinessListResponse']>().toExtend<BusinessListResponse>();
    expectTypeOf<ApiSchemas['BusinessDetail']>().toExtend<BusinessDetail>();
    expectTypeOf<ApiSchemas['ContactChannel']>().toExtend<ContactChannel>();
    expectTypeOf<ApiSchemas['Category']>().toExtend<Category>();
    expectTypeOf<ApiSchemas['CategoryListResponse']>().toExtend<CategoryListResponse>();
    expectTypeOf<ApiSchemas['Locality']>().toExtend<Locality>();
    expectTypeOf<ApiSchemas['LocalityListResponse']>().toExtend<LocalityListResponse>();
  });

  it('BusinessDetail incluye locality, channels, directionsUrl, paymentMethods y offersDelivery (D-65, D-67)', () => {
    expectTypeOf<BusinessDetail['locality']>().toEqualTypeOf<{
      slug: string;
      name: string;
      province: string;
    }>();
    expectTypeOf<BusinessDetail['channels']>().toEqualTypeOf<ContactChannel[]>();
    expectTypeOf<BusinessDetail['directionsUrl']>().toEqualTypeOf<string | null>();
    expectTypeOf<BusinessDetail['paymentMethods']>().toEqualTypeOf<PaymentMethod[]>();
    expectTypeOf<BusinessDetail['offersDelivery']>().toEqualTypeOf<boolean>();
  });

  it('los parámetros locality, openNow, lat y lng de GET /businesses existen en el contrato generado', () => {
    expectTypeOf<NonNullable<BusinessesQuery>['locality']>().toEqualTypeOf<string | undefined>();
    expectTypeOf<NonNullable<BusinessesQuery>['openNow']>().toEqualTypeOf<string | undefined>();
    expectTypeOf<NonNullable<BusinessesQuery>['lat']>().toEqualTypeOf<number | undefined>();
    expectTypeOf<NonNullable<BusinessesQuery>['lng']>().toEqualTypeOf<number | undefined>();
  });

  it('BusinessListItem incluye locality, lat, lng, distanceMeters y distanceFormatted (D-69)', () => {
    expectTypeOf<BusinessListItem['locality']>().toEqualTypeOf<{
      slug: string;
      name: string;
      province: string;
    }>();
    expectTypeOf<BusinessListItem['lat']>().toEqualTypeOf<number | null>();
    expectTypeOf<BusinessListItem['lng']>().toEqualTypeOf<number | null>();
    expectTypeOf<BusinessListItem['distanceMeters']>().toEqualTypeOf<number | null>();
    expectTypeOf<BusinessListItem['distanceFormatted']>().toEqualTypeOf<string | null>();
  });
});

interface OpenApiDocument {
  components?: {
    schemas?: Record<string, { example?: unknown }>;
  };
}

const openApiPath = fileURLToPath(new URL('../../../../../backend/openapi.json', import.meta.url));

// Dentro de Docker cada contenedor tiene solo su app: ahí no se lee backend/openapi.json.
describe.skipIf(!existsSync(openApiPath))('ejemplos de backend/openapi.json (D-57)', () => {
  const document = existsSync(openApiPath)
    ? (JSON.parse(readFileSync(openApiPath, 'utf8')) as OpenApiDocument)
    : {};

  it('BusinessListResponse pasa businessListResponseSchema', () => {
    const example = document.components?.schemas?.BusinessListResponse?.example;
    expect(example).toBeDefined();
    expect(example).toMatchObject(businessListResponseSchema.parse(example));
  });

  it('BusinessDetail pasa businessDetailSchema con channels, directionsUrl, paymentMethods y offersDelivery', () => {
    const example = document.components?.schemas?.BusinessDetail?.example;
    expect(example).toBeDefined();
    const parsed = businessDetailSchema.parse(example);
    expect(example).toMatchObject(parsed);
    expect(parsed.channels.length).toBeGreaterThan(0);
    expect(parsed.directionsUrl).not.toBeNull();
    expect(parsed.paymentMethods.length).toBeGreaterThan(0);
    expect(typeof parsed.offersDelivery).toBe('boolean');
  });

  it('CategoryListResponse pasa categoryListResponseSchema', () => {
    const example = document.components?.schemas?.CategoryListResponse?.example;
    expect(example).toBeDefined();
    expect(example).toMatchObject(categoryListResponseSchema.parse(example));
  });

  it('LocalityListResponse pasa localityListResponseSchema', () => {
    const example = document.components?.schemas?.LocalityListResponse?.example;
    expect(example).toBeDefined();
    expect(example).toMatchObject(localityListResponseSchema.parse(example));
  });
});
