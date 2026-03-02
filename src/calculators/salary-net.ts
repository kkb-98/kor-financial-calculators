import type { SalaryNetInput, SalaryNetOutput, InsuranceBreakdown, TaxBreakdown } from "../types";
import {
  INSURANCE_RATES,
  INCOME_TAX_BRACKETS,
  EARNED_INCOME_DEDUCTION_BRACKETS,
  EARNED_INCOME_DEDUCTION_CAP,
  TAX_CREDIT,
  calcTaxCreditLimit,
  BASIC_DEDUCTION_PER_DEPENDENT,
} from "../data/salary-net-kr";

function floor(n: number): number {
  return Math.floor(n);
}

function floor10(n: number): number {
  return Math.floor(n / 10) * 10;
}

function calcInsurance(monthlyTaxable: number): InsuranceBreakdown {
  const nps = floor(Math.min(monthlyTaxable, INSURANCE_RATES.npsCap) * INSURANCE_RATES.nps);
  const nhi = floor10(monthlyTaxable * INSURANCE_RATES.nhi);
  const ltc = floor10(nhi * INSURANCE_RATES.ltcRate);
  const ei = floor(monthlyTaxable * INSURANCE_RATES.ei);
  return {
    nps,
    nhi,
    ltc,
    ei,
    totalInsurance: nps + nhi + ltc + ei,
  };
}

function calcEarnedIncomeDeduction(grossAnnualTaxable: number): number {
  let result: number;
  for (let i = 0; i < EARNED_INCOME_DEDUCTION_BRACKETS.length; i++) {
    const bracket = EARNED_INCOME_DEDUCTION_BRACKETS[i];
    if (grossAnnualTaxable <= bracket.limit) {
      const prevLimit = i === 0 ? 0 : EARNED_INCOME_DEDUCTION_BRACKETS[i - 1].limit;
      result = bracket.base + (grossAnnualTaxable - prevLimit) * bracket.rate;
      return Math.min(result, EARNED_INCOME_DEDUCTION_CAP);
    }
  }
  const last = EARNED_INCOME_DEDUCTION_BRACKETS[EARNED_INCOME_DEDUCTION_BRACKETS.length - 1];
  const prevLimit = EARNED_INCOME_DEDUCTION_BRACKETS[EARNED_INCOME_DEDUCTION_BRACKETS.length - 2]?.limit ?? 0;
  result = last.base + (grossAnnualTaxable - prevLimit) * last.rate;
  return Math.min(result, EARNED_INCOME_DEDUCTION_CAP);
}

function calcIncomeTaxAmount(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;
  for (const bracket of INCOME_TAX_BRACKETS) {
    if (taxableIncome <= bracket.limit) {
      return taxableIncome * bracket.rate - bracket.deduction;
    }
  }
  const last = INCOME_TAX_BRACKETS[INCOME_TAX_BRACKETS.length - 1];
  return taxableIncome * last.rate - last.deduction;
}

function calcTaxCredit(calculatedTax: number, grossAnnualTaxable: number): number {
  if (calculatedTax <= 0) return 0;

  let credit: number;
  if (calculatedTax <= TAX_CREDIT.threshold) {
    credit = calculatedTax * TAX_CREDIT.belowRate;
  } else {
    credit = TAX_CREDIT.aboveBase + (calculatedTax - TAX_CREDIT.threshold) * TAX_CREDIT.aboveRate;
  }

  const limit = calcTaxCreditLimit(grossAnnualTaxable);

  return Math.min(credit, limit);
}

function calcTax(grossAnnualTaxable: number, dependents: number): TaxBreakdown {
  const earnedIncomeDeduction = floor(calcEarnedIncomeDeduction(grossAnnualTaxable));
  const basicDeduction = dependents * BASIC_DEDUCTION_PER_DEPENDENT;
  const taxableIncome = Math.max(0, grossAnnualTaxable - earnedIncomeDeduction - basicDeduction);
  const calculatedTax = Math.max(0, floor(calcIncomeTaxAmount(taxableIncome)));
  const taxCredit = floor(calcTaxCredit(calculatedTax, grossAnnualTaxable));
  const annualIncomeTax = Math.max(0, calculatedTax - taxCredit);
  const incomeTax = floor(annualIncomeTax / 12);
  const localTax = floor(incomeTax * 0.10);

  return {
    earnedIncomeDeduction,
    basicDeduction,
    taxableIncome,
    calculatedTax,
    taxCredit,
    incomeTax,
    localTax,
    totalTax: incomeTax + localTax,
  };
}

export function calculateNetSalaryKR(input: SalaryNetInput): SalaryNetOutput {
  const { grossAnnual, nonTaxableMonthly, dependents } = input;

  if (grossAnnual <= 0) {
    const emptyInsurance: InsuranceBreakdown = { nps: 0, nhi: 0, ltc: 0, ei: 0, totalInsurance: 0 };
    const emptyTax: TaxBreakdown = {
      earnedIncomeDeduction: 0, basicDeduction: 0, taxableIncome: 0,
      calculatedTax: 0, taxCredit: 0, incomeTax: 0, localTax: 0, totalTax: 0,
    };
    return {
      grossMonthly: 0,
      insurance: emptyInsurance,
      tax: emptyTax,
      totalDeductions: 0,
      netMonthly: 0,
      netAnnual: 0,
      effectiveRate: 0,
      monthlyBreakdown: [],
    };
  }

  const grossMonthly = floor(grossAnnual / 12);
  const nonTaxableAnnual = nonTaxableMonthly * 12;
  const grossAnnualTaxable = Math.max(0, grossAnnual - nonTaxableAnnual);
  const monthlyTaxable = floor(grossAnnualTaxable / 12);

  const insurance = calcInsurance(monthlyTaxable);
  const tax = calcTax(grossAnnualTaxable, dependents);

  const totalDeductions = insurance.totalInsurance + tax.totalTax;
  const netMonthly = grossMonthly - totalDeductions;
  const netAnnual = netMonthly * 12;
  const effectiveRate = grossAnnual > 0
    ? (totalDeductions * 12) / grossAnnual * 100
    : 0;

  const monthlyBreakdown = [
    { key: "gross",     amount: grossMonthly,              percentage: 100,                                       color: "positive" },
    { key: "nps",       amount: -insurance.nps,            percentage: INSURANCE_RATES.nps * 100,                                         color: "negative" },
    { key: "nhi",       amount: -insurance.nhi,            percentage: INSURANCE_RATES.nhi * 100,                                         color: "negative" },
    { key: "ltc",       amount: -insurance.ltc,            percentage: INSURANCE_RATES.nhi * INSURANCE_RATES.ltcRate * 100,                color: "negative" },
    { key: "ei",        amount: -insurance.ei,             percentage: INSURANCE_RATES.ei * 100,                                          color: "negative" },
    { key: "incomeTax", amount: -tax.incomeTax,            percentage: grossMonthly > 0 ? (tax.incomeTax / grossMonthly) * 100 : 0,       color: "negative" },
    { key: "localTax",  amount: -tax.localTax,             percentage: grossMonthly > 0 ? (tax.localTax / grossMonthly) * 100 : 0,        color: "negative" },
    { key: "net",       amount: netMonthly,                percentage: grossMonthly > 0 ? (netMonthly / grossMonthly) * 100 : 0,          color: "positive" },
  ];

  return {
    grossMonthly,
    insurance,
    tax,
    totalDeductions,
    netMonthly,
    netAnnual,
    effectiveRate,
    monthlyBreakdown,
  };
}
