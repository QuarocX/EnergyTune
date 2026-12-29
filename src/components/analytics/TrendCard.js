import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { analytics } from '../../config/texts';
import { getDayPoint, getTrend } from '../../insights/trends';
import { getTodayString, hapticFeedback, parseLocalDate } from '../../utils/helpers';
import { Section } from './Section';
import { SegmentedControl } from './SegmentedControl';
import { SERIES, TrendChart } from './TrendChart';

const texts = analytics.trend;
const PERIOD_OPTIONS = ['all', 'morning', 'afternoon', 'evening'].map((key) => ({ key, label: texts.periods[key] }));

const formatValue = (value) => (value === null ? texts.noValue : value.toFixed(1));

const formatDay = (date, options) => parseLocalDate(date).toLocaleDateString('en-GB', options);

const formatPoint = ({ date }, bucket) => {
  if (bucket === 'month') return formatDay(date, { month: 'long', year: 'numeric' });
  if (bucket === 'week') return texts.weekOf(formatDay(date, { day: 'numeric', month: 'short', year: 'numeric' }));
  return formatDay(date, { weekday: 'long', day: 'numeric', month: 'short' });
};

export const TrendCard = ({ days, range, theme }) => {
  const today = getTodayString();
  const [period, setPeriod] = useState('all');
  const [hidden, setHidden] = useState([]);
  const [selection, setSelection] = useState(null); // { date, isDay, range }

  const trend = useMemo(() => getTrend(days, range, today, period), [days, range, today, period]);
  // A selection belongs to the time frame it was made in
  const active = selection?.range === range ? selection : null;
  const selectedIndex = active ? trend.points.findLastIndex((point) => point.date <= active.date) : null;
  // Best and hardest day can be picked while the chart shows weeks or months
  const isSingleDay = trend.bucket === 'day' || active?.isDay;
  const selected = !active ? null : active.isDay ? getDayPoint(days, active.date, period) : trend.points[selectedIndex];
  const hasData = trend.averages.energy !== null || trend.averages.stress !== null;
  const dateRange = [trend.start, trend.end].map((date) => formatDay(date, { day: 'numeric', month: 'short', year: 'numeric' })).join(' – ');

  const toggleSeries = (key) => {
    hapticFeedback();
    if (hidden.includes(key)) setHidden([]);
    else if (hidden.length === 0) setHidden([key]);
  };

  const describeChange = (key) => {
    const change = trend.change[key];
    if (selected || change === null) return ' ';
    return Math.abs(change) < 0.05 ? texts.noChange : texts.change(change);
  };

  return (
    <Section title={texts.title} subtitle={selected ? formatPoint(selected, isSingleDay ? 'day' : trend.bucket) : analytics.timeFrame.averages} theme={theme}>
      <View style={styles.tiles}>
        {SERIES.map(({ key, color, dash }) => {
          const isHidden = hidden.includes(key);
          return (
            <TouchableOpacity
              key={key}
              style={[styles.tile, isHidden && styles.hiddenTile]}
              onPress={() => toggleSeries(key)}
              accessibilityRole="switch"
              accessibilityState={{ checked: !isHidden }}
              accessibilityLabel={`${analytics[key]} ${formatValue((selected ?? trend.averages)[key])}`}
            >
              <View style={styles.tileLabel}>
                <Svg width={20} height={4}>
                  <Line x1={0} x2={20} y1={2} y2={2} stroke={theme.colors[color]} strokeWidth={3} strokeDasharray={dash} />
                </Svg>
                <Text style={[theme.typography.subhead, { color: theme.colors.text }]}>{analytics[key]}</Text>
              </View>
              <Text style={[styles.value, { color: theme.colors.text }]}>{formatValue((selected ?? trend.averages)[key])}</Text>
              <Text style={[theme.typography.caption1, { color: theme.colors.systemGray }]}>{describeChange(key)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {hasData ? (
        <TrendChart
          points={trend.points}
          bucket={trend.bucket}
          hidden={hidden}
          selectedIndex={selectedIndex}
          onSelect={(index) => {
            const { date } = trend.points[index];
            if (active?.isDay || date !== active?.date) hapticFeedback();
            setSelection({ date, isDay: false, range });
          }}
          theme={theme}
          accessibilityLabel={`${texts.title}, ${dateRange}. ${texts.dayScore(formatValue(trend.averages.energy), formatValue(trend.averages.stress))}`}
        />
      ) : (
        <Text style={[theme.typography.subhead, styles.noData, { color: theme.colors.systemGray }]}>{texts.noData}</Text>
      )}

      <View style={styles.caption}>
        <Text style={[theme.typography.caption1, { color: theme.colors.systemGray }]}>
          {texts.bucket[trend.bucket]}
          {!selected && trend.bucket === 'day' ? ` · ${texts.hint}` : ''}
        </Text>
        {selected && (
          <TouchableOpacity onPress={() => setSelection(null)} hitSlop={12} accessibilityRole="button">
            <Text style={[theme.typography.caption1, { color: theme.colors.accent }]}>{texts.showAverage}</Text>
          </TouchableOpacity>
        )}
      </View>

      {[
        [texts.energyFrom, selected?.day?.energySources],
        [texts.stressFrom, selected?.day?.stressSources],
      ].map(([label, source]) =>
        source?.trim() ? (
          <Text key={label} style={[theme.typography.subhead, styles.source, { color: theme.colors.text }]}>
            <Text style={{ color: theme.colors.systemGray }}>{label}: </Text>
            {source.trim()}
          </Text>
        ) : null
      )}

      <SegmentedControl options={PERIOD_OPTIONS} selected={period} onSelect={setPeriod} theme={theme} style={styles.periods} />

      {trend.bestDay && (
        <View style={styles.highlights}>
          {[
            [texts.bestDay, trend.bestDay],
            [texts.hardestDay, trend.hardestDay],
          ].map(([label, day]) => (
            <TouchableOpacity
              key={label}
              style={[styles.highlight, { backgroundColor: theme.colors.quaternaryFill }]}
              onPress={() => {
                hapticFeedback();
                setSelection({ date: day.date, isDay: true, range });
              }}
              accessibilityRole="button"
            >
              <Text style={[theme.typography.caption1, { color: theme.colors.systemGray }]}>{label}</Text>
              <Text style={[theme.typography.headline, { color: theme.colors.text }]}>
                {formatDay(day.date, { weekday: 'short', day: 'numeric', month: 'short' })}
              </Text>
              {['energy', 'stress'].map((key) => (
                <Text key={key} style={[theme.typography.footnote, { color: theme.colors.text }]}>
                  {analytics[key]} {formatValue(day[key])}
                </Text>
              ))}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </Section>
  );
};

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  tile: { flex: 1 },
  hiddenTile: { opacity: 0.35 },
  tileLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  value: { fontSize: 34, fontWeight: '700', fontVariant: ['tabular-nums'] },
  noData: { textAlign: 'center', paddingVertical: 72 },
  caption: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  source: { marginTop: 8 },
  periods: { marginTop: 16 },
  highlights: { flexDirection: 'row', gap: 12, marginTop: 16 },
  highlight: { flex: 1, borderRadius: 12, padding: 12, gap: 2 },
});
