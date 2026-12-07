import { describe, expect, it } from 'vitest';
import { businessDetailFixture } from '@/modules/businesses/api/businesses.fixtures';
import { businessDetailSchema } from '@/modules/businesses/schemas/business-detail.schema';

// El ejemplo de Swagger (backend/src/modules/businesses/schemas/business.schema.ts).
const swaggerExample = {
  slug: 'panaderia-la-espiga',
  name: 'Panadería La Espiga',
  description: 'Pan casero, facturas y tortas por encargo.',
  category: { slug: 'panaderia', name: 'Panadería' },
  locality: { slug: 'mantilla', name: 'Mantilla', province: 'Corrientes' },
  photoUrl: null,
  status: { state: 'open', closesAt: '2026-11-17T23:00:00.000Z', nextOpeningAt: null },
  schedule: {
    timezone: 'America/Argentina/Buenos_Aires',
    today: 2,
    days: [
      { dayOfWeek: 1, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
      { dayOfWeek: 2, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
      { dayOfWeek: 3, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
      { dayOfWeek: 4, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
      { dayOfWeek: 5, shifts: [{ opensAt: '08:00', closesAt: '20:00' }] },
      { dayOfWeek: 6, shifts: [{ opensAt: '09:00', closesAt: '13:00' }] },
      { dayOfWeek: 7, shifts: [] },
    ],
  },
  channels: [
    {
      type: 'whatsapp',
      value: '+5493794123456',
      url: 'https://wa.me/5493794123456?text=Hola%2C%20vi%20tu%20negocio%20en%20Ac%C3%A1N%C3%B3mas%20y%20quiero%20hacerte%20una%20consulta.',
    },
    {
      type: 'instagram',
      value: 'laespiga.ctes',
      url: 'https://www.instagram.com/laespiga.ctes',
    },
  ],
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=-28.7506,-58.6537',
  paymentMethods: ['cash', 'transfer'],
  offersDelivery: true,
  ratingAverage: null,
  ratingCount: 0,
};

function withSchedule(schedule: Partial<typeof swaggerExample.schedule>) {
  return { ...swaggerExample, schedule: { ...swaggerExample.schedule, ...schedule } };
}

function withMondayShift(shift: { opensAt: string; closesAt: string }) {
  const [, ...rest] = swaggerExample.schedule.days;
  return withSchedule({ days: [{ dayOfWeek: 1, shifts: [shift] }, ...rest] });
}

describe('businessDetailSchema', () => {
  it('accepts the Swagger example', () => {
    expect(businessDetailSchema.parse(swaggerExample)).toEqual(swaggerExample);
  });

  it.each(['kiosco-el-recreo', 'peluqueria-tijeras', 'verduleria-campo-fresco'])(
    'accepts the %s fixture',
    (slug) => {
      expect(businessDetailSchema.safeParse(businessDetailFixture(slug)).success).toBe(true);
    },
  );

  it('accepts a business without description', () => {
    expect(businessDetailSchema.safeParse({ ...swaggerExample, description: null }).success).toBe(
      true,
    );
  });

  it('accepts a business without channels, directionsUrl, paymentMethods, or delivery', () => {
    const minimal = {
      ...swaggerExample,
      channels: [],
      directionsUrl: null,
      paymentMethods: [],
      offersDelivery: false,
    };
    expect(businessDetailSchema.parse(minimal)).toEqual(minimal);
  });

  it('accepts a photo URL', () => {
    const withPhoto = { ...swaggerExample, photoUrl: 'https://example.com/foto.jpg' };
    expect(businessDetailSchema.safeParse(withPhoto).success).toBe(true);
  });

  it('accepts a shift that crosses midnight', () => {
    const overnight = withMondayShift({ opensAt: '19:00', closesAt: '01:00' });
    expect(businessDetailSchema.safeParse(overnight).success).toBe(true);
  });

  it('rejects a description longer than 80 characters', () => {
    const tooLong = { ...swaggerExample, description: 'a'.repeat(81) };
    expect(businessDetailSchema.safeParse(tooLong).success).toBe(false);
  });

  it('rejects a photoUrl that is not a URL', () => {
    expect(businessDetailSchema.safeParse({ ...swaggerExample, photoUrl: 'foto' }).success).toBe(
      false,
    );
  });

  it('rejects a directionsUrl that is not a URL', () => {
    expect(
      businessDetailSchema.safeParse({ ...swaggerExample, directionsUrl: 'not-a-url' }).success,
    ).toBe(false);
  });

  it('rejects an unknown channel type or invalid channel URL', () => {
    expect(
      businessDetailSchema.safeParse({
        ...swaggerExample,
        channels: [{ type: 'telegram', value: 'local', url: 'https://t.me/local' }],
      }).success,
    ).toBe(false);

    expect(
      businessDetailSchema.safeParse({
        ...swaggerExample,
        channels: [{ type: 'whatsapp', value: '+5493794123456', url: 'not-a-url' }],
      }).success,
    ).toBe(false);
  });

  it('rejects an unknown payment method', () => {
    expect(
      businessDetailSchema.safeParse({ ...swaggerExample, paymentMethods: ['crypto'] }).success,
    ).toBe(false);
  });

  it.each([
    'slug',
    'name',
    'category',
    'status',
    'schedule',
    'channels',
    'directionsUrl',
    'paymentMethods',
    'offersDelivery',
  ])('rejects a response without %s', (field) => {
    const incomplete = Object.fromEntries(
      Object.entries(swaggerExample).filter(([key]) => key !== field),
    );
    expect(businessDetailSchema.safeParse(incomplete).success).toBe(false);
  });

  it('rejects an unknown state', () => {
    const unknown = { ...swaggerExample, status: { ...swaggerExample.status, state: 'busy' } };
    expect(businessDetailSchema.safeParse(unknown).success).toBe(false);
  });

  it('rejects a week of 6 days', () => {
    const sixDays = withSchedule({ days: swaggerExample.schedule.days.slice(0, 6) });
    expect(businessDetailSchema.safeParse(sixDays).success).toBe(false);
  });

  it.each(['24:00', '8:00', '08:60'])('rejects the hour %s', (hour) => {
    const invalid = withMondayShift({ opensAt: hour, closesAt: '20:00' });
    expect(businessDetailSchema.safeParse(invalid).success).toBe(false);
  });

  it.each([0, 8])('rejects today = %i', (today) => {
    expect(businessDetailSchema.safeParse(withSchedule({ today })).success).toBe(false);
  });

  // Cambios aditivos del backend no rompen la ficha antes de que la web los consuma (D-60).
  it('drops unknown fields without failing', () => {
    const withExtra = { ...swaggerExample, futureField: 'ignored' };
    expect(businessDetailSchema.parse(withExtra)).toEqual(swaggerExample);
  });
});
