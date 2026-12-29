import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { analytics } from '../../config/texts';
import { hapticFeedback } from '../../utils/helpers';
import { Section } from './Section';

/** Stands in for a section when the time frame is too short for it, and offers one that is long enough. */
export const ShortPeriodHint = ({ title, text, widerRange, onSelectRange, theme }) => (
  <Section title={title} theme={theme}>
    <Text style={[theme.typography.subhead, { color: theme.colors.systemGray }]}>{text}</Text>
    <TouchableOpacity
      style={styles.button}
      onPress={() => {
        hapticFeedback();
        onSelectRange(widerRange);
      }}
      accessibilityRole="button"
    >
      <Text style={[theme.typography.headline, { color: theme.colors.accent }]}>
        {analytics.timeFrame.showWider(analytics.timeFrame.ranges[widerRange])}
      </Text>
    </TouchableOpacity>
  </Section>
);

const styles = StyleSheet.create({
  button: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginBottom: -8 },
});
