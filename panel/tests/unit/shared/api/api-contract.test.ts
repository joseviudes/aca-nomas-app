import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  adminBusinessActionResponseSchema,
  adminBusinessItemSchema,
  adminBusinessListResponseSchema,
  type AdminBusinessActionResponse,
  type AdminBusinessItem,
  type AdminBusinessListResponse,
} from '../../../../src/modules/admin-moderation/schemas/admin-moderation.schema';
import {
  loginFormSchema,
  registerFormSchema,
  registerResponseSchema,
  sessionUserSchema,
  type LoginFormValues,
  type RegisterFormValues,
  type RegisterResponse,
  type SessionUser,
} from '../../../../src/modules/auth/schemas/auth.schema';
import {
  ownerBusinessListResponseSchema as businessStatusOwnerListResponseSchema,
  ownerBusinessStatusSchema,
  ownerBusinessSummarySchema as businessStatusOwnerSummarySchema,
  type BusinessState,
  type OwnerBusinessListResponse as BusinessStatusOwnerListResponse,
  type OwnerBusinessStatus,
  type OwnerBusinessSummary as BusinessStatusOwnerSummary,
  type StatusReason,
} from '../../../../src/modules/business-status/schemas/business-status.schema';
import {
  businessProfileFormSchema,
  categoryListResponseSchema,
  categorySchema,
  createBusinessBodySchema,
  localityListResponseSchema,
  localityOptionSchema,
  ownerBusinessListResponseSchema,
  ownerBusinessSchema,
  ownerContactChannelSchema,
  updateBusinessBodySchema,
  uploadPhotoResponseSchema,
  type Category,
  type CategoryListResponse,
  type CreateBusinessBody,
  type LocalityListResponse,
  type LocalityOption,
  type OwnerBusiness,
  type OwnerBusinessListResponse,
  type OwnerContactChannel,
  type UpdateBusinessBody,
  type UploadPhotoResponse,
} from '../../../../src/modules/businesses/schemas/business-profile.schema';
import {
  businessDetailScheduleSchema,
  dayScheduleSchema,
  ownerBusinessListResponseSchema as openingHoursOwnerBusinessListResponseSchema,
  ownerBusinessSummarySchema,
  updateOpeningHoursBodySchema,
  weeklyScheduleResponseSchema,
  type BusinessDetailSchedule,
  type OwnerBusinessListResponse as OpeningHoursOwnerBusinessListResponse,
  type OwnerBusinessSummary,
  type UpdateOpeningHoursBody,
  type WeeklyScheduleResponse,
} from '../../../../src/modules/opening-hours/schemas/opening-hours.schema';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PASSWORD_LENGTH,
  MAX_SHIFTS_PER_DAY,
  MIN_PASSWORD_LENGTH,
} from '../../../../src/shared/api/contract/api-constants.generated';
import type { components } from '../../../../src/shared/api/contract/api-types.generated';

type ApiSchemas = components['schemas'];

describe('contrato de tipos y límites con el backend (D-57)', () => {
  it('los tipos generados del contrato cubren los esquemas Zod de auth', () => {
    // Cambios aditivos del backend (campos nuevos aún no consumidos) son compatibles (D-60).
    expectTypeOf<RegisterFormValues>().toExtend<ApiSchemas['RegisterBody']>();
    expectTypeOf<ApiSchemas['RegisterResponse']>().toExtend<RegisterResponse>();
    expectTypeOf<LoginFormValues>().toExtend<ApiSchemas['LoginBody']>();
    expectTypeOf<ApiSchemas['SessionUser']>().toExtend<SessionUser>();
  });

  it('covers business Category and owner business schemas from the contract', () => {
    expectTypeOf<ApiSchemas['Category']>().toExtend<Category>();
    expectTypeOf<ApiSchemas['CategoryListResponse']>().toExtend<CategoryListResponse>();
    expectTypeOf<ApiSchemas['Locality']>().toExtend<LocalityOption>();
    expectTypeOf<ApiSchemas['LocalityListResponse']>().toExtend<LocalityListResponse>();
    expectTypeOf<ApiSchemas['OwnerContactChannel']>().toExtend<OwnerContactChannel>();
    expectTypeOf<ApiSchemas['OwnerBusiness']>().toExtend<OwnerBusiness>();
    expectTypeOf<ApiSchemas['OwnerBusinessListResponse']>().toExtend<OwnerBusinessListResponse>();
    expectTypeOf<CreateBusinessBody>().toExtend<ApiSchemas['CreateBusinessBody']>();
    expectTypeOf<UpdateBusinessBody>().toExtend<ApiSchemas['UpdateBusinessBody']>();
    expectTypeOf<ApiSchemas['UploadPhotoResponse']>().toExtend<UploadPhotoResponse>();
  });

  it('respeta los límites MIN_PASSWORD_LENGTH y MAX_PASSWORD_LENGTH del contrato', () => {
    const name = 'María López';
    const email = 'duena@ejemplo.com';

    expect(
      registerFormSchema.safeParse({ name, email, password: 'a'.repeat(MIN_PASSWORD_LENGTH - 1) })
        .success,
    ).toBe(false);
    expect(
      registerFormSchema.safeParse({ name, email, password: 'a'.repeat(MIN_PASSWORD_LENGTH) })
        .success,
    ).toBe(true);
    expect(
      registerFormSchema.safeParse({ name, email, password: 'a'.repeat(MAX_PASSWORD_LENGTH) })
        .success,
    ).toBe(true);
    expect(
      registerFormSchema.safeParse({ name, email, password: 'a'.repeat(MAX_PASSWORD_LENGTH + 1) })
        .success,
    ).toBe(false);
  });

  it('enforces login password limits from the contract (1 to MAX_PASSWORD_LENGTH)', () => {
    const email = 'duena@ejemplo.com';

    expect(loginFormSchema.safeParse({ email, password: '' }).success).toBe(false);
    expect(loginFormSchema.safeParse({ email, password: 'a' }).success).toBe(true);
    expect(
      loginFormSchema.safeParse({ email, password: 'a'.repeat(MAX_PASSWORD_LENGTH) }).success,
    ).toBe(true);
    expect(
      loginFormSchema.safeParse({ email, password: 'a'.repeat(MAX_PASSWORD_LENGTH + 1) }).success,
    ).toBe(false);
  });

  it('enforces MAX_NAME_LENGTH and MAX_DESCRIPTION_LENGTH from the contract on business form', () => {
    const base = {
      name: 'Panadería La Espiga',
      categorySlug: 'panaderia',
      localitySlug: 'mantilla',
      description: '',
      whatsapp: '',
      whatsappPublic: true,
      instagram: '',
      instagramPublic: true,
      paymentMethods: [],
      offersDelivery: false,
      lat: null,
      lng: null,
    };

    expect(
      businessProfileFormSchema.safeParse({ ...base, name: 'a'.repeat(MAX_NAME_LENGTH) }).success,
    ).toBe(true);
    expect(
      businessProfileFormSchema.safeParse({ ...base, name: 'a'.repeat(MAX_NAME_LENGTH + 1) })
        .success,
    ).toBe(false);
    expect(
      businessProfileFormSchema.safeParse({
        ...base,
        description: 'a'.repeat(MAX_DESCRIPTION_LENGTH),
      }).success,
    ).toBe(true);
    expect(
      businessProfileFormSchema.safeParse({
        ...base,
        description: 'a'.repeat(MAX_DESCRIPTION_LENGTH + 1),
      }).success,
    ).toBe(false);
  });

  it('aligns opening-hours Zod schemas with generated contract types', () => {
    type ContractWeeklySchedule = Omit<WeeklyScheduleResponse, 'today' | 'days'> & {
      today: number;
      days: Array<
        Omit<WeeklyScheduleResponse['days'][number], 'dayOfWeek'> & { dayOfWeek: number }
      >;
    };
    type ContractBusinessDetailSchedule = Omit<BusinessDetailSchedule, 'schedule'> & {
      schedule: ContractWeeklySchedule;
    };

    expectTypeOf<UpdateOpeningHoursBody>().toExtend<ApiSchemas['UpdateOpeningHoursBody']>();
    expectTypeOf<ApiSchemas['WeeklySchedule']>().toExtend<ContractWeeklySchedule>();
    expectTypeOf<
      ApiSchemas['OwnerBusinessListResponse']
    >().toExtend<OpeningHoursOwnerBusinessListResponse>();
    expectTypeOf<ApiSchemas['OwnerBusiness']>().toExtend<OwnerBusinessSummary>();
    expectTypeOf<ApiSchemas['BusinessDetail']>().toExtend<ContractBusinessDetailSchedule>();
  });

  it('enforces MAX_SHIFTS_PER_DAY from the contract in dayScheduleSchema', () => {
    const validShifts = Array.from({ length: MAX_SHIFTS_PER_DAY }, (_, index) => ({
      opensAt: `${String(8 + index * 4).padStart(2, '0')}:00`,
      closesAt: `${String(12 + index * 4).padStart(2, '0')}:00`,
    }));

    expect(dayScheduleSchema.safeParse({ dayOfWeek: 1, shifts: [] }).success).toBe(true);
    expect(dayScheduleSchema.safeParse({ dayOfWeek: 1, shifts: validShifts }).success).toBe(true);
    expect(
      dayScheduleSchema.safeParse({
        dayOfWeek: 1,
        shifts: [...validShifts, { opensAt: '20:00', closesAt: '22:00' }],
      }).success,
    ).toBe(false);
  });

  it('aligns business-status Zod schemas with generated contract types', () => {
    expectTypeOf<ApiSchemas['OwnerBusinessStatus']>().toExtend<OwnerBusinessStatus>();
    expectTypeOf<ApiSchemas['OwnerBusinessStatus']['state']>().toExtend<BusinessState>();
    expectTypeOf<ApiSchemas['OwnerBusinessStatus']['reason']>().toExtend<StatusReason>();
    expectTypeOf<ApiSchemas['OwnerBusiness']>().toExtend<BusinessStatusOwnerSummary>();
    expectTypeOf<
      ApiSchemas['OwnerBusinessListResponse']
    >().toExtend<BusinessStatusOwnerListResponse>();
  });

  it('aligns admin-moderation Zod schemas with generated contract types', () => {
    expectTypeOf<ApiSchemas['AdminBusinessItem']>().toExtend<AdminBusinessItem>();
    expectTypeOf<ApiSchemas['AdminBusinessListResponse']>().toExtend<AdminBusinessListResponse>();
    expectTypeOf<
      ApiSchemas['AdminBusinessActionResponse']
    >().toExtend<AdminBusinessActionResponse>();
  });
});

interface OpenApiProperty {
  example?: unknown;
  minLength?: number;
  maxLength?: number;
  maxItems?: number;
  items?: OpenApiSchema;
  anyOf?: OpenApiProperty[];
}

interface OpenApiSchema {
  example?: unknown;
  properties?: Record<string, OpenApiProperty>;
}

interface OpenApiDocument {
  components?: {
    schemas?: Record<string, OpenApiSchema>;
  };
}

function exampleFromProperties(schema: OpenApiSchema | undefined): Record<string, unknown> {
  const properties = schema?.properties ?? {};
  return Object.fromEntries(Object.entries(properties).map(([key, prop]) => [key, prop.example]));
}

const openApiPath = fileURLToPath(new URL('../../../../../backend/openapi.json', import.meta.url));

// Dentro de Docker cada contenedor tiene solo su app: ahí no se lee backend/openapi.json.
describe.skipIf(!existsSync(openApiPath))('ejemplos de backend/openapi.json (D-57)', () => {
  const document = existsSync(openApiPath)
    ? (JSON.parse(readFileSync(openApiPath, 'utf8')) as OpenApiDocument)
    : {};

  it('RegisterBody coincide en límites y ejemplo con registerFormSchema', () => {
    const schema = document.components?.schemas?.RegisterBody;
    expect(schema?.properties?.password?.minLength).toBe(MIN_PASSWORD_LENGTH);
    expect(schema?.properties?.password?.maxLength).toBe(MAX_PASSWORD_LENGTH);

    const example = exampleFromProperties(schema);
    expect(example).toMatchObject(registerFormSchema.parse(example));
  });

  it('RegisterResponse pasa registerResponseSchema', () => {
    const example = exampleFromProperties(document.components?.schemas?.RegisterResponse);
    expect(example).toMatchObject(registerResponseSchema.parse(example));
  });

  it('LoginBody matches loginFormSchema limits and example', () => {
    const schema = document.components?.schemas?.LoginBody;
    expect(schema?.properties?.password?.minLength).toBe(1);
    expect(schema?.properties?.password?.maxLength).toBe(MAX_PASSWORD_LENGTH);

    const example = exampleFromProperties(schema);
    expect(example).toMatchObject(loginFormSchema.parse(example));
  });

  it('SessionUser passes sessionUserSchema', () => {
    const example = exampleFromProperties(document.components?.schemas?.SessionUser);
    expect(example).toMatchObject(sessionUserSchema.parse(example));
  });

  it('CategoryListResponse example passes categoryListResponseSchema and categorySchema', () => {
    const example = document.components?.schemas?.CategoryListResponse?.example;
    const parsed = categoryListResponseSchema.parse(example);

    expect(example).toMatchObject(parsed);
    expect(parsed.data.length).toBeGreaterThan(0);
    for (const item of parsed.data) {
      expect(item).toMatchObject(categorySchema.parse(item));
    }
  });

  it('LocalityListResponse example passes localityListResponseSchema and localityOptionSchema', () => {
    const example = document.components?.schemas?.LocalityListResponse?.example;
    const parsed = localityListResponseSchema.parse(example);

    expect(example).toMatchObject(parsed);
    expect(parsed.data.length).toBeGreaterThan(0);
    for (const item of parsed.data) {
      expect(item).toMatchObject(localityOptionSchema.parse(item));
    }
  });

  it('OwnerBusiness example passes ownerBusinessSchema and OwnerBusinessListResponse', () => {
    const example = document.components?.schemas?.OwnerBusiness?.example;
    const parsed = ownerBusinessSchema.parse(example);

    expect(example).toMatchObject(parsed);
    if (parsed.channels.whatsapp) {
      expect(parsed.channels.whatsapp).toMatchObject(
        ownerContactChannelSchema.parse(parsed.channels.whatsapp),
      );
    }

    const listExample = {
      data: [example],
      page: 1,
      limit: 20,
      total: 1,
    };
    expect(listExample).toMatchObject(ownerBusinessListResponseSchema.parse(listExample));
  });

  it('CreateBusinessBody and UpdateBusinessBody match contract limits', () => {
    const createSchema = document.components?.schemas?.CreateBusinessBody;
    const updateSchema = document.components?.schemas?.UpdateBusinessBody;

    expect(createSchema?.properties?.name?.minLength).toBe(1);
    expect(createSchema?.properties?.name?.maxLength).toBe(MAX_NAME_LENGTH);
    expect(
      createSchema?.properties?.description?.anyOf?.find(
        (variant) => variant.maxLength !== undefined,
      )?.maxLength,
    ).toBe(MAX_DESCRIPTION_LENGTH);

    expect(updateSchema?.properties?.name?.minLength).toBe(1);
    expect(updateSchema?.properties?.name?.maxLength).toBe(MAX_NAME_LENGTH);

    const sampleCreate: CreateBusinessBody = {
      name: 'Panadería La Espiga',
      categorySlug: 'panaderia',
      description: 'Pan casero, facturas y tortas por encargo.',
      channels: {
        whatsapp: { value: '+5493794123456', isPublic: true },
        instagram: { value: 'laespiga', isPublic: false },
      },
      paymentMethods: ['cash', 'transfer'],
      offersDelivery: true,
    };
    expect(sampleCreate).toMatchObject(createBusinessBodySchema.parse(sampleCreate));

    const sampleUpdate: UpdateBusinessBody = {
      description: null,
      channels: { instagram: null },
    };
    expect(sampleUpdate).toMatchObject(updateBusinessBodySchema.parse(sampleUpdate));

    // D-69: lat y lng van siempre en par completo (ambas numéricas, ambas null o ambas ausentes), 0 es válido.
    expect(updateBusinessBodySchema.safeParse({ lat: 0, lng: 0 }).success).toBe(true);
    expect(updateBusinessBodySchema.safeParse({ lat: null, lng: null }).success).toBe(true);
    expect(updateBusinessBodySchema.safeParse({ lat: -28.7506 }).success).toBe(false);
    expect(updateBusinessBodySchema.safeParse({ lng: -58.6537 }).success).toBe(false);
    expect(updateBusinessBodySchema.safeParse({ lat: -28.7506, lng: null }).success).toBe(false);
    expect(updateBusinessBodySchema.safeParse({ lat: null, lng: -58.6537 }).success).toBe(false);
    expect(updateBusinessBodySchema.safeParse({ lat: 91, lng: 0 }).success).toBe(false);
    expect(updateBusinessBodySchema.safeParse({ lat: 0, lng: -181 }).success).toBe(false);
  });

  it('UploadPhotoResponse example passes uploadPhotoResponseSchema', () => {
    const example = exampleFromProperties(document.components?.schemas?.UploadPhotoResponse);
    expect(example).toMatchObject(uploadPhotoResponseSchema.parse(example));
  });

  it('UpdateOpeningHoursBody matches updateOpeningHoursBodySchema limits and example', () => {
    const schema = document.components?.schemas?.UpdateOpeningHoursBody;
    expect(schema?.properties?.days?.items?.properties?.shifts?.maxItems).toBe(MAX_SHIFTS_PER_DAY);

    const example = schema?.example as Record<string, unknown>;
    expect(example).toMatchObject(updateOpeningHoursBodySchema.parse(example));
  });

  it('OwnerBusiness example passes ownerBusinessSummarySchema and opening-hours list schema', () => {
    const example = document.components?.schemas?.OwnerBusiness?.example as Record<string, unknown>;
    expect(example).toMatchObject(ownerBusinessSummarySchema.parse(example));

    const listExample = {
      data: [example],
      page: 1,
      limit: 20,
      total: 1,
    };
    expect(listExample).toMatchObject(
      openingHoursOwnerBusinessListResponseSchema.parse(listExample),
    );
  });

  it('BusinessDetail example passes businessDetailScheduleSchema and weeklyScheduleResponseSchema', () => {
    const example = document.components?.schemas?.BusinessDetail?.example as Record<
      string,
      unknown
    >;
    const parsedDetail = businessDetailScheduleSchema.parse(example);
    expect(example).toMatchObject(parsedDetail);

    const scheduleExample = example.schedule as Record<string, unknown>;
    expect(scheduleExample).toMatchObject(weeklyScheduleResponseSchema.parse(scheduleExample));
  });

  it('OwnerBusinessStatus example passes ownerBusinessStatusSchema', () => {
    const example = document.components?.schemas?.OwnerBusinessStatus?.example as Record<
      string,
      unknown
    >;
    expect(example).toMatchObject(ownerBusinessStatusSchema.parse(example));
  });

  it('OwnerBusiness example passes business-status summary and list schemas', () => {
    const example = document.components?.schemas?.OwnerBusiness?.example as Record<string, unknown>;
    expect(example).toMatchObject(businessStatusOwnerSummarySchema.parse(example));

    const listExample = {
      data: [example],
      page: 1,
      limit: 20,
      total: 1,
    };
    expect(listExample).toMatchObject(businessStatusOwnerListResponseSchema.parse(listExample));
  });

  it('AdminBusinessItem example passes admin-moderation schemas', () => {
    const example = document.components?.schemas?.AdminBusinessItem?.example as Record<
      string,
      unknown
    >;
    expect(example).toMatchObject(adminBusinessItemSchema.parse(example));
    expect({ data: [example] }).toMatchObject(
      adminBusinessListResponseSchema.parse({ data: [example] }),
    );
    expect({ business: example }).toMatchObject(
      adminBusinessActionResponseSchema.parse({ business: example }),
    );
  });
});
