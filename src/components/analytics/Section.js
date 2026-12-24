import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

/** A group as in iOS Settings and Health: title above, content in a card, explanation below. */
export const Section = ({ title, subtitle, footer, flush = false, theme, children }) => (
  <View style={styles.section}>
    <View style={styles.header}>
      <Text style={[theme.typography.title3, { color: theme.colors.text }]} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? (
        <Text style={[theme.typography.footnote, { color: theme.colors.systemGray }]}>{subtitle}</Text>
      ) : null}
    </View>
    <View style={[styles.card, !flush && styles.padded, { backgroundColor: theme.colors.cardBackground }]}>{children}</View>
    {footer ? (
      <Text style={[theme.typography.footnote, styles.footer, { color: theme.colors.systemGray }]}>{footer}</Text>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  section: { marginHorizontal: 16, marginBottom: 28 },
  header: { paddingHorizontal: 4, marginBottom: 10, gap: 2 },
  card: { borderRadius: 24, overflow: 'hidden' },
  padded: { padding: 16 },
  footer: { paddingHorizontal: 16, marginTop: 8 },
});
