import {
  MortgagePaymentInputs,
  MortgagePaymentResults,
  AffordabilityInputs,
  AffordabilityResults,
  CMHCInputs,
  CMHCResults,
  LTTInputs,
  LTTResults,
  Province,
  PrepaymentInputs,
  PrepaymentResults,
  RefinanceBreakEvenInputs,
  RefinanceBreakEvenResults,
} from '../types';

// ─── Mortgage Payment ───────────────────────────────────────────────────────────

export function calcMortgagePayment(inputs: MortgagePaymentInputs): MortgagePaymentResults {
  const { purchasePrice, downPayment, rate, amortization } = inputs;
  const principal = Math.max(purchasePrice - downPayment, 0);
  if (principal === 0 || rate === 0) {
    const monthly = amortization > 0 ? principal / (amortization * 12) : 0;
    return { monthlyPayment: monthly, totalInterest: 0, totalCost: principal, principal };
  }
  const r = rate / 1200; // monthly rate
  const n = amortization * 12;
  const monthly = principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalCost = monthly * n;
  const totalInterest = totalCost - principal;
  return { monthlyPayment: monthly, totalInterest, totalCost, principal };
}

// ─── Affordability ──────────────────────────────────────────────────────────────

export function calcAffordability(inputs: AffordabilityInputs): AffordabilityResults {
  const { annualIncome, monthlyDebts, downPayment, rate, amortization } = inputs;
  const monthlyIncome = annualIncome / 12;
  const r = rate / 1200;
  const n = amortization * 12;
  const factor = r > 0 ? (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : 1 / n;

  // Max mortgage from GDS: (monthlyIncome * 0.39 - property_tax_est) / factor
  // Approximate monthly property tax at 0.1% of purchase per year / 12
  // We iterate: assume no property tax first, then refine once
  // GDS: (mortgage_payment + property_tax) / gross_income <= 0.39
  // TDS: (mortgage_payment + property_tax + other_debts) / gross_income <= 0.44

  // Max payment allowed by GDS (ignore property tax for simplification — standard approach)
  const maxPaymentGDS = monthlyIncome * 0.39;
  const maxPaymentTDS = monthlyIncome * 0.44 - monthlyDebts;
  const maxPayment = Math.min(maxPaymentGDS, maxPaymentTDS);

  const maxMortgage = maxPayment / factor;
  const maxPurchasePrice = maxMortgage + downPayment;

  const actualPayment = maxMortgage * factor;
  const gdsRatio = (actualPayment / monthlyIncome) * 100;
  const tdsRatio = ((actualPayment + monthlyDebts) / monthlyIncome) * 100;

  return {
    maxPurchasePrice: Math.max(maxPurchasePrice, 0),
    maxMortgage: Math.max(maxMortgage, 0),
    gdsRatio: Math.min(gdsRatio, 99.9),
    tdsRatio: Math.min(tdsRatio, 99.9),
  };
}

// ─── CMHC Premium ──────────────────────────────────────────────────────────────

export function calcCMHC(inputs: CMHCInputs): CMHCResults {
  const { purchasePrice, downPaymentPercent } = inputs;
  if (downPaymentPercent < 5) {
    return { premiumAmount: 0, premiumPercent: 0, totalMortgage: purchasePrice * (1 - downPaymentPercent / 100), eligible: false };
  }
  if (downPaymentPercent >= 20) {
    const baseMortgage = purchasePrice * (1 - downPaymentPercent / 100);
    return { premiumAmount: 0, premiumPercent: 0, totalMortgage: baseMortgage, eligible: false };
  }
  let rate = 0;
  if (downPaymentPercent >= 15) rate = 0.028;
  else if (downPaymentPercent >= 10) rate = 0.031;
  else rate = 0.040;

  const baseMortgage = purchasePrice * (1 - downPaymentPercent / 100);
  const premiumAmount = baseMortgage * rate;
  return {
    premiumAmount,
    premiumPercent: rate * 100,
    totalMortgage: baseMortgage + premiumAmount,
    eligible: true,
  };
}

// ─── Land Transfer Tax ──────────────────────────────────────────────────────────

interface Bracket {
  upTo: number;   // upper bound of bracket (Infinity for top)
  rate: number;   // marginal rate for this bracket
}

function applyBrackets(price: number, brackets: Bracket[]): number {
  let tax = 0;
  let prev = 0;
  for (const b of brackets) {
    const top = Math.min(price, b.upTo);
    if (top <= prev) break;
    tax += (top - prev) * b.rate;
    prev = b.upTo;
    if (price <= b.upTo) break;
  }
  return tax;
}

const LTT_BRACKETS: Record<Province, Bracket[]> = {
  BC: [
    { upTo: 200000, rate: 0.01 },
    { upTo: 2000000, rate: 0.02 },
    { upTo: 3000000, rate: 0.03 },
    { upTo: Infinity, rate: 0.05 },
  ],
  ON: [
    { upTo: 55000, rate: 0.005 },
    { upTo: 250000, rate: 0.01 },
    { upTo: 400000, rate: 0.015 },
    { upTo: 2000000, rate: 0.02 },
    { upTo: Infinity, rate: 0.025 },
  ],
  QC: [
    { upTo: 51700, rate: 0.005 },
    { upTo: 258600, rate: 0.01 },
    { upTo: 517100, rate: 0.015 },
    { upTo: 1034200, rate: 0.02 },
    { upTo: Infinity, rate: 0.025 },
  ],
  MB: [
    { upTo: 30000, rate: 0 },
    { upTo: 90000, rate: 0.005 },
    { upTo: 150000, rate: 0.01 },
    { upTo: 200000, rate: 0.015 },
    { upTo: Infinity, rate: 0.02 },
  ],
  NS: [
    { upTo: Infinity, rate: 0.015 },
  ],
  NB: [
    { upTo: Infinity, rate: 0.01 },
  ],
  PE: [
    { upTo: 30000, rate: 0 },
    { upTo: Infinity, rate: 0.01 },
  ],
  NL: [
    { upTo: Infinity, rate: 0.01 },
  ],
  SK: [
    { upTo: Infinity, rate: 0 }, // No provincial LTT in SK
  ],
  AB: [
    { upTo: Infinity, rate: 0 }, // No provincial LTT in AB (land title transfer fee is flat/small)
  ],
};

// Toronto municipal LTT brackets (mirrors Ontario)
const TORONTO_BRACKETS: Bracket[] = [
  { upTo: 55000, rate: 0.005 },
  { upTo: 250000, rate: 0.01 },
  { upTo: 400000, rate: 0.015 },
  { upTo: 2000000, rate: 0.02 },
  { upTo: Infinity, rate: 0.025 },
];

// First-time buyer rebate caps
const FTB_REBATE: Partial<Record<Province, number>> = {
  ON: 4000,
  BC: 8000,
  PE: 2000,
};

export function calcLTT(inputs: LTTInputs): LTTResults {
  const { province, purchasePrice, firstTimeBuyer, toronto } = inputs;
  const brackets = LTT_BRACKETS[province] ?? [{ upTo: Infinity, rate: 0 }];
  const provincialTax = applyBrackets(purchasePrice, brackets);
  const torontoTax = province === 'ON' && toronto ? applyBrackets(purchasePrice, TORONTO_BRACKETS) : 0;
  const totalTax = provincialTax + torontoTax;

  let rebate = 0;
  if (firstTimeBuyer) {
    const maxRebate = FTB_REBATE[province] ?? 0;
    rebate = Math.min(provincialTax, maxRebate);
    // Toronto also has its own FTB rebate up to $4,475
    if (province === 'ON' && toronto) {
      rebate += Math.min(torontoTax, 4475);
    }
  }

  return {
    provincialTax,
    torontoTax,
    totalTax,
    rebate,
    netTax: Math.max(totalTax - rebate, 0),
  };
}

// ─── Prepayment Penalty ─────────────────────────────────────────────────────────

export function calcPrepaymentPenalty(inputs: PrepaymentInputs): PrepaymentResults {
  const { remainingBalance, currentRate, remainingTermMonths, lenderType } = inputs;
  const monthlyRate = currentRate / 1200;
  const threeMonthInterest = remainingBalance * monthlyRate * 3;

  // IRD: difference between current rate and posted rate for remaining term
  // Approximate posted rate as current rate + 1.5% (bank discount assumption)
  const postedRate = currentRate + 1.5;
  const comparisonRate = postedRate - currentRate; // the spread
  const irdMonthly = remainingBalance * (comparisonRate / 1200);
  const irdEstimate = irdMonthly * remainingTermMonths;

  let penaltyApplied: number;
  let penaltyType: string;

  if (lenderType === 'bank') {
    // Banks: higher of 3-month interest or IRD
    if (irdEstimate > threeMonthInterest) {
      penaltyApplied = irdEstimate;
      penaltyType = 'IRD (Interest Rate Differential)';
    } else {
      penaltyApplied = threeMonthInterest;
      penaltyType = '3-Month Interest';
    }
  } else {
    // Monolines: 3-month interest only
    penaltyApplied = threeMonthInterest;
    penaltyType = '3-Month Interest';
  }

  return { threeMonthInterest, irdEstimate, penaltyApplied, penaltyType };
}

// ─── Refinance Break-Even ───────────────────────────────────────────────────────

export function calcRefinanceBreakEven(inputs: RefinanceBreakEvenInputs): RefinanceBreakEvenResults {
  const { currentBalance, currentRate, newRate, penaltyAmount, legalFees } = inputs;
  const currentMonthlyInterest = currentBalance * (currentRate / 1200);
  const newMonthlyInterest = currentBalance * (newRate / 1200);
  const monthlySavings = currentMonthlyInterest - newMonthlyInterest;

  if (monthlySavings <= 0) {
    return { monthlySavings: 0, breakEvenMonths: Infinity, fiveYearNetSavings: -(penaltyAmount + legalFees) };
  }

  const totalCost = penaltyAmount + legalFees;
  const breakEvenMonths = Math.ceil(totalCost / monthlySavings);
  const fiveYearNetSavings = monthlySavings * 60 - totalCost;

  return { monthlySavings, breakEvenMonths, fiveYearNetSavings };
}
