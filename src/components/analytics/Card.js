import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export const Card = ({ title, subtitle, theme, children }) => (
  <View style={[styles.card, { backgroundColor: theme.colors.cardBackground }]}>
    <Text style={[theme.typography.title2, { color: theme.colors.text }]} accessibilityRole="header">
      {title}
    </Text>
    {subtitle ? (
      <Text style={[theme.typography.footnote, styles.subtitle, { color: theme.colors.systemGray }]}>{subtitle}</Text>
    ) : null}
    {children}
  </View>
);

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
  },
  subtitle: {
    marginTop: 2,
  },
});
