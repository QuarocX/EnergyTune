import { extractTopics } from '../topics';

const topicsOf = (energySources, stressSources = '') =>
  extractTopics([{ date: '2026-01-01', energySources, stressSources }]).map((topic) => topic.id);

describe('extractTopics', () => {
  it.each([
    ['Good sleep, morning run', ['sleep_good', 'exercise']],
    ['coffee and a walk', ['caffeine', 'nature']],
    ['gut geschlafen; Spaziergang\nKaffee', ['sleep_good', 'nature', 'caffeine']],
    ['Coffee/Tea', ['caffeine']],
    ['8 hours of sleep', ['sleep_good']],
    ['', []],
  ])('splits "%s"', (text, expected) => {
    expect(topicsOf(text)).toEqual(expected);
  });

  it.each([
    ['Good sleep', 'lack of sleep'],
    ['gym', 'no gym today'],
    ['healthy lunch', 'skipped lunch'],
    ['deep work', 'workout'],
    ['meditation', 'difficult conversations'],
  ])('keeps "%s" apart from "%s"', (first, second) => {
    expect(topicsOf(first)).not.toEqual(topicsOf(second));
  });

  it('reads a bare "sleep" by the field it was typed in', () => {
    expect(topicsOf('sleep')).toEqual(['sleep_good']);
    expect(topicsOf('', 'sleep')).toEqual(['sleep_bad']);
  });

  it('groups spelling variants of the user’s own words', () => {
    const topics = extractTopics([
      { date: '2026-01-01', energySources: 'Playing chess' },
      { date: '2026-01-02', energySources: 'played ches' },
      { date: '2026-01-03', energySources: 'Knitting' },
    ]);
    expect(topics.map((topic) => [topic.label, topic.mentions.length])).toEqual([['Playing chess', 2], ['Knitting', 1]]);
  });
});
