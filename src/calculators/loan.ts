import type {
  LoanInput,
  LoanResult,
  MonthlySchedule,
  YearlyLoanData,
  EarlyPayoffResult,
} from "../types";

export function calculateLoan(input: LoanInput): LoanResult {
  const { loanAmount, annualRate, loanMonths, repaymentType } = input;
  const r = annualRate / 100 / 12;

  const schedule: MonthlySchedule[] = [];

  if (annualRate === 0) {
    const monthlyPrincipalExact = loanAmount / loanMonths;
    let balanceFloat = loanAmount;
    let cumulativePrincipal = 0;

    for (let k = 1; k <= loanMonths; k++) {
      const isLast = k === loanMonths;
      const principal = isLast
        ? loanAmount - cumulativePrincipal
        : Math.round(monthlyPrincipalExact);

      if (!isLast) cumulativePrincipal += principal;
      balanceFloat = isLast ? 0 : balanceFloat - principal;

      schedule.push({
        month: k,
        principal,
        interest: 0,
        payment: principal,
        balance: Math.round(balanceFloat),
      });
    }

    return {
      monthlyPayment: schedule[0].payment,
      lastMonthPayment: schedule[loanMonths - 1].payment,
      totalInterest: 0,
      totalRepayment: loanAmount,
      schedule,
      yearlyBreakdown: buildYearlyBreakdown(schedule),
    };
  }

  if (repaymentType === "equal") {
    const compoundFactor = Math.pow(1 + r, loanMonths);
    const monthlyPaymentExact =
      loanAmount * (r * compoundFactor) / (compoundFactor - 1);
    const monthlyPayment = Math.round(monthlyPaymentExact);

    let balanceFloat = loanAmount;
    let cumulativePrincipal = 0;

    for (let k = 1; k <= loanMonths; k++) {
      const interestExact = balanceFloat * r;
      const isLast = k === loanMonths;

      let interest: number;
      let principal: number;
      let payment: number;

      if (isLast) {
        principal = loanAmount - cumulativePrincipal;
        interest = Math.round(interestExact);
        payment = principal + interest;
        balanceFloat = 0;
      } else {
        payment = monthlyPayment;
        interest = Math.round(interestExact);
        principal = payment - interest;
        cumulativePrincipal += principal;
        balanceFloat = balanceFloat - (payment - interestExact);
      }

      schedule.push({
        month: k,
        principal,
        interest,
        payment,
        balance: Math.round(balanceFloat),
      });
    }

    const totalInterest = schedule.reduce((sum, s) => sum + s.interest, 0);

    return {
      monthlyPayment: schedule[0].payment,
      lastMonthPayment: schedule[loanMonths - 1].payment,
      totalInterest,
      totalRepayment: loanAmount + totalInterest,
      schedule,
      yearlyBreakdown: buildYearlyBreakdown(schedule),
    };
  }

  if (repaymentType === "principal") {
    const monthlyPrincipalExact = loanAmount / loanMonths;
    let balanceFloat = loanAmount;
    let cumulativePrincipal = 0;

    for (let k = 1; k <= loanMonths; k++) {
      const interestExact = balanceFloat * r;
      const isLast = k === loanMonths;

      const interest = Math.round(interestExact);
      const principal = isLast
        ? loanAmount - cumulativePrincipal
        : Math.round(monthlyPrincipalExact);
      const payment = principal + interest;

      if (!isLast) cumulativePrincipal += principal;

      balanceFloat = isLast ? 0 : balanceFloat - monthlyPrincipalExact;

      schedule.push({
        month: k,
        principal,
        interest,
        payment,
        balance: Math.round(balanceFloat),
      });
    }

    const totalInterest = schedule.reduce((sum, s) => sum + s.interest, 0);

    return {
      monthlyPayment: schedule[0].payment,
      lastMonthPayment: schedule[loanMonths - 1].payment,
      totalInterest,
      totalRepayment: loanAmount + totalInterest,
      schedule,
      yearlyBreakdown: buildYearlyBreakdown(schedule),
    };
  }

  {
    const monthlyInterest = Math.round(loanAmount * r);

    for (let k = 1; k <= loanMonths; k++) {
      const isLast = k === loanMonths;
      const interest = monthlyInterest;
      const principal = isLast ? loanAmount : 0;
      const payment = interest + principal;
      const balance = isLast ? 0 : loanAmount;

      schedule.push({ month: k, principal, interest, payment, balance });
    }

    const totalInterest = monthlyInterest * loanMonths;

    return {
      monthlyPayment: schedule[0].payment,
      lastMonthPayment: schedule[loanMonths - 1].payment,
      totalInterest,
      totalRepayment: loanAmount + totalInterest,
      schedule,
      yearlyBreakdown: buildYearlyBreakdown(schedule),
    };
  }
}

function buildYearlyBreakdown(schedule: MonthlySchedule[]): YearlyLoanData[] {
  const yearMap = new Map<number, YearlyLoanData>();

  for (const s of schedule) {
    const year = Math.ceil(s.month / 12);

    if (!yearMap.has(year)) {
      yearMap.set(year, {
        year,
        principalSum: 0,
        interestSum: 0,
        endBalance: 0,
      });
    }

    const entry = yearMap.get(year)!;
    entry.principalSum += s.principal;
    entry.interestSum += s.interest;
    entry.endBalance = s.balance;
  }

  return Array.from(yearMap.values());
}

export function calculateLoanScenarios(
  base: LoanInput,
  rates: number[],
): LoanResult[] {
  return rates.map((rate) => calculateLoan({ ...base, annualRate: rate }));
}

export function calculateEarlyPayoff(
  base: LoanInput,
  extraMonthly: number,
): EarlyPayoffResult {
  const { loanAmount, annualRate, loanMonths, repaymentType } = base;
  const r = annualRate / 100 / 12;

  const original = calculateLoan(base);
  const originalTotalInterest = original.totalInterest;

  const isPrincipal = repaymentType === "principal";
  const fixedPrincipal = isPrincipal ? Math.round(loanAmount / loanMonths) : 0;

  let basePayment: number;
  if (repaymentType === "maturity") {
    const compoundFactor = Math.pow(1 + r, loanMonths);
    basePayment = Math.round(loanAmount * (r * compoundFactor) / (compoundFactor - 1));
  } else if (!isPrincipal) {
    basePayment = original.monthlyPayment;
  } else {
    basePayment = 0;
  }

  let balance = loanAmount;
  let totalInterest = 0;
  let months = 0;

  const maxMonths = loanMonths * 2;

  while (balance > 0 && months < maxMonths) {
    months++;
    const interest = Math.round(balance * r);
    totalInterest += interest;

    const monthBase = isPrincipal ? fixedPrincipal + interest : basePayment;
    const totalPayment = monthBase + extraMonthly;
    const principalPayment = Math.max(0, totalPayment - interest);

    if (principalPayment >= balance) {
      balance = 0;
    } else {
      balance -= principalPayment;
    }
  }

  return {
    originalMonths: loanMonths,
    reducedMonths: months,
    savedInterest: originalTotalInterest - totalInterest,
    originalTotalInterest,
  };
}

export function formatKRW(v: number): string {
  return v.toLocaleString("ko-KR");
}

export function formatKRWCompact(v: number): string {
  if (v >= 100_000_000) return `${(v / 100_000_000).toFixed(1)}억`;
  if (v >= 10_000) return `${Math.round(v / 10_000).toLocaleString()}만`;
  return v.toLocaleString("ko-KR");
}
