import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { analytics } from '../../config/texts';
import { checkRhythmDays, getRhythm } from '../../insights/trends';
import { getTodayString } from '../../utils/helpers';
import { Section } from './Section';
import { ShortPeriodHint } from './ShortPeriodHint';

const texts = analytics.rhythm;
const BAR_HEIGHT = 72;

const Bars = ({ items, barWidth, theme }) => (
  <View style={styles.bars}>
    {items.map(({ key, label, energy, stress }) => (
      <View
        key={key}
        style={styles.group}
        accessible
        accessibilityLabel={`${label}: ${analytics.trend.dayScore(energy?.toFixed(1) ?? '–', stress?.toFixed(1) ?? '–')}`}
      >
        <View style={styles.pair}>
          {[
            [energy, theme.colors.energyChart],
            [stress, theme.colors.stressChart],
          ].map(([value, color]) => (
            <View key={color} style={styles.column}>
              <Text style={[styles.barValue, { color: theme.colors.text }]}>{value?.toFixed(1) ?? ''}</Text>
              <View
                style={[styles.bar, { width: barWidth, height: ((value ?? 0) / 10) * BAR_HEIGHT, backgroundColor: color }]}
              />
            </View>
          ))}
        </View>
        <View style={[styles.baseline, { backgroundColor: theme.colors.separator }]} />
        <Text style={[theme.typography.caption1, { color: theme.colors.systemGray }]}>{label}</Text>
      </View>
    ))}
  </View>
);

export const RhythmCard = ({ days, range, onSelectRange, theme }) => {
  const rhythm = useMemo(() => getRhythm(days, range, getTodayString()), [days, range]);
  if (!rhythm) {
    const { needed, count, widerRange } = checkRhythmDays(days, range, getTodayString());
    if (widerRange === null) return null;
    return (
      <ShortPeriodHint
        title={texts.title}
        text={analytics.timeFrame.needsEntries(needed, count)}
        widerRange={widerRange}
        onSelectRange={onSelectRange}
        theme={theme}
      />
    );
  }

  const { periods, weekdays, peak, hardestWeekday, calmVsStressful } = rhythm;
  const sentence = [theme.typography.subhead, styles.sentence, { color: theme.colors.text }];
  const heading = [theme.typography.headline, styles.heading, { color: theme.colors.text }];

  return (
    <Section title={texts.title} subtitle={analytics.timeFrame.averages} theme={theme}>
      <View style={styles.legend}>
        {['energy', 'stress'].map((key) => (
          <View key={key} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: theme.colors[`${key}Chart`] }]} />
            <Text style={[theme.typography.footnote, { color: theme.colors.text }]}>{analytics[key]}</Text>
          </View>
        ))}
      </View>

      <Text style={heading}>{texts.timeOfDay}</Text>
      <Text style={sentence}>{peak ? texts.peak(texts.periodPeak[peak]) : texts.flat}</Text>
      <Bars
        items={periods.map((item) => ({ ...item, key: item.period, label: analytics.trend.periods[item.period] }))}
        barWidth={24}
        theme={theme}
      />

      <Text style={heading}>{texts.week}</Text>
      {hardestWeekday !== null && (
        <Text style={sentence}>{texts.hardestWeekday(texts.weekdaysPlural[hardestWeekday])}</Text>
      )}
      <Bars
        items={weekdays.map((item) => ({ ...item, key: item.weekday, label: texts.weekdays[item.weekday] }))}
        barWidth={13}
        theme={theme}
      />

      {calmVsStressful && (
        <Text style={[sentence, styles.footer]}>
          {texts.calmVsStressful(calmVsStressful.calm.toFixed(1), calmVsStressful.stressful.toFixed(1))}
        </Text>
      )}
    </Section>
  );
};

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', gap: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  heading: { marginTop: 20 },
  sentence: { marginTop: 4 },
  bars: { flexDirection: 'row', marginTop: 12 },
  group: { flex: 1, alignItems: 'center' },
  pair: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: BAR_HEIGHT + 16 },
  column: { alignItems: 'center' },
  bar: { borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  barValue: { fontSize: 10, fontVariant: ['tabular-nums'], marginBottom: 2 },
  baseline: { alignSelf: 'stretch', height: StyleSheet.hairlineWidth, marginBottom: 6 },
  footer: { marginTop: 20 },
});
