/**
 * Turns free text like "bad sleep, 3 meetings" into topics.
 *
 * Common topics come from the list below (English and German). Anything else becomes
 * the user's own topic, and spelling variants of it are grouped together.
 */

// Words that flip the meaning: "no exercise" must never count as "Exercise".
const NEGATED = /\b(no|not|without|lack of|lacking|skipp?ed|missed|missing|cancell?ed|didn'?t|couldn'?t|too little|not enough|kein\w*|ohne|nicht|zu wenig|ausgefallen)\b/;

const SLEEP = /\b(a?sle(ep|pt)\w*|(good|great|bad|terrible|awful|rough|short|restless|long|early|all|every) night|(well|un)[- ]?rested|insomnia|nightmares?|tossed and turned|kept me (awake|up)|woke up|up since [1-5] ?(am)?|\w*schlaf\w*|geschlafen|ausgeruht|(gute|schlechte|kurze|unruhige) nacht)\b/;
const SLEEP_BAD = /\b(bad\w*|poor\w*|lack|little|less|insomnia|terrible|awful|rough|broken|restless|unrested|interrupted|short|late|woke|awake|kept me up|up since|nightmares?|tossed|barely|hardly|only|tired|schlecht\w*|wenig\w*|kaum|unruhig\w*|kurz\w*|schlaflos\w*|schlafmangel|[1-5] ?(h|hrs?|hours?|std|stunden))\b/;
const SLEEP_GOOD = /\b(good|great|well|better|deep|long|enough|solid|full|early|through|like a baby|rested|ausgeschlafen|ausgeruht|gut\w*|viel|ausreichend|tief\w*|[7-9] ?(h|hrs?|hours?|std|stunden))\b/;

// Order matters: the first match wins, so specific topics come before general ones.
const TOPICS = [
  ['focus', 'Focused work', '🎯', /\b(no|without) (distractions?|interruptions?)\b/],
  ['conflict', 'Conflict', '⚡️', /\b(conflicts?|argu(ment|ments|ed|ing)|fight\w*|fought|quarrel\w*|disagree\w*|tensions?|row with|drama|difficult (conversation|talk)s?|streit\w*|konflikt\w*|diskussion\w*)\b/],
  ['nap', 'Nap', '😌', /\b(nap|napped|power ?nap|mittagsschlaf|nickerchen)\b/],
  ['money', 'Money', '💶', /\b(money|financ\w*|bills?|invoices?|tax(es)?|rent|mortgage|loan|debts?|budget|expenses?|geld\w*|finanz\w*|steuer\w*|rechnung\w*|miete)\b/],
  ['health', 'Feeling unwell', '🤒', /\b(sick\w*|ill|illness|headaches?|migraine\w*|pain\w*|(bad |a |caught (a )?)?cold|flu|fever|cough\w*|sore (throat|back|neck)|\w*ache|injur\w*|nausea|health (worries|issues?|problems?|concerns?)|allerg\w*|krank\w*|kopfschmerz\w*|\w*schmerz\w*|erkalt\w*|fieber)\b/],
  ['commute', 'Commute', '🚗', /\b(traffic|commut\w*|trains?|bus|subway|roadworks?|motorway|delays?|delayed|stau|pendel\w*|bahn|zug|verspatung\w*)\b/],
  ['family', 'Family', '🏡', /\b(family|kids?|child(ren)?|son|daughter|parents?|mum|mom|dad|mother|father|grand\w+|brother|sister|aunt|uncle|cousins?|loved ones|famili\w*|kind(er|ern)?|sohn|tochter|eltern|mama|papa|mutter|vater)\b/],
  ['partner', 'Partner', '❤️', /\b(partner\w*|wife|husband|girlfriend|boyfriend|spouse|date night|freundin|ehe\w+)\b/],
  ['friends', 'Time with friends', '👋', /\b(friends?|freunde\w*|social\w*|party|(coffee|lunch|dinner|drinks?|brunch|beers?) with|caught up with|catch(ing)? up with|hanging out|game night|board ?games?|(kaffee|essen|mittagessen|abendessen|bier) mit|getroffen)\b/, /\bsocial media\b/],
  ['deadline', 'Deadlines', '⏰', /\b(deadlines?|time pressure|due (date|today|tomorrow)|no time|out of time|running late|rush\w*|due (on )?(mon|tues|wednes|thurs|fri|satur|sun)day|last minute|zeitdruck|abgabe\w*|termindruck|keine zeit)\b/],
  ['meetings', 'Meetings', '👥', /\b(meetings?|calls?|video ?calls?|zoom|all[- ]hands|1:1s?|one on ones?|back to back|stand-?ups?|presentations?|workshops?|besprechung\w*|termine?|telefonat\w*)\b/],
  ['messages', 'Emails and messages', '📨', /\b(e-?mails?|mails?|inbox|slack|teams (messages?|chat)|messages|notifications|pings?|nachrichten|postfach)\b/],
  ['interruptions', 'Interruptions', '🔀', /\b(interrupt\w*|context[- ]?switch\w*|distract\w*|multi-?task\w*|unterbrech\w*|ablenk\w*)\b/],
  ['tech', 'Technical problems', '🛠️', /\b(tech(nical|nology)? (issues?|problems?)|bugs?|outages?|incidents?|production issue|(computer|laptop|server|software|wifi|internet) \w*|technische \w+|absturz)\b/],
  ['achievement', 'Getting things done', '✅', /\b(finish\w*|complet\w*|accomplish\w*|achiev\w*|shipped|delivered|success\w*|progress|positive feedback|praise|goals?|promot(ed|ion)|to-?do( list)?|milestone|geschafft|erledigt|abgeschlossen|erfolg\w*|fortschritt\w*|lob)\b/],
  ['focus', 'Focused work', '🎯', /\b(deep work|flow|in the zone|focus\w*|concentrat\w*|cod(ed|ing)|programming|problem solving|fokus\w*|konzentrier\w*|programmier\w*)\b/],
  ['meditation', 'Meditation', '🧘', /\b(meditat\w*|mindful\w*|breath\w*|headspace|meditier\w*|achtsam\w*|atem\w*)\b/],
  ['exercise', 'Exercise', '🏃', /\b(exercis\w*|work ?outs?|work(ed|ing) out|gym|runs?|running|ran|jog\w*|crossfit|spinning|weights?|weight ?lifting|squash|badminton|basketball|volleyball|bouldering|danc\w+|yoga|pilates|bik(e|ed|ing)|cycl\w+|swim\w*|swam|sports?|stretching|training|climb\w*|tennis|football|soccer|sport\w*|laufen|gelaufen|joggen|fitness\w*|radfahren|radtour|schwimmen)\b/, /\brunning (late|out)\b/],
  ['nature', 'Fresh air and walks', '🌳', /\b(nature|fresh air|walk\w*|stroll\w*|balcony|lake|mountains?|river|hik(e|ed|ing)|outdoors?|outside|park|garden\w*|forest|sea|beach|sun(ny|shine|light)?|natur|frische luft|spazier\w*|wander\w*|draussen|wald|sonne\w*)\b/],
  ['music', 'Music', '🎵', /\b(music|concert|guitar|piano|singing|musik|konzert)\b/],
  ['learning', 'Learning', '📚', /\b(learn\w*|study\w*|stud(ied|ies)|course|reading|read|books?|lernen|gelernt|lesen|gelesen|buch|kurs)\b/],
  ['creative', 'Creative time', '🎨', /\b(creativ\w*|draw\w*|paint\w*|writing|photograph\w*|crafts?|kreativ\w*|malen|zeichnen)\b/],
  ['alcohol', 'Alcohol', '🍷', /\b(alcohol|wine|beers?|drinks|drinking|hangover|hungover|alkohol|wein|bier|kater)\b/],
  ['caffeine', 'Coffee and tea', '☕️', /\b(coffee|espresso|latte|cappuccino|flat white|caffeine|tea|matcha|kaffee|tee)\b/],
  ['food_bad', 'Unhealthy or skipped meals', '🍔', /\b(junk|fast ?food|heavy (meal|lunch|dinner)|overate|sugar\w*|sweets|skipped (breakfast|lunch|dinner|meals?)|(no|kein) (breakfast|lunch|dinner|food|fruhstuck|mittagessen)|hungry|ungesund\w*|sussigkeiten|hunger)\b/],
  ['food', 'Good food', '🥗', /\b(food|breakfast|lunch|dinner|meals?|cook\w*|eating|hydrat\w*|water|essen|fruhstuck|gekocht|kochen)\b/],
  ['household', 'Household', '🧺', /\b(household|chores?|clean\w*|laundry|errands?|groceries|shopping|haushalt\w*|putzen|wasche|einkauf\w*)\b/],
  ['worry', 'Worries', '💭', /\b(worr(y|ied|ies|ying)|anxi\w+|overthink\w*|thinking about|rumina\w*|nervous|uncertain\w*|unclear|sorgen?|angst\w*|grubel\w*|unsicher\w*|unklar\w*)\b/],
  ['screen', 'Phone and news', '📱', /\b(social media|phone|scroll\w*|news|screen ?time|instagram|tiktok|handy|bildschirm\w*)\b/],
  ['travel', 'Travel', '🧳', /\b(travel\w*|trip|flight|airport|vacation|holidays?|reise\w*|urlaub|flug)\b/],
  ['rest', 'Rest', '🛋️', /\b(rest|resting|relax\w*|breaks?|time off|day off|bath|sauna|quiet|alone|me time|erhol\w*|entspann\w*|pausen?|frei|ruhe)\b/],
  ['team', 'Working with others', '🤝', /\b(team\w*|collaborat\w*|colleagues?|coworkers?|kolleg\w*|zusammenarbeit)\b/],
  ['workload', 'Workload', '📥', /\b(workload|overtime|swamped|on my plate|working late|worked (until|till|late)|overwork\w*|overload\w*|busy|work|project\w*|boss|customers?|clients?|arbeit\w*|uberstunden|projekt\w*|chef\w*|kund\w*|stress\w*)\b/],
].map(([id, label, emoji, match, unless]) => ({ id, label, emoji, match, unless }));

const SLEEP_TOPICS = {
  good: { id: 'sleep_good', label: 'Good sleep', emoji: '😴' },
  bad: { id: 'sleep_bad', label: 'Poor sleep', emoji: '🥱' },
};

// Negating these is already covered by the topic itself ("no time" is a deadline topic).
const IGNORE_NEGATION = new Set(['deadline', 'food_bad', 'worry', 'health', 'conflict', 'interruptions', 'tech', 'commute', 'focus', 'achievement']);

const normalize = (text) =>
  text
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

/** @param {'energy'|'stress'} side the field the text came from; decides what a bare "sleep" means */
const matchKnownTopic = (phrase, side) => {
  const text = normalize(phrase);
  if (SLEEP.test(text)) {
    const bad = SLEEP_BAD.test(text) || NEGATED.test(text);
    const good = SLEEP_GOOD.test(text);
    if (bad || (!good && side === 'stress')) return SLEEP_TOPICS.bad;
    return SLEEP_TOPICS.good;
  }
  const topic = TOPICS.find(({ match, unless }) => match.test(text) && !unless?.test(text));
  if (!topic) return null;
  if (NEGATED.test(text) && !IGNORE_NEGATION.has(topic.id)) {
    return { id: `no_${topic.id}`, label: `No ${topic.label.toLowerCase()}`, emoji: '🚫' };
  }
  return { id: topic.id, label: topic.label, emoji: topic.emoji };
};

const splitPhrases = (text, side) =>
  text
    .split(/[,;\n\r•|/]+|\s[-–+&]\s|\.(?:\s|$)|!/)
    .flatMap((part) => {
      // "coffee and a run" is two topics, "tom and anna" is not
      const halves = part.split(/\s(?:and|und)\s/i);
      const topics = halves.map((half) => matchKnownTopic(half, side)?.id);
      const allDifferent = topics.every(Boolean) && new Set(topics).size === topics.length;
      return halves.length > 1 && allDifferent ? halves : [part];
    })
    .map((part) => part.replace(/^[\s\-–*]+/, '').trim())
    .filter((part) => /\p{L}{2}/u.test(part));

const FILLER = new Set(
  'a an the my our of on in at to for with and or some very really too much many lot lots so big small new more der die das mein meine ein eine und mit viel viele sehr zu im am'.split(' ')
);

const stem = (word) => (word.length > 4 ? word.replace(/(ings?|ies|ed|es|s|en|e)$/, '') : word);

const contentWords = (phrase) => {
  const words = normalize(phrase).match(/[\p{L}\d']+/gu) ?? [];
  const content = words.filter((word) => !FILLER.has(word)).map(stem);
  return content.length > 0 ? content : words;
};

/** True when two words are the same apart from one typo. */
const isSameWord = (a, b) => {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < Math.min(a.length, b.length) - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  return Math.max(a.length, b.length) - start - end <= 1;
};

const isSamePhrase = (a, b) => {
  const shared = a.filter((word) => b.some((other) => isSameWord(word, other))).length;
  return (2 * shared) / (a.length + b.length) >= 0.75;
};

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Finds the topics in each entry.
 * @returns {Array<{id, label, emoji, mentions: Array<{date, side, text}>}>}
 */
export const extractTopics = (entries) => {
  const topics = new Map();
  const ownTopics = [];

  const findOwnTopic = (phrase) => {
    const words = contentWords(phrase);
    let own = ownTopics.find((candidate) => isSamePhrase(candidate.words, words));
    if (!own) {
      own = { id: `own_${words.join('_')}`, label: capitalize(phrase), emoji: '🏷️', words };
      ownTopics.push(own);
    }
    return own;
  };

  for (const entry of entries) {
    for (const [side, text] of [['energy', entry.energySources], ['stress', entry.stressSources]]) {
      if (typeof text !== 'string') continue;
      for (const phrase of splitPhrases(text, side)) {
        const { id, label, emoji } = matchKnownTopic(phrase, side) ?? findOwnTopic(phrase);
        if (!topics.has(id)) topics.set(id, { id, label, emoji, mentions: [] });
        topics.get(id).mentions.push({ date: entry.date, side, text: phrase });
      }
    }
  }
  return [...topics.values()];
};
