export interface SalaryNetInput {
  grossAnnual: number;
  nonTaxableMonthly: number;
  dependents: number;
}

export interface InsuranceBreakdown {
  nps: number;
  nhi: number;
  ltc: number;
  ei: number;
  totalInsurance: number;
}

export interface TaxBreakdown {
  earnedIncomeDeduction: number;
  basicDeduction: number;
  taxableIncome: number;
  calculatedTax: number;
  taxCredit: number;
  incomeTax: number;
  localTax: number;
  totalTax: number;
}

export interface DeductionItem {
  key: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface SalaryNetOutput {
  grossMonthly: number;
  insurance: InsuranceBreakdown;
  tax: TaxBreakdown;
  totalDeductions: number;
  netMonthly: number;
  netAnnual: number;
  effectiveRate: number;
  monthlyBreakdown: DeductionItem[];
}

export type HourlyWageInputMode = "hourly" | "monthly" | "annual";

export interface HourlyWageKRInput {
  mode: HourlyWageInputMode;
  amount: number;
  overtimeHours: number;
}

export interface HourlyWageKROutput {
  hourlyWage: number;
  dailyWage: number;
  monthlyWage: number;
  annualWage: number;
  overtimePay: number;
  totalMonthly: number;
  isAboveMinimum: boolean;
  minimumWageDiff: number;
}

export interface SeveranceInput {
  monthlyPay: number;
  yearsWorked: number;
  monthsWorked: number;
}

export interface SeveranceTimelineItem {
  year: number;
  cumulativePay: number;
}

export interface SeveranceOutput {
  severancePay: number;
  dailyAvgWage: number;
  totalDays: number;
  monthsEquivalent: number;
  perYear: number;
  timeline: SeveranceTimelineItem[];
  isUnderOneYear: boolean;
}

export type RepaymentType = "equal" | "principal" | "maturity";

export interface LoanInput {
  loanAmount: number;
  annualRate: number;
  loanMonths: number;
  repaymentType: RepaymentType;
}

export interface MonthlySchedule {
  month: number;
  principal: number;
  interest: number;
  payment: number;
  balance: number;
}

export interface YearlyLoanData {
  year: number;
  principalSum: number;
  interestSum: number;
  endBalance: number;
}

export interface LoanResult {
  monthlyPayment: number;
  lastMonthPayment: number;
  totalInterest: number;
  totalRepayment: number;
  schedule: MonthlySchedule[];
  yearlyBreakdown: YearlyLoanData[];
}

export interface EarlyPayoffResult {
  originalMonths: number;
  reducedMonths: number;
  savedInterest: number;
  originalTotalInterest: number;
}

export interface WeeklyHolidayPayInput {
  hourlyWage: number;
  weeklyHours: number;
}

export interface WeeklyHolidayPayOutput {
  isEligible: boolean;
  weeklyHolidayHours: number;
  weeklyHolidayPay: number;
  monthlyHolidayPay: number;
  effectiveHourlyWage: number;
  dailyWage: number;
  weeklyTotal: number;
  monthlyTotal: number;
  isAboveMinimum: boolean;
  minimumWageDiff: number;
  employerMonthlyCost: number;
}
