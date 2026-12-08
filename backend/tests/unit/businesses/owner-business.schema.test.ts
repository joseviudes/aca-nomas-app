import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import {
  createBusinessBodySchema,
  ownerBusinessSchema,
  updateBusinessBodySchema,
} from '../../../src/modules/businesses/schemas/owner-business.schema.js';

const valid = { name: 'Panadería La Espiga', categorySlug: 'panaderia' };

function issuePaths(schema: z.ZodType, body: unknown): string[] {
  const result = schema.safeParse(body);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
}

describe('createBusinessBodySchema', () => {
  it('acepta lo mínimo (nombre y rubro) y completa los valores por defecto', () => {
    expect(createBusinessBodySchema.parse(valid)).toEqual({
      ...valid,
      paymentMethods: [],
      offersDelivery: false,
    });
  });

  describe('nombre (US-15)', () => {
    it('es obligatorio', () => {
      expect(issuePaths(createBusinessBodySchema, { categorySlug: 'panaderia' })).toEqual(['name']);
    });

    it.each(['', '   '])('no puede estar vacío (%o)', (name) => {
      expect(issuePaths(createBusinessBodySchema, { ...valid, name })).toEqual(['name']);
    });

    it('se guarda sin espacios en los bordes', () => {
      expect(createBusinessBodySchema.parse({ ...valid, name: '  Kiosco  ' }).name).toBe('Kiosco');
    });

    it('acepta hasta 100 caracteres y rechaza 101', () => {
      expect(createBusinessBodySchema.safeParse({ ...valid, name: 'a'.repeat(100) }).success).toBe(
        true,
      );
      expect(issuePaths(createBusinessBodySchema, { ...valid, name: 'a'.repeat(101) })).toEqual([
        'name',
      ]);
    });
  });

  it('el rubro es obligatorio y tiene que ser un slug', () => {
    expect(issuePaths(createBusinessBodySchema, { name: 'Kiosco' })).toEqual(['categorySlug']);
    expect(issuePaths(createBusinessBodySchema, { ...valid, categorySlug: 'Pan y Más' })).toEqual([
      'categorySlug',
    ]);
  });

  describe('descripción (US-15)', () => {
    it('acepta hasta 80 caracteres y rechaza 81', () => {
      const ok = createBusinessBodySchema.safeParse({ ...valid, description: 'a'.repeat(80) });
      expect(ok.success).toBe(true);
      expect(
        issuePaths(createBusinessBodySchema, { ...valid, description: 'a'.repeat(81) }),
      ).toEqual(['description']);
    });

    it('cuenta los 80 sin los espacios de los bordes', () => {
      const body = { ...valid, description: `  ${'a'.repeat(80)}  ` };
      expect(createBusinessBodySchema.safeParse(body).success).toBe(true);
    });

    it.each(['', '   ', null])('%o se guarda como null', (description) => {
      expect(createBusinessBodySchema.parse({ ...valid, description }).description).toBeNull();
    });
  });

  describe('WhatsApp (US-16)', () => {
    const parse = (value: string) =>
      createBusinessBodySchema.safeParse({
        ...valid,
        channels: { whatsapp: { value, isPublic: true } },
      });

    it('acepta el formato internacional', () => {
      const result = parse('+5493794123456');
      expect(result.success && result.data.channels?.whatsapp?.value).toBe('+5493794123456');
    });

    it('limpia espacios, guiones y paréntesis', () => {
      const result = parse(' +54 9 (379) 412-3456 ');
      expect(result.success && result.data.channels?.whatsapp?.value).toBe('+5493794123456');
    });

    it.each(['3794123456', '+0123456789', '+54379', '+549379412345678901', '+54abc4123456', ''])(
      'rechaza %o',
      (value) => {
        expect(parse(value).success).toBe(false);
      },
    );
  });

  describe('Instagram (US-16)', () => {
    const parse = (value: string) =>
      createBusinessBodySchema.safeParse({
        ...valid,
        channels: { instagram: { value, isPublic: false } },
      });

    it('acepta un usuario', () => {
      const result = parse('la_espiga.ok');
      expect(result.success && result.data.channels?.instagram?.value).toBe('la_espiga.ok');
    });

    it('saca la @ del principio', () => {
      const result = parse('@laespiga');
      expect(result.success && result.data.channels?.instagram?.value).toBe('laespiga');
    });

    it.each(['', '@', 'la espiga', 'la-espiga', 'a'.repeat(31), '@@laespiga', 'espiga@'])(
      'rechaza %o',
      (value) => {
        expect(parse(value).success).toBe(false);
      },
    );
  });

  describe('interruptor de visibilidad (RN-06)', () => {
    it('es obligatorio en cada canal que se manda', () => {
      const body = { ...valid, channels: { whatsapp: { value: '+5493794123456' } } };
      expect(issuePaths(createBusinessBodySchema, body)).toEqual(['channels.whatsapp.isPublic']);
    });

    it('conserva el valor, también cuando es false', () => {
      const result = createBusinessBodySchema.parse({
        ...valid,
        channels: { instagram: { value: 'laespiga', isPublic: false } },
      });
      expect(result.channels?.instagram).toEqual({ value: 'laespiga', isPublic: false });
    });
  });

  describe('medios de pago y entregas (US-17)', () => {
    it('acepta los medios de pago del contrato y si hace entregas', () => {
      const body = {
        ...valid,
        paymentMethods: ['cash', 'transfer', 'card', 'mercado_pago'],
        offersDelivery: true,
      };
      expect(createBusinessBodySchema.parse(body)).toMatchObject(body);
    });

    it('rechaza un medio de pago que no existe', () => {
      expect(
        issuePaths(createBusinessBodySchema, { ...valid, paymentMethods: ['bitcoin'] }),
      ).toEqual(['paymentMethods.0']);
    });

    it('rechaza un medio de pago repetido', () => {
      const body = { ...valid, paymentMethods: ['cash', 'cash'] };
      expect(issuePaths(createBusinessBodySchema, body)).toEqual(['paymentMethods']);
    });

    it('offersDelivery tiene que ser un booleano', () => {
      expect(issuePaths(createBusinessBodySchema, { ...valid, offersDelivery: 'si' })).toEqual([
        'offersDelivery',
      ]);
    });
  });

  it('ignora lo que no es parte del contrato, como el slug (RN-05)', () => {
    const result = createBusinessBodySchema.parse({ ...valid, slug: 'otro', ownerId: 'x' });
    expect(result).not.toHaveProperty('slug');
    expect(result).not.toHaveProperty('ownerId');
  });
});

describe('updateBusinessBodySchema', () => {
  it('acepta un solo dato', () => {
    expect(updateBusinessBodySchema.parse({ offersDelivery: true })).toEqual({
      offersDelivery: true,
    });
  });

  it('no completa valores por defecto: lo que no se manda no se toca', () => {
    expect(updateBusinessBodySchema.parse({ name: 'Nuevo nombre' })).toEqual({
      name: 'Nuevo nombre',
    });
  });

  it.each([{}, { slug: 'otro' }, { channels: undefined }])(
    'rechaza un cuerpo sin ningún dato para editar (%o)',
    (body) => {
      expect(updateBusinessBodySchema.safeParse(body).success).toBe(false);
    },
  );

  it('con null borra un canal y con la clave ausente lo deja como está', () => {
    const result = updateBusinessBodySchema.parse({ channels: { whatsapp: null } });
    expect(result.channels).toEqual({ whatsapp: null });
    expect(result.channels).not.toHaveProperty('instagram');
  });

  it('valida los canales igual que al crear', () => {
    const body = { channels: { whatsapp: { value: '3794123456', isPublic: true } } };
    expect(updateBusinessBodySchema.safeParse(body).success).toBe(false);
  });

  it('con description en null o vacía borra la descripción', () => {
    expect(updateBusinessBodySchema.parse({ description: null }).description).toBeNull();
    expect(updateBusinessBodySchema.parse({ description: ' ' }).description).toBeNull();
  });

  it('una lista de medios de pago vacía es válida: reemplaza la anterior', () => {
    expect(updateBusinessBodySchema.parse({ paymentMethods: [] })).toEqual({ paymentMethods: [] });
  });
});

describe('updateBusinessBodySchema: ubicación (US-18)', () => {
  it('acepta lat y lng juntas', () => {
    expect(updateBusinessBodySchema.parse({ lat: -28.7506, lng: -58.6537 })).toEqual({
      lat: -28.7506,
      lng: -58.6537,
    });
  });

  it('cuenta como un dato para editar: no hace falta mandar nada más', () => {
    expect(updateBusinessBodySchema.safeParse({ lat: 0, lng: 0 }).success).toBe(true);
  });

  it.each([
    [-90, -180],
    [90, 180],
    [0, 0],
  ])('acepta los bordes y el punto cero (%s, %s)', (lat, lng) => {
    expect(updateBusinessBodySchema.safeParse({ lat, lng }).success).toBe(true);
  });

  it.each([
    [{ lat: 90.0001, lng: 0 }, ['lat']],
    [{ lat: -91, lng: 0 }, ['lat']],
    [{ lat: 0, lng: 180.0001 }, ['lng']],
    [{ lat: 0, lng: -181 }, ['lng']],
    [{ lat: 100, lng: 200 }, ['lat', 'lng']],
  ])('rechaza %o fuera de rango y marca %o', (body, paths) => {
    expect(issuePaths(updateBusinessBodySchema, body)).toEqual(paths);
  });

  it.each([
    [{ lat: '-28.75', lng: '-58.65' }, ['lat', 'lng']],
    [{ lat: true, lng: false }, ['lat', 'lng']],
    [{ lat: Number.NaN, lng: 0 }, ['lat']],
  ])('no convierte ni acepta lo que no es un número (%o)', (body, paths) => {
    expect(issuePaths(updateBusinessBodySchema, body)).toEqual(paths);
  });

  it.each([
    [{ lat: -28.75 }, 'lng'],
    [{ lng: -58.65 }, 'lat'],
    [{ name: 'Nuevo', lat: -28.75 }, 'lng'],
  ])('rechaza %o: van juntas y falta %s', (body, path) => {
    expect(issuePaths(updateBusinessBodySchema, body)).toEqual([path]);
  });

  it('con las dos en null borra la ubicación', () => {
    expect(updateBusinessBodySchema.parse({ lat: null, lng: null })).toEqual({
      lat: null,
      lng: null,
    });
  });

  it.each([
    [{ lat: null, lng: -58.65 }, 'lat'],
    [{ lat: -28.75, lng: null }, 'lng'],
    [{ lat: null }, 'lng'],
  ])('rechaza %o: o las dos con valor o las dos en null', (body, path) => {
    expect(issuePaths(updateBusinessBodySchema, body)).toEqual([path]);
  });

  it('sin las claves no toca la ubicación', () => {
    const body = updateBusinessBodySchema.parse({ name: 'Nuevo' });
    expect(body).not.toHaveProperty('lat');
    expect(body).not.toHaveProperty('lng');
  });
});

describe('createBusinessBodySchema: ubicación', () => {
  it('accepts optional lat and lng when provided together', () => {
    expect(
      createBusinessBodySchema.parse({ ...valid, lat: -28.7506, lng: -58.6537 }),
    ).toMatchObject({
      lat: -28.7506,
      lng: -58.6537,
    });
  });

  it('accepts both coordinates as null or omitted', () => {
    expect(createBusinessBodySchema.parse({ ...valid, lat: null, lng: null })).toMatchObject({
      lat: null,
      lng: null,
    });
    const withoutCoords = createBusinessBodySchema.parse(valid);
    expect(withoutCoords.lat).toBeUndefined();
    expect(withoutCoords.lng).toBeUndefined();
  });

  it.each([
    [{ ...valid, lat: -28.75 }, ['lng']],
    [{ ...valid, lng: -58.65 }, ['lat']],
    [{ ...valid, lat: null, lng: -58.65 }, ['lat']],
    [{ ...valid, lat: -28.75, lng: null }, ['lng']],
    [{ ...valid, lat: 91, lng: 0 }, ['lat']],
    [{ ...valid, lat: 0, lng: -181 }, ['lng']],
  ])('rejects invalid coordinate pairs %o on create', (body, paths) => {
    expect(issuePaths(createBusinessBodySchema, body)).toEqual(paths);
  });
});

describe('ownerBusinessSchema', () => {
  it('el ejemplo del contrato cumple el esquema', () => {
    const example = ownerBusinessSchema.meta()?.example;
    expect(ownerBusinessSchema.safeParse(example).success).toBe(true);
  });
});
