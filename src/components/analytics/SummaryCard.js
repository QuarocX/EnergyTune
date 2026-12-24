import React, { useMemo } from 'react';
import { Text } from 'react-native';
import { analytics } from '../../config/texts';
import { getRecentChange } from '../../insights/trends';
import { getTodayString } from '../../utils/helpers';
import { Section } from './Section';
import { TopicRow } from './TopicRow';

const texts = analytics.summary;

const describe = (effects) => effects.map(({ outcome, effect }) => texts.effect(outcome, effect)).join(', ');

/** Why something is suggested, in one line. */
const getReason = ({ label, effects, evidence }) => {
  const reason =
    effects.sameDay.length > 0
      ? texts.sameDay(label, describe(effects.sameDay))
      : texts.nextDay(label, describe(effects.nextDay));
  return evidence === 'early' ? `${reason} · ${analytics.patterns.early}` : reason;
};

/** The short answer: how things are going and what to try next. */
export const SummaryCard = ({ days, patterns, suggestions, onSelect, theme }) => {
  const change = useMemo(() => getRecentChange(days, getTodayString()), [days]);
  const changeText = change && texts.change[change.energy][change.stress];
  // While there are too few notes, the patterns section explains what is missing
  if (patterns.daysNeeded > 0) return null;

  return (
    <Section
      title={texts.title}
      subtitle={changeText}
      footer={suggestions.length > 0 ? texts.footer : null}
      flush={suggestions.length > 0}
      theme={theme}
    >
      {suggestions.map((topic, i) => (
        <TopicRow
          key={topic.id}
          emoji={topic.emoji}
          title={topic.advice.text}
          detail={getReason(topic)}
          isFirst={i === 0}
          onPress={() => onSelect(topic)}
          theme={theme}
        />
      ))}
      {suggestions.length === 0 && (
        <Text style={[theme.typography.subhead, { color: theme.colors.text }]}>{texts.nothingYet}</Text>
      )}
    </Section>
  );
};

