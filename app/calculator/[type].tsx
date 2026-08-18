import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTheme } from '../../lib/theme';
import { useBroker } from '../../hooks/useBroker';
import ShareModal from '../../components/ShareModal';
import {
  calcMortgagePayment,
  calcAffordability,
  calcCMHC,
  calcLTT,
  calcPrepaymentPenalty,
  calcRefinanceBreakEven,
} from '../../lib/calculators';
import { formatCurrency, formatPercent, formatMonths, parseNumeric } from '../../lib/format';
import { Province } from '../../types';

// ─── Generic input/result types ─────────────────────────────────────────────────

type CalcInputs = Record<string, unknown>;
type CalcResults = Record<string, unknown>;

// ─── Reusable field components ──────────────────────────────────────────────────

function FieldLabel({ label, theme }: { label: string; theme: ReturnType<typeof useTheme> }) {
  return <Text style={[fStyles.label, { color: theme.muted }]}>{label}</Text>;
}

function NumericField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  theme,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  prefix?: string;
  suffix?: string;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={fStyles.field}>
      <FieldLabel label={label} theme={theme} />
      <View style={[fStyles.inputRow, { borderColor: theme.border, backgroundColor: theme.surface }]}>
        {prefix && <Text style={[fStyles.affix, { color: theme.muted }]}>{prefix}</Text>}
        <TextInput
          style={[fStyles.input, { color: theme.text }]}
          value={value}
          onChangeText={onChange}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={theme.muted}
          returnKeyType="done"
        />
        {suffix && <Text style={[fStyles.affix, { color: theme.muted }]}>{suffix}</Text>}
      </View>
    </View>
  );
}

function PickerField({
  label,
  options,
  value,
  onChange,
  theme,
}: {
  label: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={fStyles.field}>
      <FieldLabel label={label} theme={theme} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={fStyles.chipRow}>
          {options.map(opt => {
            const active = opt.value === value;
            return (
              <TouchableOpacity
                key={opt.value}
                onPress={() => onChange(opt.value)}
                style={[
                  fStyles.chip,
                  { borderColor: active ? theme.accent : theme.border },
                  active && { backgroundColor: theme.accent },
                ]}
              >
                <Text style={[fStyles.chipText, { color: active ? '#fff' : theme.muted }]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function ToggleField({
  label,
  value,
  onChange,
  theme,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={[fStyles.field, fStyles.toggleRow]}>
      <Text style={[fStyles.label, { color: theme.muted }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: theme.accent, false: theme.border }}
        thumbColor={Platform.OS === 'android' ? (value ? '#fff' : '#fff') : undefined}
      />
    </View>
  );
}

function ResultRow({
  label,
  value,
  highlight,
  theme,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  theme: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={[rStyles.row, highlight && { backgroundColor: theme.green + '18' }]}>
      <Text style={[rStyles.label, { color: theme.muted }]}>{label}</Text>
      <Text style={[rStyles.value, { color: highlight ? theme.green : theme.text }]}>{value}</Text>
    </View>
  );
}

const fStyles = StyleSheet.create({
  field: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 6 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  affix: { fontSize: 15, marginHorizontal: 4 },
  input: { flex: 1, fontSize: 17, paddingVertical: 12 },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: { borderRadius: 8, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 9 },
  chipText: { fontSize: 13, fontWeight: '600' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});

const rStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 8 },
  label: { fontSize: 14 },
  value: { fontSize: 16, fontWeight: '700' },
});

// ─── Individual calculator implementations ──────────────────────────────────────

function MortgagePaymentCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (inputs: CalcInputs, results: CalcResults) => void }) {
  const [price, setPrice] = useState('500000');
  const [down, setDown] = useState('100000');
  const [rate, setRate] = useState('5.49');
  const [amort, setAmort] = useState('25');

  const results = calcMortgagePayment({
    purchasePrice: parseNumeric(price),
    downPayment: parseNumeric(down),
    rate: parseNumeric(rate),
    amortization: parseNumeric(amort),
  });

  const amortOptions = ['5', '10', '15', '20', '25', '30'].map(v => ({ label: `${v}yr`, value: v }));

  return (
    <>
      <NumericField label="Purchase Price" value={price} onChange={setPrice} prefix="$" theme={theme} />
      <NumericField label="Down Payment" value={down} onChange={setDown} prefix="$" theme={theme} />
      <NumericField label="Interest Rate" value={rate} onChange={setRate} suffix="%" theme={theme} />
      <PickerField label="Amortization" options={amortOptions} value={amort} onChange={setAmort} theme={theme} />
      <ResultRow label="Monthly Payment" value={formatCurrency(results.monthlyPayment)} highlight theme={theme} />
      <ResultRow label="Total Interest" value={formatCurrency(results.totalInterest)} theme={theme} />
      <ResultRow label="Total Cost" value={formatCurrency(results.totalCost)} theme={theme} />
      <ResultRow label="Principal" value={formatCurrency(results.principal)} theme={theme} />
      <TouchableOpacity
        onPress={() => onShare({ price, down, rate, amort }, { ...results })}
        style={[shareBtn.btn, { backgroundColor: theme.accent }]}
      >
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

function AffordabilityCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (inputs: CalcInputs, results: CalcResults) => void }) {
  const [income, setIncome] = useState('120000');
  const [debts, setDebts] = useState('500');
  const [down, setDown] = useState('80000');
  const [rate, setRate] = useState('5.49');
  const [amort, setAmort] = useState('25');

  const results = calcAffordability({
    annualIncome: parseNumeric(income),
    monthlyDebts: parseNumeric(debts),
    downPayment: parseNumeric(down),
    rate: parseNumeric(rate),
    amortization: parseNumeric(amort),
  });

  const amortOptions = ['5', '10', '15', '20', '25', '30'].map(v => ({ label: `${v}yr`, value: v }));
  const gdsOk = results.gdsRatio <= 39;
  const tdsOk = results.tdsRatio <= 44;

  return (
    <>
      <NumericField label="Annual Income" value={income} onChange={setIncome} prefix="$" theme={theme} />
      <NumericField label="Monthly Debts" value={debts} onChange={setDebts} prefix="$" theme={theme} />
      <NumericField label="Down Payment" value={down} onChange={setDown} prefix="$" theme={theme} />
      <NumericField label="Interest Rate" value={rate} onChange={setRate} suffix="%" theme={theme} />
      <PickerField label="Amortization" options={amortOptions} value={amort} onChange={setAmort} theme={theme} />
      <ResultRow label="Max Purchase Price" value={formatCurrency(results.maxPurchasePrice)} highlight theme={theme} />
      <ResultRow label="Max Mortgage" value={formatCurrency(results.maxMortgage)} theme={theme} />
      <View style={[rStyles.row, { backgroundColor: (gdsOk ? theme.green : '#EF4444') + '18' }]}>
        <Text style={[rStyles.label, { color: theme.muted }]}>GDS Ratio</Text>
        <Text style={[rStyles.value, { color: gdsOk ? theme.green : '#EF4444' }]}>
          {formatPercent(results.gdsRatio)} {gdsOk ? '✓' : '✗ >39%'}
        </Text>
      </View>
      <View style={[rStyles.row, { backgroundColor: (tdsOk ? theme.green : '#EF4444') + '18' }]}>
        <Text style={[rStyles.label, { color: theme.muted }]}>TDS Ratio</Text>
        <Text style={[rStyles.value, { color: tdsOk ? theme.green : '#EF4444' }]}>
          {formatPercent(results.tdsRatio)} {tdsOk ? '✓' : '✗ >44%'}
        </Text>
      </View>
      <TouchableOpacity
        onPress={() => onShare({ income, debts, down, rate, amort }, { ...results })}
        style={[shareBtn.btn, { backgroundColor: theme.accent }]}
      >
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

function CMHCCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (inputs: CalcInputs, results: CalcResults) => void }) {
  const [price, setPrice] = useState('500000');
  const [dpPct, setDpPct] = useState('10');

  const results = calcCMHC({
    purchasePrice: parseNumeric(price),
    downPaymentPercent: parseNumeric(dpPct),
  });

  return (
    <>
      <NumericField label="Purchase Price" value={price} onChange={setPrice} prefix="$" theme={theme} />
      <NumericField label="Down Payment %" value={dpPct} onChange={setDpPct} suffix="%" theme={theme} />
      {!results.eligible && parseNumeric(dpPct) >= 20 && (
        <View style={[noteStyle.box, { backgroundColor: theme.green + '15', borderColor: theme.green }]}>
          <Text style={[noteStyle.text, { color: theme.green }]}>No CMHC premium — down payment is 20% or more.</Text>
        </View>
      )}
      {!results.eligible && parseNumeric(dpPct) < 5 && (
        <View style={[noteStyle.box, { backgroundColor: '#EF444415', borderColor: '#EF4444' }]}>
          <Text style={[noteStyle.text, { color: '#EF4444' }]}>Minimum 5% down payment required for CMHC insurance.</Text>
        </View>
      )}
      <ResultRow label="Premium %" value={formatPercent(results.premiumPercent)} theme={theme} />
      <ResultRow label="Premium Amount" value={formatCurrency(results.premiumAmount)} highlight theme={theme} />
      <ResultRow label="Total Mortgage" value={formatCurrency(results.totalMortgage)} theme={theme} />
      <TouchableOpacity
        onPress={() => onShare({ price, dpPct }, { ...results })}
        style={[shareBtn.btn, { backgroundColor: theme.accent }]}
      >
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

const PROVINCES: { label: string; value: Province }[] = [
  { label: 'BC', value: 'BC' }, { label: 'ON', value: 'ON' }, { label: 'AB', value: 'AB' },
  { label: 'QC', value: 'QC' }, { label: 'MB', value: 'MB' }, { label: 'SK', value: 'SK' },
  { label: 'NS', value: 'NS' }, { label: 'NB', value: 'NB' }, { label: 'PE', value: 'PE' },
  { label: 'NL', value: 'NL' },
];

function LTTCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (inputs: CalcInputs, results: CalcResults) => void }) {
  const [province, setProvince] = useState<Province>('ON');
  const [price, setPrice] = useState('700000');
  const [ftb, setFtb] = useState(false);
  const [toronto, setToronto] = useState(false);

  const results = calcLTT({ province, purchasePrice: parseNumeric(price), firstTimeBuyer: ftb, toronto });

  return (
    <>
      <PickerField label="Province" options={PROVINCES} value={province} onChange={v => setProvince(v as Province)} theme={theme} />
      <NumericField label="Purchase Price" value={price} onChange={setPrice} prefix="$" theme={theme} />
      <ToggleField label="First-Time Buyer" value={ftb} onChange={setFtb} theme={theme} />
      {province === 'ON' && (
        <ToggleField label="Toronto (adds municipal LTT)" value={toronto} onChange={setToronto} theme={theme} />
      )}
      <ResultRow label="Provincial Tax" value={formatCurrency(results.provincialTax)} theme={theme} />
      {results.torontoTax > 0 && (
        <ResultRow label="Toronto Tax" value={formatCurrency(results.torontoTax)} theme={theme} />
      )}
      {results.rebate > 0 && (
        <ResultRow label="FTB Rebate" value={`- ${formatCurrency(results.rebate)}`} theme={theme} />
      )}
      <ResultRow label="Net Tax" value={formatCurrency(results.netTax)} highlight theme={theme} />
      <TouchableOpacity
        onPress={() => onShare({ province, price, ftb, toronto }, { ...results })}
        style={[shareBtn.btn, { backgroundColor: theme.accent }]}
      >
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

function PrepaymentCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (inputs: CalcInputs, results: CalcResults) => void }) {
  const [balance, setBalance] = useState('350000');
  const [rate, setRate] = useState('5.49');
  const [termMonths, setTermMonths] = useState('36');
  const [lenderType, setLenderType] = useState<'bank' | 'monoline'>('bank');

  const results = calcPrepaymentPenalty({
    remainingBalance: parseNumeric(balance),
    currentRate: parseNumeric(rate),
    remainingTermMonths: parseNumeric(termMonths),
    lenderType,
  });

  const lenderOpts = [{ label: 'Bank', value: 'bank' }, { label: 'Monoline', value: 'monoline' }];

  return (
    <>
      <NumericField label="Remaining Balance" value={balance} onChange={setBalance} prefix="$" theme={theme} />
      <NumericField label="Current Rate" value={rate} onChange={setRate} suffix="%" theme={theme} />
      <NumericField label="Remaining Term (months)" value={termMonths} onChange={setTermMonths} theme={theme} />
      <PickerField label="Lender Type" options={lenderOpts} value={lenderType} onChange={v => setLenderType(v as 'bank' | 'monoline')} theme={theme} />
      <ResultRow label="3-Month Interest" value={formatCurrency(results.threeMonthInterest)} theme={theme} />
      <ResultRow label="IRD Estimate" value={formatCurrency(results.irdEstimate)} theme={theme} />
      <ResultRow label="Penalty Applied" value={formatCurrency(results.penaltyApplied)} highlight theme={theme} />
      <View style={[noteStyle.box, { backgroundColor: theme.accent + '10', borderColor: theme.border }]}>
        <Text style={[noteStyle.text, { color: theme.muted }]}>Penalty type: {results.penaltyType}</Text>
      </View>
      <TouchableOpacity
        onPress={() => onShare({ balance, rate, termMonths, lenderType }, { ...results })}
        style={[shareBtn.btn, { backgroundColor: theme.accent }]}
      >
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

function RefinanceCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (inputs: CalcInputs, results: CalcResults) => void }) {
  const [balance, setBalance] = useState('400000');
  const [currentRate, setCurrentRate] = useState('6.25');
  const [newRate, setNewRate] = useState('5.49');
  const [penalty, setPenalty] = useState('5000');
  const [legal, setLegal] = useState('1500');

  const results = calcRefinanceBreakEven({
    currentBalance: parseNumeric(balance),
    currentRate: parseNumeric(currentRate),
    newRate: parseNumeric(newRate),
    penaltyAmount: parseNumeric(penalty),
    legalFees: parseNumeric(legal),
  });

  return (
    <>
      <NumericField label="Current Balance" value={balance} onChange={setBalance} prefix="$" theme={theme} />
      <NumericField label="Current Rate" value={currentRate} onChange={setCurrentRate} suffix="%" theme={theme} />
      <NumericField label="New Rate" value={newRate} onChange={setNewRate} suffix="%" theme={theme} />
      <NumericField label="Penalty Amount" value={penalty} onChange={setPenalty} prefix="$" theme={theme} />
      <NumericField label="Legal Fees" value={legal} onChange={setLegal} prefix="$" theme={theme} />
      <ResultRow label="Monthly Savings" value={formatCurrency(results.monthlySavings)} highlight theme={theme} />
      <ResultRow
        label="Break-Even"
        value={results.breakEvenMonths === Infinity ? 'Not beneficial' : formatMonths(results.breakEvenMonths)}
        theme={theme}
      />
      <ResultRow
        label="5-Year Net Savings"
        value={results.fiveYearNetSavings >= 0 ? formatCurrency(results.fiveYearNetSavings) : `- ${formatCurrency(Math.abs(results.fiveYearNetSavings))}`}
        theme={theme}
      />
      <TouchableOpacity
        onPress={() => onShare({ balance, currentRate, newRate, penalty, legal }, { ...results })}
        style={[shareBtn.btn, { backgroundColor: theme.accent }]}
      >
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

// ─── Stress Test ───────────────────────────────────────────────────────────────

function StressTestCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (i: CalcInputs, r: CalcResults) => void }) {
  const [income, setIncome] = useState('120000');
  const [debts, setDebts] = useState('500');
  const [down, setDown] = useState('80000');
  const [rate, setRate] = useState('5.49');
  const [amort, setAmort] = useState('25');

  const contractRate = parseNumeric(rate);
  // OSFI stress test: qualify at higher of (contract rate + 2%) or 5.25%
  const stressRate = Math.max(contractRate + 2, 5.25);

  const atContractRate = calcAffordability({ annualIncome: parseNumeric(income), monthlyDebts: parseNumeric(debts), downPayment: parseNumeric(down), rate: contractRate, amortization: parseNumeric(amort) });
  const atStressRate = calcAffordability({ annualIncome: parseNumeric(income), monthlyDebts: parseNumeric(debts), downPayment: parseNumeric(down), rate: stressRate, amortization: parseNumeric(amort) });

  const amortOptions = ['5','10','15','20','25','30'].map(v => ({ label: `${v}yr`, value: v }));

  return (
    <>
      <NumericField label="Annual Income" value={income} onChange={setIncome} prefix="$" theme={theme} />
      <NumericField label="Monthly Debts" value={debts} onChange={setDebts} prefix="$" theme={theme} />
      <NumericField label="Down Payment" value={down} onChange={setDown} prefix="$" theme={theme} />
      <NumericField label="Contract Rate" value={rate} onChange={setRate} suffix="%" theme={theme} />
      <PickerField label="Amortization" options={amortOptions} value={amort} onChange={setAmort} theme={theme} />
      <View style={[noteStyle.box, { backgroundColor: theme.accent + '12', borderColor: theme.border }]}>
        <Text style={[noteStyle.text, { color: theme.muted }]}>Stress test rate: {stressRate.toFixed(2)}% (contract + 2% or 5.25%, whichever is higher)</Text>
      </View>
      <ResultRow label="Max Purchase (contract rate)" value={formatCurrency(atContractRate.maxPurchasePrice)} theme={theme} />
      <ResultRow label="Max Purchase (stress test)" value={formatCurrency(atStressRate.maxPurchasePrice)} highlight theme={theme} />
      <ResultRow label="Reduction from stress test" value={formatCurrency(atContractRate.maxPurchasePrice - atStressRate.maxPurchasePrice)} theme={theme} />
      <TouchableOpacity onPress={() => onShare({ income, debts, down, rate, amort }, { stressRate, ...atStressRate })} style={[shareBtn.btn, { backgroundColor: theme.accent }]}>
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

// ─── Closing Costs ──────────────────────────────────────────────────────────────

function ClosingCostsCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (i: CalcInputs, r: CalcResults) => void }) {
  const [price, setPrice] = useState('700000');
  const [province, setProvince] = useState<Province>('BC');
  const [ftb, setFtb] = useState(false);
  const [toronto, setToronto] = useState(false);
  const [cmhcPct, setCmhcPct] = useState('10');

  const purchasePrice = parseNumeric(price);
  const ltt = calcLTT({ province, purchasePrice, firstTimeBuyer: ftb, toronto });
  const cmhc = calcCMHC({ purchasePrice, downPaymentPercent: parseNumeric(cmhcPct) });

  // Standard closing cost estimates
  const legalFees = 1800;
  const titleInsurance = 350;
  const homeInspection = 550;
  const propertyAppraisal = 400;
  const movingCosts = 2000;
  const adjustments = Math.round(purchasePrice * 0.003); // ~0.3% for property tax/utility adjustments

  const totalClosing = ltt.netTax + legalFees + titleInsurance + homeInspection + propertyAppraisal + movingCosts + adjustments + cmhc.premiumAmount;

  return (
    <>
      <NumericField label="Purchase Price" value={price} onChange={setPrice} prefix="$" theme={theme} />
      <PickerField label="Province" options={PROVINCES} value={province} onChange={v => setProvince(v as Province)} theme={theme} />
      <NumericField label="Down Payment %" value={cmhcPct} onChange={setCmhcPct} suffix="%" theme={theme} />
      <ToggleField label="First-Time Buyer" value={ftb} onChange={setFtb} theme={theme} />
      {province === 'ON' && <ToggleField label="Toronto (adds municipal LTT)" value={toronto} onChange={setToronto} theme={theme} />}
      <ResultRow label="Land Transfer Tax" value={formatCurrency(ltt.netTax)} theme={theme} />
      {cmhc.eligible && <ResultRow label="CMHC Premium" value={formatCurrency(cmhc.premiumAmount)} theme={theme} />}
      <ResultRow label="Legal Fees (est.)" value={formatCurrency(legalFees)} theme={theme} />
      <ResultRow label="Title Insurance (est.)" value={formatCurrency(titleInsurance)} theme={theme} />
      <ResultRow label="Home Inspection (est.)" value={formatCurrency(homeInspection)} theme={theme} />
      <ResultRow label="Appraisal (est.)" value={formatCurrency(propertyAppraisal)} theme={theme} />
      <ResultRow label="Moving Costs (est.)" value={formatCurrency(movingCosts)} theme={theme} />
      <ResultRow label="Adjustments (est.)" value={formatCurrency(adjustments)} theme={theme} />
      <ResultRow label="Total Closing Costs" value={formatCurrency(totalClosing)} highlight theme={theme} />
      <TouchableOpacity onPress={() => onShare({ price, province, ftb, cmhcPct }, { totalClosing, ltt: ltt.netTax, cmhcPremium: cmhc.premiumAmount })} style={[shareBtn.btn, { backgroundColor: theme.accent }]}>
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

// ─── Rent vs Buy ────────────────────────────────────────────────────────────────

function RentVsBuyCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (i: CalcInputs, r: CalcResults) => void }) {
  const [price, setPrice] = useState('700000');
  const [down, setDown] = useState('140000');
  const [rate, setRate] = useState('5.49');
  const [amort, setAmort] = useState('25');
  const [rent, setRent] = useState('2800');
  const [rentIncrease, setRentIncrease] = useState('3');
  const [appreciation, setAppreciation] = useState('4');
  const [years, setYears] = useState('5');

  const purchasePrice = parseNumeric(price);
  const downPayment = parseNumeric(down);
  const annualRate = parseNumeric(rate) / 100;
  const amortYears = parseNumeric(amort);
  const monthlyRent = parseNumeric(rent);
  const rentGrowth = parseNumeric(rentIncrease) / 100;
  const priceGrowth = parseNumeric(appreciation) / 100;
  const horizonYears = parseNumeric(years);

  const principal = purchasePrice - downPayment;
  const r = annualRate / 12;
  const n = amortYears * 12;
  const monthlyPayment = principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

  // Buy costs over horizon
  const totalMortgagePaid = monthlyPayment * 12 * horizonYears;
  const futureValue = purchasePrice * Math.pow(1 + priceGrowth, horizonYears);
  const equityGain = futureValue - purchasePrice;
  const netBuyCost = totalMortgagePaid - equityGain;

  // Rent costs over horizon (compounding rent increase)
  let totalRentPaid = 0;
  let currentRent = monthlyRent;
  for (let y = 0; y < horizonYears; y++) {
    totalRentPaid += currentRent * 12;
    currentRent *= (1 + rentGrowth);
  }

  const buyCheaper = netBuyCost < totalRentPaid;
  const amortOptions = ['5','10','15','20','25','30'].map(v => ({ label: `${v}yr`, value: v }));
  const yearOptions = ['3','5','7','10','15','20'].map(v => ({ label: `${v}yr`, value: v }));

  return (
    <>
      <NumericField label="Purchase Price" value={price} onChange={setPrice} prefix="$" theme={theme} />
      <NumericField label="Down Payment" value={down} onChange={setDown} prefix="$" theme={theme} />
      <NumericField label="Mortgage Rate" value={rate} onChange={setRate} suffix="%" theme={theme} />
      <PickerField label="Amortization" options={amortOptions} value={amort} onChange={setAmort} theme={theme} />
      <NumericField label="Current Monthly Rent" value={rent} onChange={setRent} prefix="$" theme={theme} />
      <NumericField label="Annual Rent Increase" value={rentIncrease} onChange={setRentIncrease} suffix="%" theme={theme} />
      <NumericField label="Annual Home Appreciation" value={appreciation} onChange={setAppreciation} suffix="%" theme={theme} />
      <PickerField label="Time Horizon" options={yearOptions} value={years} onChange={setYears} theme={theme} />
      <ResultRow label="Monthly Mortgage Payment" value={formatCurrency(monthlyPayment)} theme={theme} />
      <ResultRow label={`Total Mortgage Paid (${horizonYears}yr)`} value={formatCurrency(totalMortgagePaid)} theme={theme} />
      <ResultRow label="Projected Home Value" value={formatCurrency(futureValue)} theme={theme} />
      <ResultRow label="Equity Gain" value={formatCurrency(equityGain)} theme={theme} />
      <ResultRow label={`Net Buy Cost (${horizonYears}yr)`} value={formatCurrency(netBuyCost)} theme={theme} />
      <ResultRow label={`Total Rent Paid (${horizonYears}yr)`} value={formatCurrency(totalRentPaid)} theme={theme} />
      <View style={[noteStyle.box, { backgroundColor: (buyCheaper ? theme.green : theme.gold) + '18', borderColor: buyCheaper ? theme.green : theme.gold }]}>
        <Text style={[noteStyle.text, { color: buyCheaper ? theme.green : theme.gold, fontWeight: '700' }]}>
          {buyCheaper ? `Buying is cheaper by ${formatCurrency(totalRentPaid - netBuyCost)} over ${horizonYears} years` : `Renting is cheaper by ${formatCurrency(netBuyCost - totalRentPaid)} over ${horizonYears} years`}
        </Text>
      </View>
      <TouchableOpacity onPress={() => onShare({ price, down, rate, rent, years }, { netBuyCost, totalRentPaid, futureValue })} style={[shareBtn.btn, { backgroundColor: theme.accent }]}>
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

// ─── Renewal Comparison ─────────────────────────────────────────────────────────

function RenewalCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (i: CalcInputs, r: CalcResults) => void }) {
  const [balance, setBalance] = useState('350000');
  const [amort, setAmort] = useState('20');
  const [rateA, setRateA] = useState('5.49');
  const [rateB, setRateB] = useState('4.99');
  const [termYears, setTermYears] = useState('5');

  const principal = parseNumeric(balance);
  const n = parseNumeric(amort) * 12;
  const termMonths = parseNumeric(termYears) * 12;

  function monthlyFor(annualRate: number) {
    const r = annualRate / 1200;
    return principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  }

  const payA = monthlyFor(parseNumeric(rateA));
  const payB = monthlyFor(parseNumeric(rateB));
  const totalA = payA * termMonths;
  const totalB = payB * termMonths;
  const saving = totalA - totalB;

  const termOptions = ['1','2','3','4','5'].map(v => ({ label: `${v}yr`, value: v }));
  const amortOptions = ['5','10','15','20','25'].map(v => ({ label: `${v}yr`, value: v }));

  return (
    <>
      <NumericField label="Renewal Balance" value={balance} onChange={setBalance} prefix="$" theme={theme} />
      <PickerField label="Remaining Amortization" options={amortOptions} value={amort} onChange={setAmort} theme={theme} />
      <PickerField label="Term Length" options={termOptions} value={termYears} onChange={setTermYears} theme={theme} />
      <NumericField label="Offer A Rate" value={rateA} onChange={setRateA} suffix="%" theme={theme} />
      <NumericField label="Offer B Rate" value={rateB} onChange={setRateB} suffix="%" theme={theme} />
      <ResultRow label="Offer A Monthly Payment" value={formatCurrency(payA)} theme={theme} />
      <ResultRow label="Offer B Monthly Payment" value={formatCurrency(payB)} theme={theme} />
      <ResultRow label={`Offer A Total (${termYears}yr)`} value={formatCurrency(totalA)} theme={theme} />
      <ResultRow label={`Offer B Total (${termYears}yr)`} value={formatCurrency(totalB)} theme={theme} />
      <ResultRow label="Savings with Offer B" value={formatCurrency(Math.max(saving, 0))} highlight theme={theme} />
      <TouchableOpacity onPress={() => onShare({ balance, amort, rateA, rateB, termYears }, { payA, payB, totalA, totalB, saving })} style={[shareBtn.btn, { backgroundColor: theme.accent }]}>
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

// ─── FHSA / RRSP HBP ───────────────────────────────────────────────────────────

function FHSACalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (i: CalcInputs, r: CalcResults) => void }) {
  const [income, setIncome] = useState('95000');
  const [fhsaBalance, setFhsaBalance] = useState('40000');
  const [rrspBalance, setRrspBalance] = useState('30000');
  const [years, setYears] = useState('3');
  const [annualContrib, setAnnualContrib] = useState('8000');

  const annualIncome = parseNumeric(income);
  const currentFHSA = parseNumeric(fhsaBalance);
  const currentRRSP = parseNumeric(rrspBalance);
  const horizonYears = parseNumeric(years);
  const yearlyContrib = Math.min(parseNumeric(annualContrib), 8000); // FHSA max is $8k/yr

  // FHSA: $8k/yr max, $40k lifetime max, tax-deductible contributions
  const fhsaLifetimeMax = 40000;
  const fhsaRoom = Math.max(fhsaLifetimeMax - currentFHSA, 0);
  const fhsaContribOver = Math.min(yearlyContrib * horizonYears, fhsaRoom);
  const fhsaProjected = currentFHSA + fhsaContribOver;

  // RRSP HBP: withdraw up to $60k (as of 2024 budget), repay over 15 years
  const rrspHBPMax = 60000;
  const rrspWithdrawable = Math.min(currentRRSP, rrspHBPMax);
  const rrspAnnualRepayment = rrspWithdrawable / 15;

  // Marginal tax rate estimate (simplified)
  const marginalRate = annualIncome > 150000 ? 0.43 : annualIncome > 100000 ? 0.40 : annualIncome > 55000 ? 0.33 : 0.25;
  const fhsaTaxRefund = fhsaContribOver * marginalRate;

  const totalDownPaymentPotential = fhsaProjected + rrspWithdrawable;
  const yearOptions = ['1','2','3','4','5'].map(v => ({ label: `${v}yr`, value: v }));

  return (
    <>
      <NumericField label="Annual Income" value={income} onChange={setIncome} prefix="$" theme={theme} />
      <NumericField label="Current FHSA Balance" value={fhsaBalance} onChange={setFhsaBalance} prefix="$" theme={theme} />
      <NumericField label="Current RRSP Balance" value={rrspBalance} onChange={setRrspBalance} prefix="$" theme={theme} />
      <NumericField label="Annual FHSA Contribution" value={annualContrib} onChange={setAnnualContrib} prefix="$" theme={theme} />
      <PickerField label="Years Until Purchase" options={yearOptions} value={years} onChange={setYears} theme={theme} />
      <View style={[noteStyle.box, { backgroundColor: theme.accent + '10', borderColor: theme.border }]}>
        <Text style={[noteStyle.text, { color: theme.muted }]}>FHSA: $8,000/yr max · $40,000 lifetime max · tax-deductible</Text>
      </View>
      <ResultRow label="FHSA at Purchase" value={formatCurrency(fhsaProjected)} theme={theme} />
      <ResultRow label="Est. Tax Refund from FHSA" value={formatCurrency(fhsaTaxRefund)} theme={theme} />
      <ResultRow label="RRSP HBP Withdrawable" value={formatCurrency(rrspWithdrawable)} theme={theme} />
      <ResultRow label="RRSP Annual Repayment" value={formatCurrency(rrspAnnualRepayment)} theme={theme} />
      <ResultRow label="Total Down Payment Potential" value={formatCurrency(totalDownPaymentPotential)} highlight theme={theme} />
      <TouchableOpacity onPress={() => onShare({ income, fhsaBalance, rrspBalance, annualContrib, years }, { fhsaProjected, fhsaTaxRefund, rrspWithdrawable, totalDownPaymentPotential })} style={[shareBtn.btn, { backgroundColor: theme.accent }]}>
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

// ─── Fixed vs Variable ──────────────────────────────────────────────────────────

function FixedVsVariableCalc({ theme, onShare }: { theme: ReturnType<typeof useTheme>; onShare: (i: CalcInputs, r: CalcResults) => void }) {
  const [balance, setBalance] = useState('500000');
  const [fixedRate, setFixedRate] = useState('5.49');
  const [variableRate, setVariableRate] = useState('5.20');
  const [rateChangeYear, setRateChangeYear] = useState('2');
  const [rateChangeAmt, setRateChangeAmt] = useState('0.5');
  const [termYears, setTermYears] = useState('5');
  const [amort, setAmort] = useState('25');

  const principal = parseNumeric(balance);
  const fRate = parseNumeric(fixedRate) / 1200;
  const vRate = parseNumeric(variableRate) / 1200;
  const n = parseNumeric(amort) * 12;
  const termMonths = parseNumeric(termYears) * 12;
  const changeMonth = parseNumeric(rateChangeYear) * 12;
  const rateShift = parseNumeric(rateChangeAmt) / 1200;

  const fixedMonthly = principal * (fRate * Math.pow(1 + fRate, n)) / (Math.pow(1 + fRate, n) - 1);
  const fixedTotal = fixedMonthly * termMonths;

  // Variable: rate changes partway through term
  const varMonthly1 = principal * (vRate * Math.pow(1 + vRate, n)) / (Math.pow(1 + vRate, n) - 1);
  const vRate2 = vRate + rateShift;
  const varMonthly2 = principal * (vRate2 * Math.pow(1 + vRate2, n)) / (Math.pow(1 + vRate2, n) - 1);
  const varTotal = (varMonthly1 * changeMonth) + (varMonthly2 * Math.max(termMonths - changeMonth, 0));

  const fixedCheaper = fixedTotal < varTotal;
  const diff = Math.abs(fixedTotal - varTotal);

  const termOptions = ['3','4','5'].map(v => ({ label: `${v}yr`, value: v }));
  const amortOptions = ['20','25','30'].map(v => ({ label: `${v}yr`, value: v }));
  const changeYearOptions = ['1','2','3','4'].map(v => ({ label: `Year ${v}`, value: v }));
  const changeAmtOptions = ['-0.5','-0.25','0','0.25','0.5','0.75','1.0'].map(v => ({ label: `${parseFloat(v) >= 0 ? '+' : ''}${v}%`, value: v }));

  return (
    <>
      <NumericField label="Mortgage Balance" value={balance} onChange={setBalance} prefix="$" theme={theme} />
      <PickerField label="Amortization" options={amortOptions} value={amort} onChange={setAmort} theme={theme} />
      <PickerField label="Term Length" options={termOptions} value={termYears} onChange={setTermYears} theme={theme} />
      <NumericField label="Fixed Rate" value={fixedRate} onChange={setFixedRate} suffix="%" theme={theme} />
      <NumericField label="Current Variable Rate" value={variableRate} onChange={setVariableRate} suffix="%" theme={theme} />
      <PickerField label="Rate Change In" options={changeYearOptions} value={rateChangeYear} onChange={setRateChangeYear} theme={theme} />
      <PickerField label="Rate Change Amount" options={changeAmtOptions} value={rateChangeAmt} onChange={setRateChangeAmt} theme={theme} />
      <ResultRow label="Fixed Monthly" value={formatCurrency(fixedMonthly)} theme={theme} />
      <ResultRow label={`Variable Monthly (yr 1–${rateChangeYear})`} value={formatCurrency(varMonthly1)} theme={theme} />
      <ResultRow label={`Variable Monthly (after yr ${rateChangeYear})`} value={formatCurrency(varMonthly2)} theme={theme} />
      <ResultRow label={`Fixed Total (${termYears}yr)`} value={formatCurrency(fixedTotal)} theme={theme} />
      <ResultRow label={`Variable Total (${termYears}yr)`} value={formatCurrency(varTotal)} theme={theme} />
      <View style={[noteStyle.box, { backgroundColor: (fixedCheaper ? theme.green : theme.gold) + '18', borderColor: fixedCheaper ? theme.green : theme.gold }]}>
        <Text style={[noteStyle.text, { color: fixedCheaper ? theme.green : theme.gold, fontWeight: '700' }]}>
          {fixedCheaper ? `Fixed saves ${formatCurrency(diff)} over ${termYears} years` : `Variable saves ${formatCurrency(diff)} over ${termYears} years`}
        </Text>
      </View>
      <TouchableOpacity onPress={() => onShare({ balance, fixedRate, variableRate, termYears }, { fixedTotal, varTotal, fixedMonthly, varMonthly1 })} style={[shareBtn.btn, { backgroundColor: theme.accent }]}>
        <Text style={shareBtn.text}>Share with Client</Text>
      </TouchableOpacity>
    </>
  );
}

const shareBtn = StyleSheet.create({
  btn: { borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 20 },
  text: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

const noteStyle = StyleSheet.create({
  box: { borderRadius: 8, borderWidth: 1, padding: 12, marginBottom: 10 },
  text: { fontSize: 13 },
});

// ─── Calculator metadata ────────────────────────────────────────────────────────

const CALC_META: Record<string, { title: string }> = {
  'mortgage-payment':    { title: 'Mortgage Payment' },
  'affordability':       { title: 'Affordability' },
  'cmhc-premium':        { title: 'CMHC Premium' },
  'land-transfer-tax':   { title: 'Land Transfer Tax' },
  'prepayment-penalty':  { title: 'Prepayment Penalty' },
  'refinance-break-even':{ title: 'Refinance Break-Even' },
  'stress-test':         { title: 'Stress Test' },
  'closing-costs':       { title: 'Closing Costs' },
  'rent-vs-buy':         { title: 'Rent vs Buy' },
  'renewal-comparison':  { title: 'Renewal Comparison' },
  'fhsa-rrsp':           { title: 'FHSA / RRSP HBP' },
  'fixed-vs-variable':   { title: 'Fixed vs Variable' },
};

// ─── Screen ─────────────────────────────────────────────────────────────────────

export default function CalculatorScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const theme = useTheme();
  const router = useRouter();
  const { broker } = useBroker();
  const [shareVisible, setShareVisible] = useState(false);
  const [shareInputs, setShareInputs] = useState<CalcInputs>({});
  const [shareResults, setShareResults] = useState<CalcResults>({});

  const meta = CALC_META[type ?? ''] ?? { title: 'Calculator' };

  const handleShare = useCallback((inputs: CalcInputs, results: CalcResults) => {
    setShareInputs(inputs);
    setShareResults(results);
    setShareVisible(true);
  }, []);

  function renderCalc() {
    switch (type) {
      case 'mortgage-payment': return <MortgagePaymentCalc theme={theme} onShare={handleShare} />;
      case 'affordability': return <AffordabilityCalc theme={theme} onShare={handleShare} />;
      case 'cmhc-premium': return <CMHCCalc theme={theme} onShare={handleShare} />;
      case 'land-transfer-tax': return <LTTCalc theme={theme} onShare={handleShare} />;
      case 'prepayment-penalty':   return <PrepaymentCalc theme={theme} onShare={handleShare} />;
      case 'refinance-break-even': return <RefinanceCalc theme={theme} onShare={handleShare} />;
      case 'stress-test':          return <StressTestCalc theme={theme} onShare={handleShare} />;
      case 'closing-costs':        return <ClosingCostsCalc theme={theme} onShare={handleShare} />;
      case 'rent-vs-buy':          return <RentVsBuyCalc theme={theme} onShare={handleShare} />;
      case 'renewal-comparison':   return <RenewalCalc theme={theme} onShare={handleShare} />;
      case 'fhsa-rrsp':            return <FHSACalc theme={theme} onShare={handleShare} />;
      case 'fixed-vs-variable':    return <FixedVsVariableCalc theme={theme} onShare={handleShare} />;
      default:
        return <Text style={[styles.unknown, { color: theme.muted }]}>Unknown calculator type.</Text>;
    }
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <View style={[styles.topBar, { backgroundColor: theme.primary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>{meta.title}</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.section, styles.inputSection, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Inputs</Text>
          {renderCalc()}
        </View>
      </ScrollView>

      <ShareModal
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        calculatorType={type ?? ''}
        inputs={shareInputs}
        results={shareResults}
        brokerCode={broker?.code}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  backBtn: { width: 60 },
  backText: { color: '#fff', fontSize: 17 },
  topTitle: { color: '#fff', fontSize: 17, fontWeight: '700' },
  scroll: { padding: 16 },
  section: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
  },
  inputSection: {},
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  unknown: { textAlign: 'center', marginTop: 40, fontSize: 15 },
});
