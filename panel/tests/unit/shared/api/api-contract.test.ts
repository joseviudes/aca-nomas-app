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
  categoryListResponseSchema,
  categorySchema,
  type Category,
  type CategoryListResponse,
} from '../../../../src/modules/businesses/schemas/business-profile.schema';
import {
  MAX_PASSWORD_LENGTH,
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

  it('covers business Category and CategoryListResponse schemas from the contract', () => {
    expectTypeOf<ApiSchemas['Category']>().toExtend<Category>();
    expectTypeOf<ApiSchemas['CategoryListResponse']>().toExtend<CategoryListResponse>();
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
});

interface OpenApiProperty {
  example?: unknown;
  minLength?: number;
  maxLength?: number;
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

    expect(parsed.data.length).toBeGreaterThan(0);
    for (const item of parsed.data) {
      expect(categorySchema.parse(item)).toEqual(item);
    }
  });
});
