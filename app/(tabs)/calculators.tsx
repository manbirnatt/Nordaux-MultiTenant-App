import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import CalculatorCard from '../../components/CalculatorCard';
import BrokerHeader from '../../components/BrokerHeader';
import { useBroker } from '../../hooks/useBroker';
import { useTheme } from '../../lib/theme';

const CALCULATORS = [
  // Native calculators (full math, shareable with clients)
  { type: 'mortgage-payment',    icon: '🏠', title: 'Mortgage Payment',     subtitle: 'Monthly payment & total cost',    native: true },
  { type: 'affordability',       icon: '💰', title: 'Affordability',         subtitle: 'How much can you borrow?',        native: true },
  { type: 'cmhc-premium',        icon: '🛡️', title: 'CMHC Premium',          subtitle: 'Insurance premium calculator',    native: true },
  { type: 'land-transfer-tax',   icon: '📋', title: 'Land Transfer Tax',     subtitle: 'Provincial LTT by province',      native: true },
  { type: 'prepayment-penalty',  icon: '⚠️', title: 'Prepayment Penalty',    subtitle: 'Break your mortgage early',       native: true },
  { type: 'refinance-break-even',icon: '🔄', title: 'Refinance Break-Even',  subtitle: 'Is refinancing worth it?',        native: true },
  // Web calculators (open nordaux.com page in WebView)
  { type: 'stress-test',         icon: '📊', title: 'Stress Test',           subtitle: 'Will you qualify at higher rate?',native: false, url: 'https://nordaux.com/calculators.html#stress-test' },
  { type: 'closing-costs',       icon: '🧾', title: 'Closing Costs',         subtitle: 'Estimate total closing costs',    native: false, url: 'https://nordaux.com/calculators.html#closing-costs' },
  { type: 'rent-vs-buy',         icon: '🏘️', title: 'Rent vs Buy',           subtitle: 'Which makes more sense?',        native: false, url: 'https://nordaux.com/calculators.html#rent-vs-buy' },
  { type: 'renewal-comparison',  icon: '🔁', title: 'Renewal Comparison',    subtitle: 'Compare renewal offers',         native: false, url: 'https://nordaux.com/calculators.html#renewal' },
  { type: 'fhsa-rrsp',           icon: '🏦', title: 'FHSA / RRSP HBP',      subtitle: 'First home savings options',     native: false, url: 'https://nordaux.com/calculators.html#fhsa' },
  { type: 'fixed-vs-variable',   icon: '📈', title: 'Fixed vs Variable',     subtitle: 'Which term wins long-term?',     native: false, url: 'https://nordaux.com/calculators.html#fixed-variable' },
];

export default function CalculatorsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { broker } = useBroker();

  const pairs = [];
  for (let i = 0; i < CALCULATORS.length; i += 2) {
    pairs.push(CALCULATORS.slice(i, i + 2));
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <BrokerHeader broker={broker} />
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <Text style={styles.headerTitle}>Calculators</Text>
        <Text style={styles.headerSub}>Six tools for your clients</Text>
      </View>
      <FlatList
        data={pairs}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item: pair }) => (
          <View style={styles.row}>
            {pair.map(calc => (
              <CalculatorCard
                key={calc.type}
                icon={calc.icon}
                title={calc.title}
                subtitle={calc.subtitle}
                onPress={() => calc.native
                  ? router.push(`/calculator/${calc.type}`)
                  : router.push(`/webview/${encodeURIComponent(calc.url ?? '')}?title=${encodeURIComponent(calc.title)}`)
                }
              />
            ))}
            {pair.length === 1 && <View style={{ flex: 1, margin: 6 }} />}
          </View>
        )}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
  },
  headerSub: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    marginTop: 4,
  },
  list: {
    padding: 10,
  },
  row: {
    flexDirection: 'row',
  },
});
