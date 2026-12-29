import { findPatterns } from '../insights';
import { getOverview } from '../overview';
import { getRangeChange } from '../trends';
import { createDemoEntries } from '../../../scripts/demoData';

const endDate = new Date(2026, 5, 30);
const ids = (topics) => topics.map((topic) => topic.id);

const makeTopic = (id, effect, extra = {}) => ({
  id,
  label: id,
  parts: [id],
  evidence: 'clear',
  energyEvidence: 'clear',
  stressEvidence: 'none',
  energy: { effect },
  ...extra,
});

const overviewOf = (patterns) => getOverview({ helps: [], drains: [], nextDay: [], daysWithNotes: 60, ...patterns });

describe('getOverview', () => {
  it('suggests a few things that match the real effects', () => {
    const { good, hard, suggestions } = getOverview(findPatterns(createDemoEntries({ days: 120, endDate })));
    expect(suggestions).toHaveLength(3);
    expect(ids(good)).toEqual(expect.arrayContaining(['exercise', 'nature']));
    expect(ids(hard)).toEqual(expect.arrayContaining(['sleep_bad', 'alcohol']));
    ['caffeine', 'messages', 'music'].forEach((id) => expect(ids(suggestions)).not.toContain(id));
  });

  it('suggests nothing without findings', () => {
    expect(getOverview(findPatterns([]))).toEqual({ good: [], hard: [], suggestions: [] });
  });

  it('never suggests more of something without a sensible advice', () => {
    const { good, suggestions } = overviewOf({ helps: [makeTopic('alcohol', 1)] });
    expect(ids(good)).toEqual(['alcohol']);
    expect(suggestions).toEqual([]);
  });

  it('does not suggest what feels good but costs energy the day after', () => {
    const friends = makeTopic('friends', 1);
    const nextDay = [{ id: 'friends', outcome: 'energy', effect: -1, topic: friends }];
    expect(overviewOf({ helps: [friends], nextDay }).suggestions).toEqual([]);
  });

  it('gives the same advice only once when a topic and its absence are both found', () => {
    const { suggestions } = overviewOf({ helps: [makeTopic('exercise', 1)], drains: [makeTopic('no_exercise', -1)] });
    expect(suggestions.map(({ advice }) => advice.text)).toEqual(['Plan your next workout']);
  });

  it("uses the user's own words, but gives no advice for topics that cannot be told apart", () => {
    const { suggestions } = overviewOf({
      helps: [makeTopic('own_chess', 1, { label: 'Chess' })],
      drains: [makeTopic('deadline', -1, { parts: ['deadline', 'commute'] })],
    });
    expect(suggestions.map(({ advice }) => advice.text)).toEqual(['Make room for “Chess”']);
  });

  it('calls next-day effects an early sign in the first month', () => {
    const topic = makeTopic('alcohol', 0, { evidence: 'none', energyEvidence: 'none' });
    const nextDay = [{ id: 'alcohol', outcome: 'energy', effect: -1, topic }];
    expect(overviewOf({ nextDay, daysWithNotes: 20 }).hard[0].evidence).toBe('early');
    expect(overviewOf({ nextDay }).hard[0].evidence).toBe('clear');
  });
});

describe('getRangeChange', () => {
  const makeDays = (count, energyOf) =>
    Array.from({ length: count }, (_, i) => {
      const date = `2026-0${i < 30 ? 5 : 6}-${String((i % 30) + 1).padStart(2, '0')}`;
      return { date, energy: energyOf(i), stress: 4, energyLevels: {}, stressLevels: {} };
    });

  it('compares the last 30 days with the 30 before', () => {
    expect(getRangeChange(makeDays(60, (i) => (i < 30 ? 5 : 7)), 30, '2026-06-30')).toEqual({ energy: 'up', stress: 'same' });
    expect(getRangeChange(makeDays(60, (i) => (i < 30 ? 7 : 5)), 30, '2026-06-30').energy).toBe('down');
  });

  it('says nothing without earlier days', () => {
    expect(getRangeChange(makeDays(60, () => 5).slice(30), 30, '2026-06-30')).toBeNull();
  });
});
