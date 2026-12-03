import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, expectTypeOf, it } from 'vitest';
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
  businessDetailScheduleSchema,
  dayScheduleSchema,
  ownerBusinessListResponseSchema,
  ownerBusinessSummarySchema,
  updateOpeningHoursBodySchema,
  weeklyScheduleResponseSchema,
  type BusinessDetailSchedule,
  type OwnerBusinessListResponse,
  type OwnerBusinessSummary,
  type UpdateOpeningHoursBody,
  type WeeklyScheduleResponse,
} from '../../../../src/modules/opening-hours/schemas/opening-hours.schema';
import {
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

  it('respeta los límites MIN_PASSWORD_LENGTH y MAX_PASSWORD_LENGTH del contrato', () => {
    const email = 'duena@ejemplo.com';

    expect(
      registerFormSchema.safeParse({ email, password: 'a'.repeat(MIN_PASSWORD_LENGTH - 1) })
        .success,
    ).toBe(false);
    expect(
      registerFormSchema.safeParse({ email, password: 'a'.repeat(MIN_PASSWORD_LENGTH) }).success,
    ).toBe(true);
    expect(
      registerFormSchema.safeParse({ email, password: 'a'.repeat(MAX_PASSWORD_LENGTH) }).success,
    ).toBe(true);
    expect(
      registerFormSchema.safeParse({ email, password: 'a'.repeat(MAX_PASSWORD_LENGTH + 1) })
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
    expectTypeOf<ApiSchemas['OwnerBusinessListResponse']>().toExtend<OwnerBusinessListResponse>();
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
});

interface OpenApiProperty {
  example?: unknown;
  minLength?: number;
  maxLength?: number;
  maxItems?: number;
  items?: OpenApiSchema;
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

  it('UpdateOpeningHoursBody matches updateOpeningHoursBodySchema limits and example', () => {
    const schema = document.components?.schemas?.UpdateOpeningHoursBody;
    expect(schema?.properties?.days?.items?.properties?.shifts?.maxItems).toBe(MAX_SHIFTS_PER_DAY);

    const example = schema?.example as Record<string, unknown>;
    expect(example).toMatchObject(updateOpeningHoursBodySchema.parse(example));
  });

  it('OwnerBusiness example passes ownerBusinessSummarySchema and ownerBusinessListResponseSchema', () => {
    const example = document.components?.schemas?.OwnerBusiness?.example as Record<string, unknown>;
    expect(example).toMatchObject(ownerBusinessSummarySchema.parse(example));

    const listExample = {
      data: [example],
      page: 1,
      limit: 20,
      total: 1,
    };
    expect(listExample).toMatchObject(ownerBusinessListResponseSchema.parse(listExample));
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
});
