import { weeklyHoursDataSchema, type WeeklyHoursData } from '../schemas/opening-hours.schema';

// Datos de ejemplo para Fase A hasta que el backend publique el contrato oficial (D-40).
export const WEEKLY_HOURS_FIXTURE: WeeklyHoursData = weeklyHoursDataSchema.parse({
  businessSlug: 'panaderia-la-esquina',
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
});
