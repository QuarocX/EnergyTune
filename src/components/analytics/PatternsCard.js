import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { analytics } from '../../config/texts';
import { MIN_DAYS_FOR_EFFECTS } from '../../insights/insights';
import { hapticFeedback, parseLocalDate } from '../../utils/helpers';
import { Section } from './Section';
import { SegmentedControl } from './SegmentedControl';
import { ShortPeriodHint } from './ShortPeriodHint';
import { TopicRow } from './TopicRow';

const texts = analytics.patterns;
const COLLAPSED_COUNT = 4;
const TABS = [
  { key: 'good', label: texts.helps },
  { key: 'hard', label: texts.drains },
];

const formatDate = (date) => parseLocalDate(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** "+1.2 energy, −0.6 stress" */
const describeEffects = (effects) => effects.map(({ outcome, effect }) => texts.effect(outcome, effect)).join(', ');

const getDetail = ({ effects }) =>
  [
    effects.sameDay.length > 0 && describeEffects(effects.sameDay),
    effects.nextDay.length > 0 && texts.nextDayEffect(describeEffects(effects.nextDay)),
  ]
    .filter(Boolean)
    .join(' · ');

/** How often a topic came up, and which of the shown effects are not certain yet. */
const getNote = (topic) => {
  const count = texts.dayCount(topic.dayCount);
  if (topic.evidence === 'early') return `${count} · ${texts.early}`;
  const early = ['energy', 'stress'].find((outcome) => topic[`${outcome}Evidence`] === 'early');
  return early ? `${count} · ${texts.earlyFor(early)}` : count;
};

const LinkRow = ({ label, onPress, theme }) => (
  <TouchableOpacity
    style={[styles.linkRow, { borderTopColor: theme.colors.separator }]}
    onPress={onPress}
    accessibilityRole="button"
  >
    <Text style={[theme.typography.body, { color: theme.colors.accent }]}>{label}</Text>
  </TouchableOpacity>
);

/** Topics without a clear effect, folded away because there is nothing to do about them. */
const Unclear = ({ topics, onSelect, theme }) => {
  const [open, setOpen] = useState(false);
  if (topics.length === 0) return null;
  return (
    <View style={[styles.unclear, { borderTopColor: theme.colors.separator }]}>
      <TouchableOpacity
        style={styles.unclearHeader}
        onPress={() => {
          hapticFeedback();
          setOpen(!open);
        }}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <Text style={[theme.typography.body, styles.unclearTitle, { color: theme.colors.text }]}>{texts.unclear}</Text>
        <Text style={[theme.typography.body, { color: theme.colors.systemGray }]}>{topics.length}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={theme.colors.systemGray3} />
      </TouchableOpacity>
      {open && (
        <View style={styles.unclearContent}>
          <Text style={[theme.typography.footnote, { color: theme.colors.systemGray }]}>{texts.unclearHint}</Text>
          <View style={styles.chips}>
            {topics.map((topic) => (
              <TouchableOpacity
                key={topic.id}
                style={[styles.chip, { backgroundColor: theme.colors.quaternaryFill }]}
                onPress={() => onSelect(topic)}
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
    </View>
  );
};

export const PatternsCard = ({ patterns, overview, noteDays, totalNoteDays, onSelect, onSelectRange, theme }) => {
  const [tab, setTab] = useState('good');
  const [expanded, setExpanded] = useState(false);
  const { daysWithNotes, firstDate, unclear } = patterns;

  if (noteDays.widerRange !== null) {
    return (
      <ShortPeriodHint
        title={texts.title}
        text={analytics.timeFrame.needsNotes(noteDays.needed, noteDays.count)}
        widerRange={noteDays.widerRange}
        onSelectRange={onSelectRange}
        theme={theme}
      />
    );
  }

  if (!noteDays.isEnough) {
    return (
      <Section title={texts.title} theme={theme}>
        <View style={[styles.progressTrack, { backgroundColor: theme.colors.tertiaryFill }]}>
          <View
            style={[
              styles.progress,
              { backgroundColor: theme.colors.accent, width: `${(totalNoteDays / MIN_DAYS_FOR_EFFECTS) * 100}%` },
            ]}
          />
        </View>
        <Text style={[theme.typography.headline, { color: theme.colors.text }]}>{texts.learningTitle(MIN_DAYS_FOR_EFFECTS - totalNoteDays)}</Text>
        <Text style={[theme.typography.subhead, styles.learningBody, { color: theme.colors.systemGray }]}>{texts.learningBody}</Text>
      </Section>
    );
  }

  const topics = overview[tab];
  const visible = expanded ? topics : topics.slice(0, COLLAPSED_COUNT);

  return (
    <Section
      title={texts.title}
      footer={`${texts.basedOn(daysWithNotes, formatDate(firstDate))} ${texts.disclaimer}`}
      flush
      theme={theme}
    >
      <SegmentedControl
        options={TABS}
        selected={tab}
        onSelect={(key) => {
          setTab(key);
          setExpanded(false);
        }}
        theme={theme}
        style={styles.tabs}
      />
      {topics.length === 0 && (
        <Text style={[theme.typography.subhead, styles.empty, { color: theme.colors.systemGray }]}>
          {tab === 'good' ? texts.noHelps : texts.noDrains}
        </Text>
      )}
      {visible.map((topic, i) => (
        <TopicRow
          key={topic.id}
          emoji={topic.emoji}
          title={topic.label}
          detail={getDetail(topic)}
          note={getNote(topic)}
          isFirst={i === 0}
          onPress={() => onSelect(topic)}
          theme={theme}
        />
      ))}
      {topics.length > COLLAPSED_COUNT && (
        <LinkRow
          label={expanded ? texts.showLess : texts.showAll(topics.length)}
          onPress={() => setExpanded(!expanded)}
          theme={theme}
        />
      )}
      <Unclear topics={unclear} onSelect={onSelect} theme={theme} />
    </Section>
  );
};

const styles = StyleSheet.create({
  tabs: { marginHorizontal: 16, marginTop: 16, marginBottom: 4 },
  empty: { padding: 16 },
  linkRow: { minHeight: 48, justifyContent: 'center', marginLeft: 16, borderTopWidth: StyleSheet.hairlineWidth },
  unclear: { marginLeft: 16, borderTopWidth: StyleSheet.hairlineWidth },
  unclearHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingRight: 16 },
  unclearTitle: { flex: 1 },
  unclearContent: { paddingRight: 16, paddingBottom: 16, gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 16, paddingHorizontal: 12, minHeight: 32, justifyContent: 'center' },
  learningBody: { marginTop: 4 },
  progressTrack: { height: 8, borderRadius: 4, marginBottom: 12, overflow: 'hidden' },
  progress: { height: 8, borderRadius: 4 },
});
