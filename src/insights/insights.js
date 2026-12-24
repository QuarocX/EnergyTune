import { parseLocalDate } from '../utils/helpers';
import { estimateEffects } from './model';
import { extractTopics } from './topics';

export const PERIODS = ['morning', 'afternoon', 'evening'];

/** Days with notes needed before effects are shown. */
export const MIN_DAYS_FOR_EFFECTS = 14;

/** With fewer days, every finding stays an "early sign". */
export const MIN_DAYS_FOR_CLEAR = 30;

const MAX_DAYS = 365;
const MIN_TOPIC_DAYS = 4; // with and without the topic
const MAX_TOPICS = 24;
const MAX_NEXT_DAY_TOPICS = 12;
const NEXT_DAY_PRIOR_SCALE = 0.5; // effects that last into the next day are usually smaller

// "Clear" and "early" limits were set with simulated diaries, see __tests__/insights.test.js.
const CLEAR = { certainty: 0.99, effect: 0.4 };
const EARLY = { certainty: 0.95, effect: 0.3 };
const CLEAR_NEXT_DAY = { certainty: 0.99, effect: 0.5 };

const EVIDENCE_ORDER = { clear: 0, early: 1, none: 2 };

const average = (values) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null);

export const averageLevel = (levels) => average(PERIODS.map((period) => levels?.[period]).filter((value) => value > 0));

const toDayNumber = (date) => {
  const local = parseLocalDate(date);
  return Math.round(Date.UTC(local.getFullYear(), local.getMonth(), local.getDate()) / 86400000);
};

/** Entries as chart- and model-ready days, oldest first. */
export const toDays = (entries) =>
  entries
    .filter((entry) => entry?.date)
    .map((entry) => ({
      date: entry.date,
      dayNumber: toDayNumber(entry.date),
      weekday: parseLocalDate(entry.date).getDay(),
      energy: averageLevel(entry.energyLevels),
      stress: averageLevel(entry.stressLevels),
      energyLevels: entry.energyLevels ?? {},
      stressLevels: entry.stressLevels ?? {},
      energySources: entry.energySources ?? '',
      stressSources: entry.stressSources ?? '',
    }))
    .filter((day) => day.energy !== null || day.stress !== null || day.energySources.trim() || day.stressSources.trim())
    .sort((a, b) => a.dayNumber - b.dayNumber);

/** Topics that nearly always appear on the same days cannot be told apart, so show them as one. */
const mergeInseparable = (topics) => {
  const merged = [];
  for (const topic of topics) {
    const twin = merged.find((other) => {
      const shared = [...topic.dates].filter((date) => other.dates.has(date)).length;
      return shared / (topic.dates.size + other.dates.size - shared) >= 0.8;
    });
    if (twin) {
      twin.label = `${twin.label} + ${topic.label.toLowerCase()}`;
      twin.mentions = [...twin.mentions, ...topic.mentions];
      twin.parts.push(topic.id);
      topic.dates.forEach((date) => twin.dates.add(date));
    } else {
      merged.push({ ...topic, parts: [topic.id], dates: new Set(topic.dates) });
    }
  }
  return merged;
};

const passes = (result, limit) => result.certainty >= limit.certainty && Math.abs(result.effect) >= limit.effect;

const getEvidence = (result, dayCount) => {
  if (!result) return 'none';
  if (dayCount >= MIN_DAYS_FOR_CLEAR && passes(result, CLEAR)) return 'clear';
  return passes(result, EARLY) ? 'early' : 'none';
};

/**
 * Same-day and next-day effects on one rating, estimated together. Looking at them separately
 * would, for example, make evenings with alcohol look good only because the day after is bad.
 */
const estimateFor = (outcome, days, topics) => {
  const byNumber = new Map(days.map((day) => [day.dayNumber, day]));
  const usable = days.filter((day) => day[outcome] !== null);
  const results = { sameDay: new Map(), nextDay: new Map() };
  if (usable.length < MIN_DAYS_FOR_EFFECTS) return results;

  const isSameDay = (topic, day) => topic.dates.has(day.date);
  const isDayAfter = (topic, day) => topic.dates.has(byNumber.get(day.dayNumber - 1)?.date);
  const hasEnoughDays = (applies) => (topic) => {
    const count = usable.filter((day) => applies(topic, day)).length;
    return count >= MIN_TOPIC_DAYS && usable.length - count >= MIN_TOPIC_DAYS;
  };
  const columns = [
    ...topics.filter(hasEnoughDays(isSameDay)).map((topic) => ({ topic, applies: isSameDay, target: 'sameDay' })),
    ...topics
      .filter(hasEnoughDays(isDayAfter))
      .slice(0, MAX_NEXT_DAY_TOPICS)
      .map((topic) => ({ topic, applies: isDayAfter, target: 'nextDay' })),
  ];

  const first = usable[0].dayNumber;
  const length = usable[usable.length - 1].dayNumber - first || 1;
  const effects = estimateEffects({
    ratings: usable.map((day) => day[outcome]),
    dayNumbers: usable.map((day) => day.dayNumber),
    covariates: usable.map((day) => [day.weekday === 0 || day.weekday === 6 ? 1 : 0, (day.dayNumber - first) / length - 0.5]),
    topics: usable.map((day) => columns.map(({ topic, applies }) => (applies(topic, day) ? 1 : 0))),
    priorScales: columns.map(({ target }) => (target === 'nextDay' ? NEXT_DAY_PRIOR_SCALE : 1)),
  });

  columns.forEach(({ topic, applies, target }, i) => {
    results[target].set(topic.id, {
      ...effects[i],
      averageWith: average(usable.filter((day) => applies(topic, day)).map((day) => day[outcome])),
      averageWithout: average(usable.filter((day) => !applies(topic, day)).map((day) => day[outcome])),
    });
  });
  return results;
};

/**
 * What goes together with better and harder days.
 * @returns {{ daysWithNotes, daysNeeded, firstDate, helps, drains, unclear, nextDay }}
 */
export const findPatterns = (entries) => {
  const allDays = toDays(entries);
  const lastDay = allDays[allDays.length - 1]?.dayNumber ?? 0;
  // Days without any notes say nothing about topics, so they are not counted as "without"
  const days = allDays.filter(
    (day) => day.dayNumber > lastDay - MAX_DAYS && (day.energySources.trim() || day.stressSources.trim())
  );
  const summary = {
    daysWithNotes: days.length,
    daysNeeded: Math.max(0, MIN_DAYS_FOR_EFFECTS - days.length),
    firstDate: days[0]?.date ?? null,
  };

  const topics = mergeInseparable(
    extractTopics(days)
      .map((topic) => ({ ...topic, dates: new Set(topic.mentions.map((mention) => mention.date)) }))
      .sort((a, b) => b.dates.size - a.dates.size || a.label.localeCompare(b.label))
      .slice(0, MAX_TOPICS)
  );

  const energy = estimateFor('energy', days, topics);
  const stress = estimateFor('stress', days, topics);

  const results = topics.map(({ dates, ...topic }) => {
    const effects = { energy: energy.sameDay.get(topic.id) ?? null, stress: stress.sameDay.get(topic.id) ?? null };
    const energyEvidence = getEvidence(effects.energy, days.length);
    const stressEvidence = getEvidence(effects.stress, days.length);
    return {
      ...topic,
      ...effects,
      dates: [...dates].sort().reverse(),
      dayCount: dates.size,
      energyEvidence,
      stressEvidence,
      evidence: [energyEvidence, stressEvidence].sort((a, b) => EVIDENCE_ORDER[a] - EVIDENCE_ORDER[b])[0],
      // Positive when the topic goes with a better day: more energy, less stress
      benefit:
        (energyEvidence === 'none' ? 0 : effects.energy.effect) - (stressEvidence === 'none' ? 0 : effects.stress.effect),
    };
  });

  const strongestFirst = (a, b) =>
    EVIDENCE_ORDER[a.evidence] - EVIDENCE_ORDER[b.evidence] || Math.abs(b.benefit) - Math.abs(a.benefit);
  const found = results.filter((topic) => topic.evidence !== 'none').sort(strongestFirst);

  const nextDay = results
    .flatMap((topic) => [
      { topic, outcome: 'energy', result: energy.nextDay.get(topic.id) },
      { topic, outcome: 'stress', result: stress.nextDay.get(topic.id) },
    ])
    .filter(({ result }) => result && passes(result, CLEAR_NEXT_DAY))
    .map(({ topic, outcome, result }) => ({ id: topic.id, label: topic.label, emoji: topic.emoji, topic, outcome, ...result }))
    .sort((a, b) => Math.abs(b.effect) - Math.abs(a.effect));

  return {
    ...summary,
    helps: found.filter((topic) => topic.benefit > 0),
    drains: found.filter((topic) => topic.benefit <= 0),
    unclear: results.filter(
      (topic) => topic.evidence === 'none' && topic.dayCount >= 2 && !nextDay.some(({ id }) => id === topic.id)
    ),
    nextDay,
  };
};

/** The most mentioned topics in one field, for the weekly summary. */
export const findTopSources = (entries, side, limit = 3) =>
  extractTopics(entries)
    .map((topic) => ({
      id: topic.id,
      label: topic.label,
      emoji: topic.emoji,
      dates: [...new Set(topic.mentions.filter((mention) => mention.side === side).map((mention) => mention.date))],
    }))
    .filter((topic) => topic.dates.length > 0)
    .map((topic) => ({ ...topic, count: topic.dates.length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
