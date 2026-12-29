import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { analytics } from '../../config/texts';
import { hapticFeedback, parseLocalDate } from '../../utils/helpers';
import { DatePicker } from '../ui/DatePicker';
import { SegmentedControl } from './SegmentedControl';

const texts = analytics.timeFrame;
const RANGES = [7, 30, 90, 365, 'all'].map((key) => ({ key, label: texts.ranges[key] }));

const formatDay = (date) =>
  parseLocalDate(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** The time frame for the whole page. Stays at the top while the page scrolls. */
export const TimeFrameBar = ({ range, start, end, isPinned, onSelect, onToggleCustom, theme }) => {
  const isCustom = typeof range === 'object';
  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.colors.background,
          borderBottomColor: isPinned ? theme.colors.separator : 'transparent',
        },
      ]}
    >
      <View style={styles.row}>
        <SegmentedControl options={RANGES} selected={range} onSelect={onSelect} theme={theme} style={styles.ranges} />
        <TouchableOpacity
          style={[styles.calendarButton, { backgroundColor: isCustom ? theme.colors.accent : theme.colors.tertiaryFill }]}
          onPress={() => {
            hapticFeedback();
            onToggleCustom();
          }}
          accessibilityRole="button"
          accessibilityLabel={texts.customRange}
          accessibilityState={{ selected: isCustom }}
        >
          <Ionicons name="calendar-outline" size={18} color={isCustom ? '#FFFFFF' : theme.colors.text} />
        </TouchableOpacity>
      </View>
      <Text style={[theme.typography.footnote, styles.dates, { color: theme.colors.systemGray }]}>
        {formatDay(start)} – {formatDay(end)}
      </Text>
    </View>
  );
};

/** From and to, for a custom time frame. Scrolls away, because the bar already names the dates. */
export const CustomDates = ({ range, onChange, theme }) => (
  <View style={styles.customRow}>
    {[
      ['start', texts.from, (date) => ({ start: date, end: date > range.end ? date : range.end })],
      ['end', texts.to, (date) => ({ start: date < range.start ? date : range.start, end: date })],
    ].map(([key, label, update]) => (
      <View key={key} style={styles.customField}>
        <Text style={[theme.typography.footnote, { color: theme.colors.systemGray }]}>{label}</Text>
        <DatePicker selectedDate={range[key]} onDateChange={(date) => onChange(update(date))} style={styles.date} theme={theme} />
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  bar: { paddingHorizontal: 16, paddingVertical: 8, marginBottom: 8, gap: 6, borderBottomWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', gap: 8 },
  ranges: { flex: 1 },
  calendarButton: { width: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dates: { textAlign: 'center' },
  customRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  customField: { flex: 1, gap: 4 },
  date: { alignItems: 'flex-start' },
});
