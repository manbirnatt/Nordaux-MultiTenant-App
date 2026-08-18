import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRates } from '../../hooks/useRates';
import { useBroker } from '../../hooks/useBroker';
import RateCard from '../../components/RateCard';
import RateTabBar from '../../components/RateTabBar';
import BrokerHeader from '../../components/BrokerHeader';
import { useTheme } from '../../lib/theme';
import { RateCategory, Rate } from '../../types';

function SkeletonCard() {
  const theme = useTheme();
  return (
    <View style={[skStyles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={[skStyles.line, { backgroundColor: theme.border, width: '50%' }]} />
      <View style={[skStyles.line, { backgroundColor: theme.border, width: '30%', marginTop: 6 }]} />
    </View>
  );
}

const skStyles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 6,
  },
  line: {
    height: 14,
    borderRadius: 7,
  },
});

export default function RatesScreen() {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<RateCategory>('purchase');
  const { data, loading, error, refresh } = useRates();
  const { broker } = useBroker();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  const rates: Rate[] = data?.rates[activeTab] ?? [];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <BrokerHeader broker={broker} />

      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <Text style={styles.headerTitle}>Mortgage Rates</Text>
        {data?.updatedDate && (
          <Text style={styles.updatedDate}>Last updated: {data.updatedDate}</Text>
        )}
      </View>

      <RateTabBar active={activeTab} onChange={setActiveTab} />

      {loading && !data ? (
        <FlatList
          data={[1, 2, 3, 4, 5]}
          keyExtractor={i => String(i)}
          renderItem={() => <SkeletonCard />}
          contentContainerStyle={styles.list}
        />
      ) : error && !data ? (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: theme.muted }]}>{error}</Text>
          <TouchableOpacity onPress={handleRefresh} style={[styles.retryBtn, { backgroundColor: theme.accent }]}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : rates.length === 0 ? (
        <View style={styles.center}>
          <Text style={[styles.emptyText, { color: theme.muted }]}>No rates available.</Text>
        </View>
      ) : (
        <FlatList
          data={rates}
          keyExtractor={(_, i) => String(i)}
          renderItem={({ item }) => <RateCard rate={item} />}
          contentContainerStyle={styles.list}
          onRefresh={handleRefresh}
          refreshing={refreshing}
          ListHeaderComponent={
            error ? (
              <Text style={[styles.warningBanner, { backgroundColor: theme.gold + '20', color: theme.gold }]}>
                {error}
              </Text>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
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
  updatedDate: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    marginTop: 4,
  },
  list: {
    paddingVertical: 10,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
  retryBtn: {
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  warningBanner: {
    margin: 16,
    padding: 10,
    borderRadius: 8,
    fontSize: 12,
    textAlign: 'center',
  },
});
