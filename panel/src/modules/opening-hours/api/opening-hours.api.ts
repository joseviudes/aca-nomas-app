import { http } from '../../../shared/api/http-client';
import { normalizeWeeklyDays } from '../domain/weekly-hours';
import {
  businessDetailScheduleSchema,
  ownerBusinessListResponseSchema,
  updateOpeningHoursBodySchema,
  weeklyScheduleResponseSchema,
  type DaySchedule,
  type WeeklyHoursData,
} from '../schemas/opening-hours.schema';

export interface OpeningHoursAdapter {
  getWeeklyHours(): Promise<WeeklyHoursData | null>;
  saveWeeklyHours(businessSlug: string, days: DaySchedule[]): Promise<WeeklyHoursData>;
}

export async function getOwnerBusinessSlug(): Promise<string | null> {
  const response = await http.get('/me/businesses', {
    schema: ownerBusinessListResponseSchema,
  });
  return response.data[0]?.slug ?? null;
}

export async function getBusinessWeeklyHours(businessSlug: string): Promise<WeeklyHoursData> {
  const detail = await http.get(`/businesses/${encodeURIComponent(businessSlug)}`, {
    schema: businessDetailScheduleSchema,
  });

  return {
    businessSlug: detail.slug,
    timezone: detail.schedule.timezone,
    today: detail.schedule.today,
    days: normalizeWeeklyDays(detail.schedule.days),
  };
}

export async function getWeeklyHours(): Promise<WeeklyHoursData | null> {
  const slug = await getOwnerBusinessSlug();
  if (slug === null) {
    return null;
  }
  return getBusinessWeeklyHours(slug);
}

export async function saveWeeklyHours(
  businessSlug: string,
  days: DaySchedule[],
): Promise<WeeklyHoursData> {
  const payload = updateOpeningHoursBodySchema.parse({
    days: normalizeWeeklyDays(days),
  });

  const schedule = await http.put(
    `/businesses/${encodeURIComponent(businessSlug)}/opening-hours`,
    payload,
    { schema: weeklyScheduleResponseSchema },
  );

  return {
    businessSlug,
    timezone: schedule.timezone,
    today: schedule.today,
    days: normalizeWeeklyDays(schedule.days),
  };
}

export const httpOpeningHoursAdapter: OpeningHoursAdapter = {
  getWeeklyHours,
  saveWeeklyHours,
};

export const defaultOpeningHoursAdapter: OpeningHoursAdapter = httpOpeningHoursAdapter;
