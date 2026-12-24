import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { analytics } from '../../config/texts';

/** "+1.2 energy" and "−0.6 stress", only for effects with evidence behind them. */
export const EffectChips = ({ topic, theme }) => (
  <View style={styles.chips}>
    {['energy', 'stress']
      .filter((outcome) => topic[`${outcome}Evidence`] !== 'none')
      .map((outcome) => (
        <View key={outcome} style={[styles.chip, { backgroundColor: theme.colors.quaternaryFill }]}>
          <View style={[styles.dot, { backgroundColor: theme.colors[`${outcome}Chart`] }]} />
          <Text style={[styles.text, { color: theme.colors.text }]}>
            {analytics.patterns.effect(analytics[outcome].toLowerCase(), topic[outcome].effect)}
          </Text>
        </View>
      ))}
  </View>
);

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
