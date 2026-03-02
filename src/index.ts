export { calculateNetSalaryKR } from "./calculators/salary-net";
export { calculateHourlyWageKR } from "./calculators/hourly-wage";
export { calculateSeverance } from "./calculators/severance";
export { calculateLoan, calculateEarlyPayoff, calculateLoanScenarios, formatKRW, formatKRWCompact } from "./calculators/loan";
export { calculateWeeklyHolidayPay } from "./calculators/weekly-holiday-pay";

export {
  INSURANCE_RATES,
  INCOME_TAX_BRACKETS,
  EARNED_INCOME_DEDUCTION_BRACKETS,
  EARNED_INCOME_DEDUCTION_CAP,
  TAX_CREDIT,
  calcTaxCreditLimit,
  BASIC_DEDUCTION_PER_DEPENDENT,
  DEFAULT_NON_TAXABLE,
  DEFAULT_GROSS_ANNUAL,
  DEFAULT_DEPENDENTS,
} from "./data/salary-net-kr";

export {
  MINIMUM_WAGE,
  LEGAL_MONTHLY_HOURS,
  DAILY_HOURS,
  WEEKLY_HOURS,
  OVERTIME_MULTIPLIER,
  HOLIDAY_MULTIPLIER,
  WEEKS_PER_MONTH,
} from "./data/hourly-wage-kr";

export {
  DEFAULT_MONTHLY_PAY,
  DEFAULT_YEARS,
  DEFAULT_MONTHS,
  DAYS_PER_MONTH,
  SEVERANCE_DAYS,
} from "./data/severance-kr";

export { DEFAULT_LOAN_KR } from "./data/loan-kr";

export {
  WEEKLY_HOURS_THRESHOLD,
  MAX_WEEKLY_HOLIDAY_HOURS,
  STANDARD_WEEKLY_HOURS,
} from "./data/weekly-holiday-pay-kr";

export type {
  SalaryNetInput,
  SalaryNetOutput,
  InsuranceBreakdown,
  TaxBreakdown,
  DeductionItem,
  HourlyWageInputMode,
  HourlyWageKRInput,
  HourlyWageKROutput,
  SeveranceInput,
  SeveranceOutput,
  SeveranceTimelineItem,
  RepaymentType,
  LoanInput,
  LoanResult,
  MonthlySchedule,
  YearlyLoanData,
  EarlyPayoffResult,
  WeeklyHolidayPayInput,
  WeeklyHolidayPayOutput,
} from "./types";

export type { TaxBracket, DeductionBracket } from "./data/salary-net-kr";
