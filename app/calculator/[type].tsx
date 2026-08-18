import React, { useState, useEffect, useCallback } from 'react';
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
  'mortgage-payment': { title: 'Mortgage Payment' },
  'affordability': { title: 'Affordability' },
  'cmhc-premium': { title: 'CMHC Premium' },
  'land-transfer-tax': { title: 'Land Transfer Tax' },
  'prepayment-penalty': { title: 'Prepayment Penalty' },
  'refinance-break-even': { title: 'Refinance Break-Even' },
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
      case 'prepayment-penalty': return <PrepaymentCalc theme={theme} onShare={handleShare} />;
      case 'refinance-break-even': return <RefinanceCalc theme={theme} onShare={handleShare} />;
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
