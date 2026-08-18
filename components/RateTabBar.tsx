import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { RateCategory } from '../types';
import { useTheme } from '../lib/theme';

interface Props {
  active: RateCategory;
  onChange: (tab: RateCategory) => void;
}

const TABS: { key: RateCategory; label: string }[] = [
  { key: 'purchase', label: 'Purchase' },
  { key: 'refinance', label: 'Refinance' },
  { key: 'renewal', label: 'Renewal' },
  { key: 'heloc', label: 'HELOC' },
];

export default function RateTabBar({ active, onChange }: Props) {
  const theme = useTheme();

  return (
    <View style={[styles.wrapper, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {TABS.map(tab => {
          const isActive = tab.key === active;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => onChange(tab.key)}
              style={[
                styles.tab,
                isActive && { borderBottomColor: theme.accent, borderBottomWidth: 2 },
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[styles.label, { color: isActive ? theme.accent : theme.muted }]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderBottomWidth: 1,
  },
  row: {
    flexDirection: 'row',
    paddingHorizontal: 8,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});
