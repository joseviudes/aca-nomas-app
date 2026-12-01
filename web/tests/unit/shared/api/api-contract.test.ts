import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  businessDetailSchema,
  type BusinessDetail,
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
    expectTypeOf<ApiSchemas['Category']>().toExtend<Category>();
    expectTypeOf<ApiSchemas['CategoryListResponse']>().toExtend<CategoryListResponse>();
  });

  it('los parámetros openNow, lat y lng de GET /businesses existen en el contrato generado', () => {
    expectTypeOf<NonNullable<BusinessesQuery>['openNow']>().toEqualTypeOf<string | undefined>();
    expectTypeOf<NonNullable<BusinessesQuery>['lat']>().toEqualTypeOf<number | undefined>();
    expectTypeOf<NonNullable<BusinessesQuery>['lng']>().toEqualTypeOf<number | undefined>();
  });

  it('BusinessListItem incluye distanceMeters y distanceFormatted', () => {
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

  it('BusinessDetail pasa businessDetailSchema', () => {
    const example = document.components?.schemas?.BusinessDetail?.example;
    expect(example).toBeDefined();
    expect(example).toMatchObject(businessDetailSchema.parse(example));
  });

  it('CategoryListResponse pasa categoryListResponseSchema', () => {
    const example = document.components?.schemas?.CategoryListResponse?.example;
    expect(example).toBeDefined();
    expect(example).toMatchObject(categoryListResponseSchema.parse(example));
  });
});
