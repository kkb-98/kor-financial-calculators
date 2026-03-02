export const INSURANCE_RATES = {
  nps: 0.0475,
  npsCap: 6_370_000,
  nhi: 0.03595,
  ltcRate: 0.1314,
  ei: 0.009,
};

export interface TaxBracket {
  limit: number;
  rate: number;
  deduction: number;
}

export const INCOME_TAX_BRACKETS: TaxBracket[] = [
  { limit: 14_000_000,       rate: 0.06, deduction: 0 },
  { limit: 50_000_000,       rate: 0.15, deduction: 1_260_000 },
  { limit: 88_000_000,       rate: 0.24, deduction: 5_760_000 },
  { limit: 150_000_000,      rate: 0.35, deduction: 15_440_000 },
  { limit: 300_000_000,      rate: 0.38, deduction: 19_940_000 },
  { limit: 500_000_000,      rate: 0.40, deduction: 25_940_000 },
  { limit: 1_000_000_000,    rate: 0.42, deduction: 35_940_000 },
  { limit: Infinity,         rate: 0.45, deduction: 65_940_000 },
];

export interface DeductionBracket {
  limit: number;
  rate: number;
  base: number;
}

export const EARNED_INCOME_DEDUCTION_BRACKETS: DeductionBracket[] = [
  { limit: 5_000_000,        rate: 0.70, base: 0 },
  { limit: 15_000_000,       rate: 0.40, base: 3_500_000 },
  { limit: 45_000_000,       rate: 0.15, base: 7_500_000 },
  { limit: 100_000_000,      rate: 0.05, base: 12_000_000 },
  { limit: Infinity,         rate: 0.02, base: 14_750_000 },
];

export const TAX_CREDIT = {
  threshold: 1_300_000,
  belowRate: 0.55,
  aboveBase: 715_000,
  aboveRate: 0.30,
};

export function calcTaxCreditLimit(grossAnnual: number): number {
  if (grossAnnual <= 33_000_000) return 740_000;
  if (grossAnnual <= 70_000_000) {
    return Math.max(660_000, 740_000 - (grossAnnual - 33_000_000) * 0.008);
  }
  if (grossAnnual <= 120_000_000) {
    return Math.max(500_000, 660_000 - (grossAnnual - 70_000_000) * 0.5);
  }
  return Math.max(200_000, 500_000 - (grossAnnual - 120_000_000) * 0.5);
}

export const EARNED_INCOME_DEDUCTION_CAP = 20_000_000;

export const BASIC_DEDUCTION_PER_DEPENDENT = 1_500_000;
export const DEFAULT_NON_TAXABLE = 200_000;
export const DEFAULT_GROSS_ANNUAL = 50_000_000;
export const DEFAULT_DEPENDENTS = 1;
