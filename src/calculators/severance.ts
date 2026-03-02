import type { SeveranceInput, SeveranceOutput, SeveranceTimelineItem } from "../types";
import { DAYS_PER_MONTH, SEVERANCE_DAYS } from "../data/severance-kr";

export function calculateSeverance(input: SeveranceInput): SeveranceOutput {
  const { monthlyPay, yearsWorked, monthsWorked } = input;

  const totalDays = Math.round((yearsWorked * 365) + (monthsWorked * DAYS_PER_MONTH));
  const dailyAvgWage = Math.round(monthlyPay / DAYS_PER_MONTH);
  const severancePay = Math.round(dailyAvgWage * SEVERANCE_DAYS * totalDays / 365);

  const monthsEquivalent = monthlyPay > 0
    ? Math.round((severancePay / monthlyPay) * 10) / 10
    : 0;

  const totalYears = yearsWorked + monthsWorked / 12;
  const perYear = totalYears > 0 ? Math.round(severancePay / totalYears) : 0;

  const maxYear = Math.max(yearsWorked, 1);
  const timeline: SeveranceTimelineItem[] = [];
  for (let y = 1; y <= maxYear; y++) {
    const days = y * 365;
    const cumulative = Math.round(dailyAvgWage * SEVERANCE_DAYS * days / 365);
    timeline.push({ year: y, cumulativePay: cumulative });
  }

  if (monthsWorked > 0) {
    timeline.push({ year: totalYears, cumulativePay: severancePay });
  }

  return {
    severancePay,
    dailyAvgWage,
    totalDays,
    monthsEquivalent,
    perYear,
    timeline,
    isUnderOneYear: totalDays < 365,
  };
}
