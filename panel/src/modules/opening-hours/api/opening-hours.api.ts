import { normalizeWeeklyDays } from '../domain/weekly-hours';
import {
  weeklyHoursDataSchema,
  weeklyScheduleSchema,
  type DaySchedule,
  type WeeklyHoursData,
} from '../schemas/opening-hours.schema';
import { WEEKLY_HOURS_FIXTURE } from './opening-hours.fixtures';

export interface OpeningHoursAdapter {
  getWeeklyHours(): Promise<WeeklyHoursData>;
  saveWeeklyHours(days: DaySchedule[]): Promise<WeeklyHoursData>;
}

function cloneWeeklyHoursData(data: WeeklyHoursData): WeeklyHoursData {
  return {
    businessSlug: data.businessSlug,
    today: data.today,
    days: normalizeWeeklyDays(data.days),
  };
}

// Adaptador en memoria para Fase A (D-40). En Fase B se reemplaza por httpOpeningHoursAdapter.
export function createFixtureOpeningHoursAdapter(
  initialData: WeeklyHoursData = WEEKLY_HOURS_FIXTURE,
): OpeningHoursAdapter {
  let state = cloneWeeklyHoursData(weeklyHoursDataSchema.parse(initialData));

  return {
    async getWeeklyHours() {
      return cloneWeeklyHoursData(weeklyHoursDataSchema.parse(state));
    },
    async saveWeeklyHours(days) {
      const parsed = weeklyScheduleSchema.parse({ days });
      state = cloneWeeklyHoursData(
        weeklyHoursDataSchema.parse({
          ...state,
          days: parsed.days,
        }),
      );
      return cloneWeeklyHoursData(state);
    },
  };
}

export const defaultOpeningHoursAdapter: OpeningHoursAdapter = createFixtureOpeningHoursAdapter();
