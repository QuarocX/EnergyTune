import { toDays } from '../insights';
import { checkNoteDays, checkRhythmDays, getDayPoint, getRangeChange, getRhythm, getTrend } from '../trends';
import { createDemoEntries } from '../../../scripts/demoData';

const TODAY = '2026-06-30';
const levels = (value) => ({ morning: value, afternoon: value, evening: value });
const entry = (date, energy, stress) => ({ date, energyLevels: levels(energy), stressLevels: levels(stress) });

describe('getTrend', () => {
  const days = toDays([entry('2026-06-20', 4, 6), entry('2026-06-24', 8, 2), entry('2026-06-27', 5, 5), entry(TODAY, 6, 3)]);

  it('covers every day of the range and leaves gaps empty', () => {
    const { points, bucket } = getTrend(days, 7, TODAY);
    expect(bucket).toBe('day');
    expect(points).toHaveLength(7);
    expect(points[0]).toMatchObject({ date: '2026-06-24', energy: 8 });
    expect(points[1]).toMatchObject({ date: '2026-06-25', energy: null, day: null });
  });

  it('compares with the same length of time before', () => {
    const earlier = toDays([entry('2026-06-18', 3, 5), entry('2026-06-19', 5, 5)]);
    const { averages, change } = getTrend([...earlier, ...days], 7, TODAY);
    expect(averages.energy).toBeCloseTo(19 / 3);
    expect(change.energy).toBeCloseTo(19 / 3 - 4);
  });

  it('does not compare with only one or two earlier days', () => {
    expect(getTrend(days, 7, TODAY).change.energy).toBeNull();
  });

  it('finds the best and hardest day', () => {
    const { bestDay, hardestDay } = getTrend(days, 7, TODAY);
    expect([bestDay.date, hardestDay.date]).toEqual(['2026-06-24', '2026-06-27']);
  });

  it('reads a single part of the day', () => {
    const [day] = toDays([{ ...entry(TODAY, 5, 5), energyLevels: { morning: 9, afternoon: null, evening: 1 } }]);
    expect(getTrend([day], 7, TODAY, 'morning').averages.energy).toBe(9);
    expect(getTrend([day], 7, TODAY, 'afternoon').averages.energy).toBeNull();
  });

  it.each([[90, 'week', 14], [365, 'week', 53], [{ start: '2024-01-15', end: TODAY }, 'month', 30]])(
    'groups the range %p by %s',
    (range, bucket, count) => {
      const trend = getTrend(days, range, TODAY);
      expect([trend.bucket, trend.points.length]).toEqual([bucket, count]);
    }
  );
});

it('getDayPoint reads one day, also for a part of it', () => {
  const days = toDays([{ ...entry(TODAY, 5, 4), energyLevels: { morning: 9, afternoon: null, evening: 1 } }]);
  expect(getDayPoint(days, TODAY)).toMatchObject({ date: TODAY, energy: 5, stress: 4 });
  expect(getDayPoint(days, TODAY, 'morning').energy).toBe(9);
  expect(getDayPoint(days, TODAY, 'afternoon').energy).toBeNull();
  expect(getDayPoint(days, '2026-06-01')).toBeNull();
});

it('getRangeChange compares the chosen range with the time before it', () => {
  const june = (day, energy) => entry(`2026-06-${String(day).padStart(2, '0')}`, energy, 4);
  const days = toDays([1, 2, 3, 4, 5].map((day) => june(day, 4)).concat([6, 7, 8, 9, 10].map((day) => june(day, 7))));
  expect(getRangeChange(days, { start: '2026-06-06', end: '2026-06-10' }, TODAY)).toEqual({ energy: 'up', stress: 'same' });
  expect(getRangeChange(days, 'all', TODAY)).toBeNull();
});

describe('ranges with too few days', () => {
  const demo = (days) =>
    toDays(createDemoEntries({ days, endDate: new Date(2026, 5, 30), missing: 0 }).map((day) => ({ ...day, energySources: 'coffee' })));

  it('offers the shortest longer range that has enough', () => {
    expect(checkNoteDays(demo(120), 7, TODAY)).toEqual({ count: 7, needed: 14, isEnough: false, widerRange: 90 });
    expect(checkRhythmDays(demo(120), { start: '2026-06-01', end: '2026-06-03' }, TODAY)).toMatchObject({ count: 3, widerRange: 90 });
  });

  it('looks further back when the last months are empty', () => {
    const old = demo(120).filter((day) => day.date < '2026-04-01');
    expect(checkNoteDays(old, 90, TODAY)).toMatchObject({ count: 0, widerRange: 365 });
  });

  it('offers nothing when all entries together are too few, or the range is long enough', () => {
    expect(checkNoteDays(demo(10), 7, TODAY)).toMatchObject({ isEnough: false, widerRange: null });
    expect(checkNoteDays(demo(120), 30, TODAY)).toMatchObject({ isEnough: true, widerRange: null });
  });

  it('counts only days with notes for effects', () => {
    const withoutNotes = demo(20).map((day) => ({ ...day, energySources: '', stressSources: ' ' }));
    expect(checkNoteDays(withoutNotes, 'all', TODAY).count).toBe(0);
    expect(checkRhythmDays(withoutNotes, 'all', TODAY).isEnough).toBe(true);
  });
});

describe('getRhythm', () => {
  it('uses only the chosen range', () => {
    const june = (day, energy) => entry(`2026-06-${String(day).padStart(2, '0')}`, energy, 4);
    const days = toDays(Array.from({ length: 20 }, (_, i) => june(i + 1, i < 10 ? 3 : 8)));
    const { periods } = getRhythm(days, { start: '2026-06-01', end: '2026-06-10' }, TODAY);
    expect(periods[0].energy).toBe(3);
  });

  it('needs a week of entries', () => {
    expect(getRhythm(toDays(createDemoEntries({ days: 5, endDate: new Date(2026, 5, 30) })), 90, TODAY)).toBeNull();
  });

  it('names a weekday only when it clearly stands out', () => {
    const build = (mondayEnergy) =>
      toDays(
        Array.from({ length: 56 }, (_, i) => {
          const date = new Date(2026, 5, 30 - i);
          const wobble = (i % 3) - 1;
          const energy = (date.getDay() === 1 ? mondayEnergy : 6) + wobble;
          return entry(`2026-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`, energy, 4);
        })
      );
    expect(getRhythm(build(3), 90, TODAY).hardestWeekday).toBe(1);
    expect(getRhythm(build(6), 90, TODAY).hardestWeekday).toBeNull();
  });
});
