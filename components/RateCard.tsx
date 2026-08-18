import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Rate } from '../types';
import { useTheme } from '../lib/theme';

interface Props {
  rate: Rate;
}

export default function RateCard({ rate }: Props) {
  const theme = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }, rate.best && { borderColor: theme.green, borderWidth: 2 }]}>
      <View style={styles.left}>
        <View style={[styles.dot, { backgroundColor: rate.color || theme.accent }]} />
        <View style={styles.info}>
          <Text style={[styles.bank, { color: theme.text }]}>{rate.bank}</Text>
          <Text style={[styles.meta, { color: theme.muted }]}>
            {rate.term} · {rate.type}
          </Text>
        </View>
      </View>
      <View style={styles.right}>
        {rate.best && (
          <View style={[styles.badge, { backgroundColor: theme.green }]}>
            <Text style={styles.badgeText}>Best Rate</Text>
          </View>
        )}
        <Text style={[styles.rate, { color: theme.text }]}>{rate.rate.toFixed(2)}%</Text>
        <Text style={[styles.apr, { color: theme.muted }]}>APR {rate.apr.toFixed(2)}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  bank: {
    fontSize: 15,
    fontWeight: '600',
  },
  meta: {
    fontSize: 12,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  rate: {
    fontSize: 20,
    fontWeight: '700',
  },
  apr: {
    fontSize: 11,
    marginTop: 2,
  },
});
