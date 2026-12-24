import { analytics } from '../config/texts';
import { MIN_DAYS_FOR_CLEAR } from './insights';

const MAX_SUGGESTIONS = 3;

const OPPOSITE = { more: 'less', less: 'more' };

const isGood = ({ outcome, effect }) => (outcome === 'energy' ? effect > 0 : effect < 0);

/** What to try for a topic, or null when there is nothing sensible to say. */
const getAdvice = (topic, direction) => {
  const find = (id, wanted) => {
    // "No exercise" on harder days means the same as "exercise" on better ones
    if (id.startsWith('no_')) return find(id.slice(3), OPPOSITE[wanted]);
    const key = id.startsWith('own_') ? 'own' : id;
    const text = analytics.advice[wanted][key];
    return text ? { key: `${wanted}_${id}`, text: typeof text === 'function' ? text(topic.label) : text } : null;
  };
  // Topics merged into one cannot be told apart, so advice for only one of them would be a guess
  return topic.parts.length === 1 ? find(topic.id, direction) : null;
};

/** Effects of a topic that have evidence behind them, on the same day and the day after. */
const getEffects = (topic, nextDay) => ({
  sameDay: ['energy', 'stress']
    .filter((outcome) => (topic[`${outcome}Evidence`] ?? 'none') !== 'none')
    .map((outcome) => ({ outcome, effect: topic[outcome].effect })),
  nextDay: nextDay.filter(({ id }) => id === topic.id).map(({ outcome, effect }) => ({ outcome, effect })),
});

/** Only suggests what points one way: a topic that also has a downside is left to the reader. */
const suggest = (topic, direction) => {
  const all = [...topic.effects.sameDay, ...topic.effects.nextDay];
  if (!all.every((effect) => isGood(effect) === (direction === 'more'))) return null;
  return getAdvice(topic, direction);
};

/**
 * Sorts the patterns into two short lists and picks a few things to try.
 * @param {object} patterns result of findPatterns
 * @returns {{ good, hard, suggestions }} lists of topics; suggestions are those with the most useful advice
 */
export const getOverview = (patterns) => {
  const { helps, drains, nextDay, daysWithNotes } = patterns;
  const sameDayIds = new Set([...helps, ...drains].map(({ id }) => id));

  // Topics that are only felt the day after belong in the same lists
  const lateTopics = new Map(
    nextDay.filter(({ id }) => !sameDayIds.has(id)).map((item) => [item.id, item])
  );
  const late = [...lateTopics.values()].map((item) => ({
    ...item.topic,
    evidence: daysWithNotes >= MIN_DAYS_FOR_CLEAR ? 'clear' : 'early',
    good: isGood(item),
  }));

  const prepare = (topics, direction) =>
    topics
      .map((topic) => ({ ...topic, effects: getEffects(topic, nextDay) }))
      .map((topic) => ({ ...topic, advice: suggest(topic, direction) }))
      .sort((a, b) => (a.evidence === 'clear' ? 0 : 1) - (b.evidence === 'clear' ? 0 : 1));
  const good = prepare([...helps, ...late.filter((topic) => topic.good)], 'more');
  const hard = prepare([...drains, ...late.filter((topic) => !topic.good)], 'less');

  // Alternate between both lists, so there is something to add and something to ease
  const [goodAdvice, hardAdvice] = [good, hard].map((topics) => topics.filter((topic) => topic.advice));
  const suggestions = [];
  for (let i = 0; i < Math.max(goodAdvice.length, hardAdvice.length); i++) {
    for (const topic of [hardAdvice[i], goodAdvice[i]]) {
      if (topic && !suggestions.some(({ advice }) => advice.key === topic.advice.key)) suggestions.push(topic);
    }
  }
  return { good, hard, suggestions: suggestions.slice(0, MAX_SUGGESTIONS) };
};
