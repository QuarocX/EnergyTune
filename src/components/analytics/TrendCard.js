import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { analytics } from '../../config/texts';
import { getTrend, getWeekAround, resolveRange } from '../../insights/trends';
import { getTodayString, hapticFeedback, parseLocalDate } from '../../utils/helpers';
import { DatePicker } from '../ui/DatePicker';
import { Card } from './Card';
import { SegmentedControl } from './SegmentedControl';
import { SERIES, TrendChart } from './TrendChart';

const texts = analytics.trend;
const RANGES = [7, 30, 90, 365, 'all'].map((key) => ({ key, label: texts.ranges[key] }));
const PERIOD_OPTIONS = ['all', 'morning', 'afternoon', 'evening'].map((key) => ({ key, label: texts.periods[key] }));

const formatValue = (value) => (value === null ? texts.noValue : value.toFixed(1));

const formatDay = (date, options) => parseLocalDate(date).toLocaleDateString('en-GB', options);

const formatPoint = ({ date }, bucket) => {
  if (bucket === 'month') return formatDay(date, { month: 'long', year: 'numeric' });
  if (bucket === 'week') return texts.weekOf(formatDay(date, { day: 'numeric', month: 'short', year: 'numeric' }));
  return formatDay(date, { weekday: 'long', day: 'numeric', month: 'short' });
};

export const TrendCard = ({ days, theme }) => {
  const today = getTodayString();
  const [range, setRange] = useState(7);
  const [period, setPeriod] = useState('all');
  const [hidden, setHidden] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);

  const trend = useMemo(() => getTrend(days, range, today, period), [days, range, today, period]);
  const isCustom = typeof range === 'object';
  const foundIndex = trend.points.findIndex((point) => point.date === selectedDate);
  const selectedIndex = foundIndex >= 0 ? foundIndex : null;
  const selected = trend.points[selectedIndex] ?? null;
  const hasData = trend.averages.energy !== null || trend.averages.stress !== null;
  const dateRange = [trend.start, trend.end].map((date) => formatDay(date, { day: 'numeric', month: 'short', year: 'numeric' })).join(' – ');

  const changeRange = (next) => {
    setRange(next);
    setSelectedDate(null);
  };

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
    <Card title={texts.title} subtitle={selected ? formatPoint(selected, trend.bucket) : dateRange} theme={theme}>
      <View style={styles.rangeRow}>
        <SegmentedControl options={RANGES} selected={range} onSelect={changeRange} theme={theme} style={styles.ranges} />
        <TouchableOpacity
          style={[styles.calendarButton, { backgroundColor: isCustom ? theme.colors.accent : theme.colors.tertiaryFill }]}
          onPress={() => {
            hapticFeedback();
            changeRange(isCustom ? 7 : resolveRange(range, days, today));
          }}
          accessibilityRole="button"
          accessibilityLabel={texts.customRange}
          accessibilityState={{ selected: isCustom }}
        >
          <Ionicons name="calendar-outline" size={18} color={isCustom ? '#FFFFFF' : theme.colors.text} />
        </TouchableOpacity>
      </View>

      {isCustom && (
        <View style={styles.customRow}>
          {[
            ['start', texts.from, (date) => ({ start: date, end: date > range.end ? date : range.end })],
            ['end', texts.to, (date) => ({ start: date < range.start ? date : range.start, end: date })],
          ].map(([key, label, update]) => (
            <View key={key} style={styles.customField}>
              <Text style={[theme.typography.footnote, { color: theme.colors.systemGray }]}>{label}</Text>
              <DatePicker selectedDate={range[key]} onDateChange={(date) => changeRange(update(date))} theme={theme} />
            </View>
          ))}
        </View>
      )}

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
            if (date !== selectedDate) hapticFeedback();
            setSelectedDate(date);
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
          <TouchableOpacity onPress={() => setSelectedDate(null)} hitSlop={12} accessibilityRole="button">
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
                // Longer ranges show weekly or monthly points, so show the week around that day
                if (trend.bucket !== 'day') setRange(getWeekAround(day.date, today));
                setSelectedDate(day.date);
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
    </Card>
  );
};

const styles = StyleSheet.create({
  rangeRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  ranges: { flex: 1 },
  calendarButton: { width: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  customRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  customField: { flex: 1, gap: 4 },
  tiles: { flexDirection: 'row', gap: 12, marginTop: 16, marginBottom: 8 },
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
