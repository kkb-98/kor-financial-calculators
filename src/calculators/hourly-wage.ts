import type { HourlyWageKRInput, HourlyWageKROutput } from "../types";
import {
  MINIMUM_WAGE,
  LEGAL_MONTHLY_HOURS,
  DAILY_HOURS,
  OVERTIME_MULTIPLIER,
  WEEKS_PER_MONTH,
} from "../data/hourly-wage-kr";

function floor(n: number): number {
  return Math.floor(n);
}

export function calculateHourlyWageKR(input: HourlyWageKRInput): HourlyWageKROutput {
  const { mode, amount, overtimeHours } = input;

  if (amount <= 0) {
    return {
      hourlyWage: 0,
      dailyWage: 0,
      monthlyWage: 0,
      annualWage: 0,
      overtimePay: 0,
      totalMonthly: 0,
      isAboveMinimum: false,
      minimumWageDiff: -MINIMUM_WAGE,
    };
  }

  let hourlyWage: number;
  switch (mode) {
    case "hourly":
      hourlyWage = floor(amount);
      break;
    case "monthly":
      hourlyWage = floor(amount / LEGAL_MONTHLY_HOURS);
      break;
    case "annual":
      hourlyWage = floor(amount / 12 / LEGAL_MONTHLY_HOURS);
      break;
    default:
      hourlyWage = floor(amount);
  }

  const dailyWage = floor(hourlyWage * DAILY_HOURS);
  const monthlyWage = floor(hourlyWage * LEGAL_MONTHLY_HOURS);
  const annualWage = monthlyWage * 12;

  const overtimePay = overtimeHours > 0
    ? floor(hourlyWage * OVERTIME_MULTIPLIER * overtimeHours * WEEKS_PER_MONTH)
    : 0;
  const totalMonthly = monthlyWage + overtimePay;

  const isAboveMinimum = hourlyWage >= MINIMUM_WAGE;
  const minimumWageDiff = hourlyWage - MINIMUM_WAGE;

  return {
    hourlyWage,
    dailyWage,
    monthlyWage,
    annualWage,
    overtimePay,
    totalMonthly,
    isAboveMinimum,
    minimumWageDiff,
  };
}
