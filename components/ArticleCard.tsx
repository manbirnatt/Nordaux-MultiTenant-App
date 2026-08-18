import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Article } from '../types';
import { useTheme } from '../lib/theme';
import { formatDate } from '../lib/format';

interface Props {
  article: Article;
  onPress: () => void;
}

export default function ArticleCard({ article, onPress }: Props) {
  const theme = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
      accessibilityRole="button"
    >
      <View style={styles.top}>
        <View style={[styles.categoryBadge, { backgroundColor: theme.accent + '20' }]}>
          <Text style={[styles.categoryText, { color: theme.accent }]}>
            {article.category.toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.date, { color: theme.muted }]}>{formatDate(article.publishedAt)}</Text>
      </View>
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>{article.title}</Text>
      {!!article.description && (
        <Text style={[styles.description, { color: theme.muted }]} numberOfLines={3}>
          {article.description}
        </Text>
      )}
      <Text style={[styles.readMore, { color: theme.accent }]}>Read article →</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  date: {
    fontSize: 11,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  readMore: {
    fontSize: 13,
    fontWeight: '600',
  },
});
