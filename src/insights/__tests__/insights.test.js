import { findPatterns, findTopSources, MIN_DAYS_FOR_EFFECTS } from '../insights';
import { createDemoEntries, DEMO_TOPICS } from '../../../scripts/demoData';

const endDate = new Date(2026, 5, 30);
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1);

/** Every clear finding across many simulated diaries, compared with the effect that was put in. */
const checkDiaries = (options) => {
  let correct = 0;
  let wrong = 0;
  let expected = 0;
  for (const seed of SEEDS) {
    const { helps, drains } = findPatterns(createDemoEntries({ endDate, seed, ...options }));
    for (const topic of DEMO_TOPICS) {
      const found = [...helps, ...drains].find(({ id }) => id === topic.id);
      for (const outcome of ['energy', 'stress']) {
        const truth = topic[outcome] * (options.effectScale ?? 1);
        if (truth !== 0) expected++;
        if (found?.[`${outcome}Evidence`] !== 'clear') continue;
        if (truth !== 0 && Math.sign(truth) === Math.sign(found[outcome].effect)) correct++;
        else wrong++;
      }
    }
  }
  return { recall: correct / expected, falseShare: wrong / (correct + wrong || 1), wrongPerDiary: wrong / SEEDS.length };
};

describe('findPatterns on simulated diaries', () => {
  it('finds the real effects in four months of entries', () => {
    const { recall, falseShare } = checkDiaries({ days: 120 });
    expect(recall).toBeGreaterThan(0.85);
    expect(falseShare).toBeLessThan(0.03);
  });

  it('stays quiet when nothing has an effect', () => {
    expect(checkDiaries({ days: 120, effectScale: 0 }).wrongPerDiary).toBeLessThan(0.05);
  });

  it('finds what carries over into the next day', () => {
    const { nextDay } = findPatterns(createDemoEntries({ days: 120, endDate }));
    expect(nextDay[0]).toMatchObject({ id: 'alcohol', outcome: 'energy' });
    expect(nextDay[0].effect).toBeLessThan(-0.8);
  });

  it('sorts topics into what helps, what drains and what is unclear', () => {
    const { helps, drains, unclear } = findPatterns(createDemoEntries({ days: 120, endDate }));
    const ids = (topics) => topics.map((topic) => topic.id);
    expect(ids(helps)).toEqual(expect.arrayContaining(['exercise', 'nature']));
    expect(ids(drains)).toEqual(expect.arrayContaining(['sleep_bad', 'deadline', 'meetings']));
    expect(ids(unclear)).toContain('caffeine');
  });
});

describe('findPatterns with little data', () => {
  it('asks for more days instead of guessing', () => {
    const result = findPatterns(createDemoEntries({ days: 8, endDate, missing: 0 }));
    expect(result.daysNeeded).toBeGreaterThanOrEqual(MIN_DAYS_FOR_EFFECTS - 8);
    expect([...result.helps, ...result.drains, ...result.nextDay]).toEqual([]);
  });

  it('never calls a finding clear in the first month', () => {
    for (const seed of SEEDS) {
      const { helps, drains } = findPatterns(createDemoEntries({ days: 28, endDate, seed }));
      expect([...helps, ...drains].filter((topic) => topic.evidence === 'clear')).toEqual([]);
    }
  });

  it('handles no entries, missing levels and identical ratings', () => {
    expect(findPatterns([]).daysWithNotes).toBe(0);
    const flat = createDemoEntries({ days: 40, endDate }).map((entry, i) => ({
      ...entry,
      energyLevels: { morning: 5, afternoon: 5, evening: 5 },
      stressLevels: i % 2 ? undefined : { morning: null, afternoon: null, evening: null },
    }));
    expect(findPatterns(flat).helps).toEqual([]);
  });

  it('shows topics that always come together as one', () => {
    const entries = createDemoEntries({ days: 60, endDate }).map((entry, i) => ({
      ...entry,
      energySources: '',
      stressSources: i % 3 === 0 ? 'deadline, traffic' : 'email',
    }));
    const { helps, drains, unclear } = findPatterns(entries);
    expect([...helps, ...drains, ...unclear].map((topic) => topic.label)).toContain('Commute + deadlines');
  });
});

it('findTopSources counts days per field', () => {
  const entries = [
    { date: '2026-01-01', energySources: 'coffee, espresso', stressSources: 'traffic' },
    { date: '2026-01-02', energySources: 'Coffee, run', stressSources: '' },
  ];
  expect(findTopSources(entries, 'energy', 1)).toMatchObject([{ id: 'caffeine', count: 2 }]);
  expect(findTopSources(entries, 'stress')).toMatchObject([{ id: 'commute', count: 1 }]);
});
