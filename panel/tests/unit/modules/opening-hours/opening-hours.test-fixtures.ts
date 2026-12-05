import {
  weeklyHoursDataSchema,
  type WeeklyHoursData,
  type WeeklyScheduleResponse,
} from '../../../../src/modules/opening-hours/schemas/opening-hours.schema';

export const WEEKLY_SCHEDULE_RESPONSE_FIXTURE: WeeklyScheduleResponse = {
  timezone: 'America/Argentina/Buenos_Aires',
  today: 2,
  days: [
    {
      dayOfWeek: 1,
      shifts: [
        { opensAt: '08:30', closesAt: '13:00' },
        { opensAt: '16:30', closesAt: '21:00' },
      ],
    },
    {
      dayOfWeek: 2,
      shifts: [
        { opensAt: '08:30', closesAt: '13:00' },
        { opensAt: '16:30', closesAt: '21:00' },
      ],
    },
    {
      dayOfWeek: 3,
      shifts: [
        { opensAt: '08:30', closesAt: '13:00' },
        { opensAt: '16:30', closesAt: '21:00' },
      ],
    },
    {
      dayOfWeek: 4,
      shifts: [
        { opensAt: '08:30', closesAt: '13:00' },
        { opensAt: '16:30', closesAt: '21:00' },
      ],
    },
    {
      dayOfWeek: 5,
      shifts: [
        { opensAt: '08:30', closesAt: '13:00' },
        { opensAt: '16:30', closesAt: '21:00' },
      ],
    },
    {
      dayOfWeek: 6,
      shifts: [{ opensAt: '09:00', closesAt: '13:30' }],
    },
    {
      dayOfWeek: 7,
      shifts: [],
    },
  ],
};

export const WEEKLY_HOURS_DATA_FIXTURE: WeeklyHoursData = weeklyHoursDataSchema.parse({
  businessSlug: 'panaderia-la-esquina',
  timezone: WEEKLY_SCHEDULE_RESPONSE_FIXTURE.timezone,
  today: WEEKLY_SCHEDULE_RESPONSE_FIXTURE.today,
  days: WEEKLY_SCHEDULE_RESPONSE_FIXTURE.days,
});

export const OWNER_BUSINESSES_RESPONSE_FIXTURE = {
  data: [
    {
      slug: WEEKLY_HOURS_DATA_FIXTURE.businessSlug,
      name: 'Panadería La Esquina',
      description: 'Pan casero y facturas.',
      category: { slug: 'panaderia', name: 'Panadería' },
      photoUrl: null,
      channels: { whatsapp: null, instagram: null },
      paymentMethods: ['cash'],
      offersDelivery: false,
      isPaused: false,
    },
  ],
  page: 1,
  limit: 20,
  total: 1,
};

export const BUSINESS_DETAIL_RESPONSE_FIXTURE = {
  slug: WEEKLY_HOURS_DATA_FIXTURE.businessSlug,
  name: 'Panadería La Esquina',
  description: 'Pan casero y facturas.',
  category: { slug: 'panaderia', name: 'Panadería' },
  photoUrl: null,
  status: { state: 'open', closesAt: '2026-11-17T16:00:00.000Z', nextOpeningAt: null },
  schedule: WEEKLY_SCHEDULE_RESPONSE_FIXTURE,
  channels: [],
  directionsUrl: null,
  paymentMethods: ['cash'],
  offersDelivery: false,
};
