// ─── Rate types ────────────────────────────────────────────────────────────────

export interface Rate {
  bank: string;
  color: string;
  term: string;
  type: string;
  rate: number;
  apr: number;
  best: boolean;
}

export type RateCategory = 'purchase' | 'refinance' | 'renewal' | 'heloc';

export interface RatesResponse {
  rates: Record<RateCategory, Rate[]>;
  updatedDate: string;
}

// ─── Article types ──────────────────────────────────────────────────────────────

export interface Article {
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  description: string;
}

// ─── Broker types ───────────────────────────────────────────────────────────────

export interface BrokerConfig {
  code: string;
  name: string;
  title: string;
  licenseNumber: string;
  brokerage: string;
  phone: string;
  email: string;
  headshotUrl?: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
}

// ─── Lead / calculation share types ────────────────────────────────────────────

export interface LeadPayload {
  brokerCode?: string;
  clientEmail: string;
  calculatorType: string;
  inputs: Record<string, unknown>;
  results: Record<string, unknown>;
}

// ─── Calculator input/result types ─────────────────────────────────────────────

export interface MortgagePaymentInputs {
  purchasePrice: number;
  downPayment: number;
  rate: number;
  amortization: number;
}

export interface MortgagePaymentResults {
  monthlyPayment: number;
  totalInterest: number;
  totalCost: number;
  principal: number;
}

export interface AffordabilityInputs {
  annualIncome: number;
  monthlyDebts: number;
  downPayment: number;
  rate: number;
  amortization: number;
}

export interface AffordabilityResults {
  maxPurchasePrice: number;
  maxMortgage: number;
  gdsRatio: number;
  tdsRatio: number;
}

export interface CMHCInputs {
  purchasePrice: number;
  downPaymentPercent: number;
}

export interface CMHCResults {
  premiumAmount: number;
  premiumPercent: number;
  totalMortgage: number;
  eligible: boolean;
}

export type Province = 'BC' | 'ON' | 'AB' | 'QC' | 'MB' | 'SK' | 'NS' | 'NB' | 'PE' | 'NL';

export interface LTTInputs {
  province: Province;
  purchasePrice: number;
  firstTimeBuyer: boolean;
  toronto?: boolean;
}

export interface LTTResults {
  provincialTax: number;
  torontoTax: number;
  totalTax: number;
  rebate: number;
  netTax: number;
}

export interface PrepaymentInputs {
  remainingBalance: number;
  currentRate: number;
  remainingTermMonths: number;
  lenderType: 'bank' | 'monoline';
}

export interface PrepaymentResults {
  threeMonthInterest: number;
  irdEstimate: number;
  penaltyApplied: number;
  penaltyType: string;
}

export interface RefinanceBreakEvenInputs {
  currentBalance: number;
  currentRate: number;
  newRate: number;
  penaltyAmount: number;
  legalFees: number;
}

export interface RefinanceBreakEvenResults {
  monthlySavings: number;
  breakEvenMonths: number;
  fiveYearNetSavings: number;
}

// ─── Theme ──────────────────────────────────────────────────────────────────────

export interface Theme {
  primary: string;
  accent: string;
  green: string;
  gold: string;
  bg: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
}
