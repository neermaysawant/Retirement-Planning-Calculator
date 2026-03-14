/**
 * Retirement Planning Calculator — Core Financial Logic
 * FinCal Innovation Hackathon | HDFC Mutual Fund
 * Authors: Neermay Sawant & Shrushti Nipane
 *
 * Step 1 – Inflate Annual Expenses:
 *   Retirement Expense = Current Expense × (1 + Inflation)^(Years to Retirement)
 *
 * Step 2 – Calculate Retirement Corpus (Present Value of Annuity):
 *   Corpus = Annual Expense × [(1 − (1 + r)^−t) ÷ r]
 *   where r = post-retirement annual return, t = retirement duration in years
 *
 * Step 3 – Required SIP Until Retirement (standard SIP formula):
 *   Monthly rate: rm = pre-retirement annual return ÷ 12
 *   Total months: n = years to retirement × 12
 *   SIP = Corpus × rm ÷ [((1 + rm)^n − 1) × (1 + rm)]
 *
 * All values are ILLUSTRATIVE ONLY. Not a performance guarantee.
 */

export interface RetirementInputs {
  currentAge: number;
  retirementAge: number;
  lifeExpectancy: number;
  currentAnnualExpense: number;
  inflationRate: number;
  preRetirementReturn: number;
  postRetirementReturn: number;
}

export interface RetirementResult {
  yearsToRetirement: number;
  retirementDuration: number;
  inflatedAnnualExpense: number;
  inflatedMonthlyExpense: number;
  retirementCorpus: number;
  requiredMonthlySIP: number;
  totalInvestedViaSIP: number;
  wealthCreated: number;
  corpusCoverageYears: number;
}

export interface YearlyAccumulation {
  year: number;
  age: number;
  corpusBuilt: number;
  targetCorpus: number;
}

export interface WithdrawalPhase {
  year: number;
  age: number;
  corpusBalance: number;
}

/**
 * Step 1: Inflate current annual expenses to retirement value.
 */
export function inflateExpense(
  currentExpense: number,
  inflationRate: number,
  years: number
): number {
  return currentExpense * Math.pow(1 + inflationRate / 100, years);
}

/**
 * Step 2: Calculate corpus using Present Value of Annuity formula.
 * Uses annual post-retirement return directly (not monthly) as per spec.
 */
export function calcRetirementCorpus(
  annualExpense: number,
  postReturnPct: number,
  durationYears: number
): number {
  const r = postReturnPct / 100;
  if (r === 0) return annualExpense * durationYears;
  return annualExpense * ((1 - Math.pow(1 + r, -durationYears)) / r);
}

/**
 * Step 3: Required monthly SIP to accumulate target corpus.
 */
export function calcRequiredSIP(
  targetCorpus: number,
  preReturnPct: number,
  yearsToRetirement: number
): number {
  const rm = preReturnPct / 100 / 12;
  const n = yearsToRetirement * 12;
  if (rm === 0) return targetCorpus / n;
  return targetCorpus * rm / ((Math.pow(1 + rm, n) - 1) * (1 + rm));
}

/**
 * Full retirement calculation — all 3 steps combined.
 */
export function calculateRetirement(inputs: RetirementInputs): RetirementResult {
  const {
    currentAge,
    retirementAge,
    lifeExpectancy,
    currentAnnualExpense,
    inflationRate,
    preRetirementReturn,
    postRetirementReturn,
  } = inputs;

  const yearsToRetirement = Math.max(retirementAge - currentAge, 1);
  const retirementDuration = Math.max(lifeExpectancy - retirementAge, 1);

  // Step 1
  const inflatedAnnualExpense = inflateExpense(currentAnnualExpense, inflationRate, yearsToRetirement);

  // Step 2
  const retirementCorpus = calcRetirementCorpus(inflatedAnnualExpense, postRetirementReturn, retirementDuration);

  // Step 3
  const requiredMonthlySIP = calcRequiredSIP(retirementCorpus, preRetirementReturn, yearsToRetirement);

  const totalInvestedViaSIP = requiredMonthlySIP * yearsToRetirement * 12;
  const wealthCreated = retirementCorpus - totalInvestedViaSIP;

  // How many years corpus actually lasts (verify against stated duration)
  const r = postRetirementReturn / 100;
  let bal = retirementCorpus;
  let corpusCoverageYears = 0;
  for (let y = 0; y < 100; y++) {
    bal = bal * (1 + r) - inflatedAnnualExpense;
    if (bal > 0) corpusCoverageYears++;
    else break;
  }

  return {
    yearsToRetirement,
    retirementDuration,
    inflatedAnnualExpense: Math.round(inflatedAnnualExpense),
    inflatedMonthlyExpense: Math.round(inflatedAnnualExpense / 12),
    retirementCorpus: Math.round(retirementCorpus),
    requiredMonthlySIP: Math.round(requiredMonthlySIP),
    totalInvestedViaSIP: Math.round(totalInvestedViaSIP),
    wealthCreated: Math.round(wealthCreated),
    corpusCoverageYears,
  };
}

/**
 * Year-wise corpus accumulation during working years (for chart).
 */
export function getAccumulationPhase(
  inputs: RetirementInputs,
  targetCorpus: number,
  monthlySIP: number
): YearlyAccumulation[] {
  const { currentAge, retirementAge, preRetirementReturn } = inputs;
  const yearsToRetirement = Math.max(retirementAge - currentAge, 1);
  const rm = preRetirementReturn / 100 / 12;

  return Array.from({ length: yearsToRetirement }, (_, i) => {
    const year = i + 1;
    const n = year * 12;
    const built = rm === 0
      ? monthlySIP * n
      : monthlySIP * (((Math.pow(1 + rm, n) - 1) / rm) * (1 + rm));
    return {
      year,
      age: currentAge + year,
      corpusBuilt: Math.round(built),
      targetCorpus: Math.round(targetCorpus),
    };
  });
}

/**
 * Year-wise corpus withdrawal during retirement (for chart).
 */
export function getWithdrawalPhase(
  retirementCorpus: number,
  inflatedAnnualExpense: number,
  postReturnPct: number,
  retirementAge: number,
  durationYears: number
): WithdrawalPhase[] {
  const r = postReturnPct / 100;
  let bal = retirementCorpus;
  const result: WithdrawalPhase[] = [];

  for (let y = 1; y <= durationYears; y++) {
    bal = r === 0 ? bal - inflatedAnnualExpense : bal * (1 + r) - inflatedAnnualExpense;
    result.push({
      year: y,
      age: retirementAge + y,
      corpusBalance: Math.max(0, Math.round(bal)),
    });
    if (bal <= 0) break;
  }

  return result;
}

/**
 * INR formatter with lakh/crore shorthand.
 */
export function formatINR(value: number, compact = false): string {
  const v = Math.round(value);
  if (compact) {
    if (v >= 1_00_00_000) return `₹${(v / 1_00_00_000).toFixed(2)} Cr`;
    if (v >= 1_00_000)    return `₹${(v / 1_00_000).toFixed(2)} L`;
    if (v >= 1_000)       return `₹${(v / 1_000).toFixed(1)} K`;
    return `₹${v}`;
  }
  return '₹' + v.toLocaleString('en-IN');
}

/**
 * Validate all retirement inputs.
 */
export interface ValidationErrors {
  currentAge?: string;
  retirementAge?: string;
  lifeExpectancy?: string;
  currentAnnualExpense?: string;
  inflationRate?: string;
  preRetirementReturn?: string;
  postRetirementReturn?: string;
}

export function validateRetirementInputs(inputs: RetirementInputs): ValidationErrors {
  const e: ValidationErrors = {};
  const { currentAge, retirementAge, lifeExpectancy } = inputs;

  if (currentAge < 18 || currentAge > 65)
    e.currentAge = 'Current age must be between 18 and 65.';
  if (retirementAge <= currentAge || retirementAge > 75)
    e.retirementAge = 'Retirement age must be greater than current age and at most 75.';
  if (lifeExpectancy <= retirementAge || lifeExpectancy > 100)
    e.lifeExpectancy = 'Life expectancy must be greater than retirement age and at most 100.';
  if (inputs.currentAnnualExpense < 60000 || inputs.currentAnnualExpense > 10_00_00_000)
    e.currentAnnualExpense = 'Annual expense must be between ₹60,000 and ₹10 Cr.';
  if (inputs.inflationRate < 1 || inputs.inflationRate > 15)
    e.inflationRate = 'Inflation rate must be between 1% and 15%.';
  if (inputs.preRetirementReturn < 1 || inputs.preRetirementReturn > 25)
    e.preRetirementReturn = 'Pre-retirement return must be between 1% and 25%.';
  if (inputs.postRetirementReturn < 1 || inputs.postRetirementReturn > 15)
    e.postRetirementReturn = 'Post-retirement return must be between 1% and 15%.';

  return e;
}
