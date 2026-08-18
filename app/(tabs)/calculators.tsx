import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import CalculatorCard from '../../components/CalculatorCard';
import BrokerHeader from '../../components/BrokerHeader';
import { useBroker } from '../../hooks/useBroker';
import { useTheme } from '../../lib/theme';

const CALCULATORS = [
  { type: 'mortgage-payment',    icon: '🏠', title: 'Mortgage Payment',    subtitle: 'Monthly payment & total cost' },
  { type: 'affordability',       icon: '💰', title: 'Affordability',        subtitle: 'How much can you borrow?' },
  { type: 'cmhc-premium',        icon: '🛡️', title: 'CMHC Premium',         subtitle: 'Insurance premium calculator' },
  { type: 'land-transfer-tax',   icon: '📋', title: 'Land Transfer Tax',    subtitle: 'Provincial LTT by province' },
  { type: 'prepayment-penalty',  icon: '⚠️', title: 'Prepayment Penalty',   subtitle: 'Break your mortgage early' },
  { type: 'refinance-break-even',icon: '🔄', title: 'Refinance Break-Even', subtitle: 'Is refinancing worth it?' },
  { type: 'stress-test',         icon: '📊', title: 'Stress Test',          subtitle: 'Qualify at stress test rate?' },
  { type: 'closing-costs',       icon: '🧾', title: 'Closing Costs',        subtitle: 'Estimate total closing costs' },
  { type: 'rent-vs-buy',         icon: '🏘️', title: 'Rent vs Buy',          subtitle: 'Which makes more sense?' },
  { type: 'renewal-comparison',  icon: '🔁', title: 'Renewal Comparison',   subtitle: 'Compare renewal offers' },
  { type: 'fhsa-rrsp',           icon: '🏦', title: 'FHSA / RRSP HBP',     subtitle: 'First home savings options' },
  { type: 'fixed-vs-variable',   icon: '📈', title: 'Fixed vs Variable',    subtitle: 'Which term wins long-term?' },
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
        <Text style={styles.headerSub}>12 native tools for your clients</Text>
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
                onPress={() => router.push(`/calculator/${calc.type}`)}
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
