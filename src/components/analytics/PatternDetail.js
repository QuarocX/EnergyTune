import React, { useRef } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { analytics } from '../../config/texts';
import { parseLocalDate } from '../../utils/helpers';

const texts = analytics.detail;
const MAX_DAYS_SHOWN = 10;

const countPhrases = (mentions) => {
  const counts = new Map();
  mentions.forEach(({ text }) => {
    const key = text.toLowerCase();
    counts.set(key, { text: counts.get(key)?.text ?? text, count: (counts.get(key)?.count ?? 0) + 1 });
  });
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 8);
};

const getHeadline = (topic) => {
  if (!topic.energy && !topic.stress) return texts.notEnough;
  const parts = ['energy', 'stress']
    .filter((outcome) => topic[`${outcome}Evidence`] !== 'none')
    .map((outcome) => texts.part(outcome, topic[outcome].effect));
  return parts.length > 0 ? texts.headline(parts) : texts.noEffect;
};

const formatSigned = (value) => {
  const rounded = Math.abs(value).toFixed(1);
  if (rounded === '0.0') return '0';
  return `${value > 0 ? '+' : '−'}${rounded}`;
};

const Comparison = ({ outcome, result, theme }) => (
  <View style={styles.comparison}>
    <Text style={[theme.typography.headline, { color: theme.colors.text }]}>{analytics[outcome]}</Text>
    {[
      [texts.withTopic, result.averageWith, theme.colors[`${outcome}Chart`]],
      [texts.withoutTopic, result.averageWithout, theme.colors.systemGray3],
    ].map(([label, value, color]) => (
      <View key={label} style={styles.barRow} accessible accessibilityLabel={`${label}: ${value.toFixed(1)}`}>
        <Text style={[theme.typography.footnote, styles.barLabel, { color: theme.colors.text }]}>{label}</Text>
        <View style={styles.barTrack}>
          <View style={[styles.bar, { width: `${value * 10}%`, backgroundColor: color }]} />
        </View>
        <Text style={[styles.barValue, { color: theme.colors.text }]}>{value.toFixed(1)}</Text>
      </View>
    ))}
  </View>
);

export const PatternDetail = ({ topic, days, onClose, theme }) => {
  // Keep the last topic so the sheet does not go blank while it slides away
  const lastTopic = useRef(topic);
  if (topic) lastTopic.current = topic;
  const shown = lastTopic.current;
  if (!shown) return null;

  const outcomes = ['energy', 'stress'].filter((outcome) => shown[outcome]);
  const matchingDays = shown.dates.map((date) => days.find((day) => day.date === date)).filter(Boolean);
  const card = [styles.card, { backgroundColor: theme.colors.cardBackground }];
  const heading = [theme.typography.headline, { color: theme.colors.text }];
  const small = [theme.typography.footnote, { color: theme.colors.systemGray }];
  const body = [theme.typography.subhead, { color: theme.colors.text }];

  return (
    <Modal visible={topic !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['bottom']}>
        <View style={styles.header}>
          <Text style={[theme.typography.title2, styles.title, { color: theme.colors.text }]} accessibilityRole="header">
            {shown.emoji} {shown.label}
          </Text>
          <TouchableOpacity onPress={onClose} hitSlop={12} accessibilityRole="button">
            <Text style={[theme.typography.headline, { color: theme.colors.accent }]}>{texts.done}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.headlines}>
            <Text style={[theme.typography.title3, { color: theme.colors.text }]}>{getHeadline(shown)}</Text>
            {shown.effects?.nextDay.map(({ outcome, effect }) => (
              <Text key={outcome} style={[theme.typography.title3, { color: theme.colors.text }]}>
                {analytics.patterns.nextDaySentence(outcome, effect)}
              </Text>
            ))}
          </View>

          {shown.advice && (
            <View style={card}>
              <Text style={small}>{texts.tryThis}</Text>
              <Text style={heading}>{shown.advice.text}</Text>
            </View>
          )}

          {outcomes.length > 0 && (
            <View style={card}>
              <Text style={small}>{texts.compare}</Text>
              {outcomes.map((outcome) => (
                <Comparison key={outcome} outcome={outcome} result={shown[outcome]} theme={theme} />
              ))}
              <Text style={small}>{texts.adjusted}</Text>
            </View>
          )}

          {outcomes.length > 0 && (
            <View style={card}>
              <Text style={heading}>{texts.certaintyTitle}</Text>
              {outcomes.map((outcome) => (
                <View key={outcome} style={styles.evidence}>
                  <Text style={body}>
                    <Text style={styles.outcome}>{analytics[outcome]}: </Text>
                    {texts.evidence[shown[`${outcome}Evidence`]]}
                  </Text>
                  <Text style={small}>
                    {texts.range(formatSigned(shown[outcome].low), formatSigned(shown[outcome].high))}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={card}>
            <Text style={heading}>{texts.yourWords}</Text>
            <Text style={body}>
              {countPhrases(shown.mentions)
                .map(({ text, count }) => (count > 1 ? `${text} (${count}×)` : text))
                .join(', ')}
            </Text>
          </View>

          <View style={card}>
            <Text style={heading}>{texts.days}</Text>
            {matchingDays.slice(0, MAX_DAYS_SHOWN).map((day) => (
              <View key={day.date} style={styles.dayRow}>
                <Text style={body}>
                  {parseLocalDate(day.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                </Text>
                <Text style={small}>
                  {analytics.trend.dayScore(day.energy?.toFixed(1) ?? '–', day.stress?.toFixed(1) ?? '–')}
                </Text>
              </View>
            ))}
            {matchingDays.length > MAX_DAYS_SHOWN && (
              <Text style={small}>{texts.moreDays(matchingDays.length - MAX_DAYS_SHOWN)}</Text>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20 },
  title: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 32, gap: 16 },
  headlines: { paddingHorizontal: 4, gap: 8 },
  card: { borderRadius: 24, padding: 16, gap: 8 },
  comparison: { gap: 6, marginBottom: 8 },
  evidence: { gap: 2 },
  outcome: { fontWeight: '600' },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabel: { width: 92 },
  barTrack: { flex: 1 },
  bar: { height: 16, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
  barValue: { width: 32, textAlign: 'right', fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 28 },
});
