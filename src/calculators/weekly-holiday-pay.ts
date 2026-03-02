import type {
  WeeklyHolidayPayInput,
  WeeklyHolidayPayOutput,
} from "../types";
import {
  MINIMUM_WAGE,
  WEEKS_PER_MONTH,
  WEEKLY_HOURS_THRESHOLD,
  MAX_WEEKLY_HOLIDAY_HOURS,
} from "../data/weekly-holiday-pay-kr";

function floor(n: number): number {
  return Math.floor(n);
}

export function calculateWeeklyHolidayPay(
  input: WeeklyHolidayPayInput
): WeeklyHolidayPayOutput {
  const { hourlyWage, weeklyHours } = input;

  if (hourlyWage <= 0) {
    return {
      isEligible: false,
      weeklyHolidayHours: 0,
      weeklyHolidayPay: 0,
      monthlyHolidayPay: 0,
      effectiveHourlyWage: 0,
      dailyWage: 0,
      weeklyTotal: 0,
      monthlyTotal: 0,
      isAboveMinimum: false,
      minimumWageDiff: -MINIMUM_WAGE,
      employerMonthlyCost: 0,
    };
  }

  const isEligible = weeklyHours >= WEEKLY_HOURS_THRESHOLD;

  const weeklyHolidayHours = isEligible
    ? Math.min(weeklyHours / 5, MAX_WEEKLY_HOLIDAY_HOURS)
    : 0;

  const weeklyHolidayPay = floor(weeklyHolidayHours * hourlyWage);
  const monthlyHolidayPay = floor(weeklyHolidayPay * WEEKS_PER_MONTH);

  const effectiveHourlyWage =
    weeklyHours > 0 && isEligible
      ? floor(hourlyWage * (1 + weeklyHolidayHours / weeklyHours))
      : hourlyWage;

  const dailyWage =
    weeklyHours > 0 ? floor(hourlyWage * (weeklyHours / 5)) : 0;

  const weeklyTotal = floor(hourlyWage * (weeklyHours + weeklyHolidayHours));
  const monthlyTotal = floor(weeklyTotal * WEEKS_PER_MONTH);

  const isAboveMinimum = hourlyWage >= MINIMUM_WAGE;
  const minimumWageDiff = hourlyWage - MINIMUM_WAGE;

  const employerMonthlyCost = monthlyTotal;

  return {
    isEligible,
    weeklyHolidayHours,
    weeklyHolidayPay,
    monthlyHolidayPay,
    effectiveHourlyWage,
    dailyWage,
    weeklyTotal,
    monthlyTotal,
    isAboveMinimum,
    minimumWageDiff,
    employerMonthlyCost,
  };
}
