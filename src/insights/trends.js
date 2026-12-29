import { formatDate, parseLocalDate } from '../utils/helpers';
import { hasNotes, MIN_DAYS_FOR_EFFECTS, PERIODS } from './insights';

const MIN_DAYS_TO_COMPARE = 3;
const MIN_RHYTHM_DAYS = 7;

const average = (values) => {
  const present = values.filter((value) => value > 0);
  return present.length ? present.reduce((sum, value) => sum + value, 0) / present.length : null;
};

const addDays = (date, days) => {
  const result = parseLocalDate(date);
  result.setDate(result.getDate() + days);
  return formatDate(result);
};

const countDays = (start, end) => Math.round((parseLocalDate(end) - parseLocalDate(start)) / 86400000) + 1;

/** First and last date of a range such as 7, 'all' or { start, end }. */
export const resolveRange = (range, days, today) => {
  if (typeof range === 'object') return range;
  if (range === 'all') return { start: days[0]?.date ?? today, end: today };
  return { start: addDays(today, 1 - range), end: today };
};

export const daysInRange = (days, range, today) => {
  const { start, end } = resolveRange(range, days, today);
  return days.filter((day) => day.date >= start && day.date <= end);
};

/** The shortest range from three months up with enough days, or null when even all entries are too few. */
const findWiderRange = (days, needed, today) =>
  [90, 365, 'all'].find((range) => daysInRange(days, range, today).length >= needed) ?? null;

/** What to say instead of a finding when a range has too few days: how many there are, and which range has enough. */
const checkDays = (days, range, needed, today) => {
  const count = daysInRange(days, range, today).length;
  return { count, needed, isEnough: count >= needed, widerRange: count >= needed ? null : findWiderRange(days, needed, today) };
};

export const checkRhythmDays = (days, range, today) => checkDays(days, range, MIN_RHYTHM_DAYS, today);

export const checkNoteDays = (days, range, today) => checkDays(days.filter(hasNotes), range, MIN_DAYS_FOR_EFFECTS, today);

/** Rating for the whole day, or for one part of it. */
const valueOf = (day, outcome, period) => (period === 'all' ? day[outcome] : average([day[`${outcome}Levels`][period]]));

/** One logged day as a chart point, for when the chart itself shows weeks or months. */
export const getDayPoint = (days, date, period = 'all') => {
  const day = days.find((other) => other.date === date);
  return day ? { date, energy: valueOf(day, 'energy', period), stress: valueOf(day, 'stress', period), day } : null;
};

const bucketStart = (date, bucket) => {
  if (bucket === 'day') return date;
  const local = parseLocalDate(date);
  if (bucket === 'month') return formatDate(new Date(local.getFullYear(), local.getMonth(), 1));
  return addDays(date, -((local.getDay() + 6) % 7)); // Monday
};

const nextBucket = (date, bucket) => {
  if (bucket === 'day') return addDays(date, 1);
  if (bucket === 'week') return addDays(date, 7);
  const local = parseLocalDate(date);
  return formatDate(new Date(local.getFullYear(), local.getMonth() + 1, 1));
};

/**
 * Chart points plus averages for a range. Buckets without entries stay in as null,
 * so the chart shows gaps as gaps.
 */
export const getTrend = (days, range, today, period = 'all') => {
  const { start, end } = resolveRange(range, days, today);
  const length = countDays(start, end);
  const bucket = length <= 45 ? 'day' : length <= 420 ? 'week' : 'month';
  const inRange = (from, to) => days.filter((day) => day.date >= from && day.date <= to);
  const averagesOf = (list) => ({
    energy: average(list.map((day) => valueOf(day, 'energy', period))),
    stress: average(list.map((day) => valueOf(day, 'stress', period))),
  });

  const current = inRange(start, end);
  const groups = new Map();
  current.forEach((day) => {
    const key = bucketStart(day.date, bucket);
    groups.set(key, [...(groups.get(key) ?? []), day]);
  });
  const points = [];
  for (let date = bucketStart(start, bucket); date <= end; date = nextBucket(date, bucket)) {
    const group = groups.get(date) ?? [];
    points.push({ date, ...averagesOf(group), day: bucket === 'day' ? group[0] ?? null : null });
  }

  const averages = averagesOf(current);
  const earlier = range === 'all' ? [] : inRange(addDays(start, -length), addDays(start, -1));
  const before = averagesOf(earlier.length >= MIN_DAYS_TO_COMPARE ? earlier : []);
  const change = (outcome) =>
    averages[outcome] === null || before[outcome] === null ? null : averages[outcome] - before[outcome];

  const rated = current
    .map((day) => ({ date: day.date, energy: valueOf(day, 'energy', period), stress: valueOf(day, 'stress', period) }))
    .filter((day) => day.energy !== null && day.stress !== null)
    .sort((a, b) => b.energy - b.stress - (a.energy - a.stress));

  return {
    start,
    end,
    bucket,
    points,
    averages,
    change: { energy: change('energy'), stress: change('stress') },
    bestDay: rated.length >= 3 ? rated[0] : null,
    hardestDay: rated.length >= 3 ? rated[rated.length - 1] : null,
  };
};

const MIN_CHANGE = 0.3;

/** How a range compares with the same length of time before: 'up', 'down' or 'same'. Null without enough days. */
export const getRangeChange = (days, range, today) => {
  const { change } = getTrend(days, range, today);
  if (change.energy === null || change.stress === null) return null;
  const direction = (value) => (Math.abs(value) < MIN_CHANGE ? 'same' : value > 0 ? 'up' : 'down');
  return { energy: direction(change.energy), stress: direction(change.stress) };
};

const MIN_WEEKDAY_COUNT = 3;

/** Typical ratings by time of day and weekday, with only those statements the data supports. */
export const getRhythm = (days, range, today) => {
  const current = daysInRange(days, range, today);
  if (current.length < MIN_RHYTHM_DAYS) return null;

  const periods = PERIODS.map((period) => ({
    period,
    energy: average(current.map((day) => day.energyLevels[period])),
    stress: average(current.map((day) => day.stressLevels[period])),
  }));
  const weekdays = [1, 2, 3, 4, 5, 6, 0].map((weekday) => {
    const matching = current.filter((day) => day.weekday === weekday);
    return {
      weekday,
      energy: average(matching.map((day) => day.energy)),
      stress: average(matching.map((day) => day.stress)),
    };
  });

  const byEnergy = periods.filter(({ energy }) => energy !== null).sort((a, b) => b.energy - a.energy);
  const peak =
    byEnergy.length === PERIODS.length && byEnergy[0].energy - byEnergy[1].energy >= 0.3 ? byEnergy[0].period : null;

  return { periods, weekdays, peak, hardestWeekday: findHardestWeekday(current), calmVsStressful: compareCalmAndStressful(current) };
};

/** The weekday with the lowest average, if it differs from the others by more than normal ups and downs. */
const findHardestWeekday = (days) => {
  const scored = days
    .filter((day) => day.energy !== null && day.stress !== null)
    .map((day) => ({ weekday: day.weekday, score: day.energy - day.stress }));
  const candidates = [0, 1, 2, 3, 4, 5, 6].map((weekday) => {
    const own = scored.filter((day) => day.weekday === weekday).map((day) => day.score);
    const others = scored.filter((day) => day.weekday !== weekday).map((day) => day.score);
    if (own.length < MIN_WEEKDAY_COUNT || others.length < MIN_WEEKDAY_COUNT) return { weekday, average: Infinity, z: 0 };
    const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
    const variance = (values) => values.reduce((sum, value) => sum + (value - mean(values)) ** 2, 0) / (values.length - 1);
    const error = Math.sqrt(variance(own) / own.length + variance(others) / others.length);
    return { weekday, average: mean(own), z: error > 0 ? (mean(own) - mean(others)) / error : 0 };
  });
  const hardest = candidates.reduce((lowest, candidate) => (candidate.average < lowest.average ? candidate : lowest));
  return hardest.z < -3 ? hardest.weekday : null; // strict, because seven weekdays are compared
};

/** Average energy on the calmest and the most stressful third of days. */
const compareCalmAndStressful = (days) => {
  const rated = days.filter((day) => day.energy !== null && day.stress !== null).sort((a, b) => a.stress - b.stress);
  if (rated.length < 15) return null;
  const third = Math.floor(rated.length / 3);
  const calm = average(rated.slice(0, third).map((day) => day.energy));
  const stressful = average(rated.slice(-third).map((day) => day.energy));
  return calm - stressful >= 0.7 ? { calm, stressful } : null;
};
