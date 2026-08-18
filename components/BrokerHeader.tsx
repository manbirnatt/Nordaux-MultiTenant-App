import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BrokerConfig } from '../types';
import { useTheme } from '../lib/theme';

interface Props {
  broker: BrokerConfig | null;
}

export default function BrokerHeader({ broker }: Props) {
  const theme = useTheme();

  if (!broker) return null;

  return (
    <View style={[styles.bar, { backgroundColor: theme.accent }]}>
      <Text style={styles.text} numberOfLines={1}>
        {broker.name} · {broker.brokerage}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  text: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
