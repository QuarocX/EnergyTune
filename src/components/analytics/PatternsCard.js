import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { analytics } from '../../config/texts';
import { findPatterns, MIN_DAYS_FOR_EFFECTS } from '../../insights/insights';
import { hapticFeedback, parseLocalDate } from '../../utils/helpers';
import { Card } from './Card';
import { EffectChips } from './EffectChips';
import { PatternDetail } from './PatternDetail';

const texts = analytics.patterns;
const COLLAPSED_COUNT = 4;

const formatDate = (date) => parseLocalDate(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** Says which of the shown effects are not certain yet. */
const describeEvidence = (topic) => {
  if (topic.evidence === 'early') return ` · ${texts.early}`;
  const early = ['energy', 'stress'].find((outcome) => topic[`${outcome}Evidence`] === 'early');
  return early ? ` · ${texts.earlyFor(early)}` : '';
};

const Section = ({ title, icon, topics, onSelect, theme }) => {
  const [expanded, setExpanded] = useState(false);
  if (topics.length === 0) return null;
  const visible = expanded ? topics : topics.slice(0, COLLAPSED_COUNT);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={18} color={theme.colors.text} />
        <Text style={[theme.typography.headline, { color: theme.colors.text }]}>{title}</Text>
      </View>
      {visible.map((topic, i) => (
        <TouchableOpacity
          key={topic.id}
          style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.separator }]}
          onPress={() => onSelect(topic)}
          accessibilityRole="button"
        >
          <Text style={styles.emoji}>{topic.emoji}</Text>
          <View style={styles.rowContent}>
            <Text style={[theme.typography.callout, styles.label, { color: theme.colors.text }]}>{topic.label}</Text>
            <EffectChips topic={topic} theme={theme} />
            <Text style={[theme.typography.caption1, { color: theme.colors.systemGray }]}>
              {texts.dayCount(topic.dayCount)}
              {describeEvidence(topic)}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={theme.colors.systemGray2} />
        </TouchableOpacity>
      ))}
      {topics.length > COLLAPSED_COUNT && (
        <TouchableOpacity style={styles.more} onPress={() => setExpanded(!expanded)} accessibilityRole="button">
          <Text style={[theme.typography.subhead, { color: theme.colors.accent }]}>
            {expanded ? texts.showLess : texts.showAll(topics.length)}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export const PatternsCard = ({ days, theme }) => {
  const [selected, setSelected] = useState(null);
  const patterns = useMemo(() => findPatterns(days), [days]);
  const { helps, drains, nextDay, unclear, daysWithNotes, daysNeeded } = patterns;

  if (daysNeeded > 0) {
    return (
      <Card title={texts.title} theme={theme}>
        <View style={[styles.progressTrack, { backgroundColor: theme.colors.tertiaryFill }]}>
          <View
            style={[
              styles.progress,
              { backgroundColor: theme.colors.accent, width: `${(daysWithNotes / MIN_DAYS_FOR_EFFECTS) * 100}%` },
            ]}
          />
        </View>
        <Text style={[theme.typography.headline, { color: theme.colors.text }]}>{texts.learningTitle(daysNeeded)}</Text>
        <Text style={[theme.typography.subhead, styles.paragraph, { color: theme.colors.text }]}>{texts.learningBody}</Text>
      </Card>
    );
  }

  const select = (topic) => {
    hapticFeedback();
    setSelected(topic);
  };
  const paragraph = [theme.typography.subhead, styles.paragraph, { color: theme.colors.text }];

  return (
    <Card
      title={texts.title}
      subtitle={texts.basedOn(daysWithNotes, formatDate(patterns.firstDate))}
      theme={theme}
    >
      {helps.length + drains.length === 0 && <Text style={[paragraph, styles.nothingYet]}>{texts.nothingYet}</Text>}
      <Section title={texts.helps} icon="sunny-outline" topics={helps} onSelect={select} theme={theme} />
      <Section title={texts.drains} icon="rainy-outline" topics={drains} onSelect={select} theme={theme} />

      {nextDay.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="arrow-redo-outline" size={18} color={theme.colors.text} />
            <Text style={[theme.typography.headline, { color: theme.colors.text }]}>{texts.nextDay}</Text>
          </View>
          {nextDay.slice(0, 3).map((item) => (
            <View key={`${item.id}-${item.outcome}`} style={styles.row}>
              <Text style={styles.emoji}>{item.emoji}</Text>
              <Text style={[theme.typography.subhead, styles.rowContent, { color: theme.colors.text }]}>
                {texts.nextDaySentence(item.label, analytics[item.outcome].toLowerCase(), item.effect)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {unclear.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="remove-outline" size={18} color={theme.colors.text} />
            <Text style={[theme.typography.headline, { color: theme.colors.text }]}>{texts.unclear}</Text>
          </View>
          <Text style={paragraph}>{texts.unclearHint}</Text>
          <View style={styles.unclear}>
            {unclear.slice(0, 8).map((topic) => (
              <TouchableOpacity
                key={topic.id}
                style={[styles.unclearTopic, { backgroundColor: theme.colors.quaternaryFill }]}
                onPress={() => select(topic)}
                accessibilityRole="button"
              >
                <Text style={[theme.typography.footnote, { color: theme.colors.text }]}>
                  {topic.emoji} {topic.label} · {topic.dayCount}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <Text style={[theme.typography.caption1, styles.disclaimer, { color: theme.colors.systemGray }]}>{texts.disclaimer}</Text>
      <PatternDetail topic={selected} days={days} onClose={() => setSelected(null)} theme={theme} />
    </Card>
  );
};

const styles = StyleSheet.create({
  section: { marginTop: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowContent: { flex: 1, gap: 6 },
  emoji: { fontSize: 26, width: 34, textAlign: 'center' },
  label: { fontWeight: '600' },
  more: { minHeight: 44, justifyContent: 'center' },
  paragraph: { marginTop: 4 },
  nothingYet: { marginTop: 16 },
  unclear: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  unclearTopic: { borderRadius: 16, paddingHorizontal: 12, minHeight: 32, justifyContent: 'center' },
  disclaimer: { marginTop: 24 },
  progressTrack: { height: 8, borderRadius: 4, marginTop: 16, marginBottom: 12, overflow: 'hidden' },
  progress: { height: 8, borderRadius: 4 },
});
