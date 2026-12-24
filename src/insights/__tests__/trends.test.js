import { toDays } from '../insights';
import { getRhythm, getTrend, getWeekAround } from '../trends';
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

it('getWeekAround does not run past today', () => {
  expect(getWeekAround('2026-06-29', TODAY)).toEqual({ start: '2026-06-24', end: TODAY });
  expect(getWeekAround('2026-06-10', TODAY)).toEqual({ start: '2026-06-07', end: '2026-06-13' });
});

describe('getRhythm', () => {
  it('needs a week of entries', () => {
    expect(getRhythm(toDays(createDemoEntries({ days: 5, endDate: new Date(2026, 5, 30) })), TODAY)).toBeNull();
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
    expect(getRhythm(build(3), TODAY).hardestWeekday).toBe(1);
    expect(getRhythm(build(6), TODAY).hardestWeekday).toBeNull();
  });
});
