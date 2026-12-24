/**
 * Realistic demo entries with known effects, for trying the app and testing the analysis.
 *
 *   npm run demo-data            writes demo-data.json (120 days up to today)
 *   npm run demo-data -- 30      writes 30 days
 *
 * Import the file in the app under Profile. It replaces entries on the same dates.
 */

// chance per day (workday, weekend) and true effect in rating points
const DEMO_TOPICS = [
  { id: 'sleep_bad', side: 'stress', chance: [0.25, 0.15], energy: -1.6, stress: 0.7, texts: ['bad sleep', 'slept badly', 'only 5 hours of sleep', 'lack of sleep'] },
  { id: 'exercise', side: 'energy', chance: [0.3, 0.35], energy: 1.2, stress: -0.6, texts: ['morning run', 'gym', 'workout', 'yoga'] },
  { id: 'deadline', side: 'stress', chance: [0.3, 0.02], energy: 0, stress: 1.8, texts: ['deadline pressure', 'project deadline', 'time pressure'] },
  { id: 'meetings', side: 'stress', chance: [0.45, 0], energy: -0.8, stress: 0.8, texts: ['too many meetings', 'back to back meetings', 'long calls'] },
  { id: 'nature', side: 'energy', chance: [0.2, 0.55], energy: 0.6, stress: -1.1, texts: ['walk in the park', 'fresh air', 'hike'] },
  { id: 'alcohol', side: 'stress', chance: [0.08, 0.4], energy: 0, stress: 0, nextDayEnergy: -1.4, texts: ['wine in the evening', 'a few beers'] },
  // Mentioned often, but without any real effect. A good analysis must not praise or blame these.
  { id: 'caffeine', side: 'energy', chance: [0.6, 0.55], energy: 0, stress: 0, texts: ['coffee', 'morning coffee', 'espresso'] },
  { id: 'messages', side: 'stress', chance: [0.35, 0.05], energy: 0, stress: 0, texts: ['email overload', 'full inbox', 'slack messages'] },
  { id: 'music', side: 'energy', chance: [0.25, 0.3], energy: 0, stress: 0, texts: ['music', 'listening to music'] },
];

const createRandom = (seed) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const toDateString = (date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

/** @param {number} effectScale 1 = the effects above, 0 = no topic has any effect */
const createDemoEntries = ({ days = 120, endDate = new Date(), seed = 1, effectScale = 1, missing = 0.08 } = {}) => {
  const random = createRandom(seed);
  const noise = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const rating = (value) => Math.max(1, Math.min(10, Math.round(value)));
  const entries = [];
  let carriedEnergy = 0;
  let carriedStress = 0;
  let yesterday = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate() - i);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const today = DEMO_TOPICS.filter((topic) => random() < topic.chance[weekend ? 1 : 0]);
    const sum = (topics, key) => topics.reduce((total, topic) => total + (topic[key] ?? 0), 0) * effectScale;

    carriedEnergy = 0.35 * carriedEnergy + 0.7 * noise();
    carriedStress = 0.35 * carriedStress + 0.7 * noise();
    const energy = 6.2 + (weekend ? 0.4 : 0) + sum(today, 'energy') + sum(yesterday, 'nextDayEnergy') + carriedEnergy;
    const stress = 4 - (weekend ? 0.7 : 0) + sum(today, 'stress') + carriedStress;
    yesterday = today;
    if (random() < missing) continue;

    const texts = (side) =>
      today
        .filter((topic) => topic.side === side)
        .map((topic) => topic.texts[Math.floor(random() * topic.texts.length)])
        .join(', ');
    entries.push({
      date: toDateString(date),
      energyLevels: { morning: rating(energy + 0.5 + 0.5 * noise()), afternoon: rating(energy - 0.6 + 0.5 * noise()), evening: rating(energy + 0.1 + 0.5 * noise()) },
      stressLevels: { morning: rating(stress - 0.3 + 0.5 * noise()), afternoon: rating(stress + 0.7 + 0.5 * noise()), evening: rating(stress - 0.4 + 0.5 * noise()) },
      energySources: texts('energy'),
      stressSources: texts('stress'),
      notes: '',
    });
  }
  return entries;
};

module.exports = { DEMO_TOPICS, createDemoEntries };

if (require.main === module) {
  const days = Number(process.argv[2]) || 120;
  const entries = createDemoEntries({ days });
  require('fs').writeFileSync('demo-data.json', JSON.stringify(entries, null, 2));
  console.log(`Wrote ${entries.length} entries to demo-data.json`);
}
