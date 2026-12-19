/* One word, described by hand. Closeness runs from 0 (far) to 1 (near). */
window.LEX = {
  word: 'introspection',
  ipa: '/ˌɪn.trəˈspɛk.ʃən/',
  pos: 'noun',
  senses: [
    'The act of looking inward: examining your own thoughts, feelings and motives.',
    'In psychology, observing and reporting your own conscious experience as a method of study.'
  ],
  example: 'After the match came a long night of introspection.',
  origin: 'Late 17th century, from Latin introspicere, ‘to look into’: intro-, ‘inward’, and specere, ‘to look’.',
  morphemes: [
    { id: 'intro', a: 0, b: 4, kind: 'prefix', label: 'intro-', gloss: 'inward, within' },
    { id: 'spect', a: 5, b: 9, kind: 'root', label: 'spect', gloss: 'to look' },
    { id: 'ion', a: 10, b: 12, kind: 'suffix', label: '-ion', gloss: 'the act or state of' }
  ],
  syllables: [
    { a: 0, b: 1, ipa: 'ˌɪn', stress: 2 },
    { a: 2, b: 4, ipa: 'trə', stress: 0 },
    { a: 5, b: 8, ipa: 'ˈspɛk', stress: 1 },
    { a: 9, b: 12, ipa: 'ʃən', stress: 0 }
  ],
  families: {
    intro: [
      ['introduce', 'to lead in; to bring something in for the first time'],
      ['introit', 'a chant sung as the priest enters'],
      ['introject', 'to take another’s attitudes into yourself'],
      ['introversion', 'the habit of turning attention inward'],
      ['introvert', 'a person whose energy turns inward']
    ],
    spect: [
      ['aspect', 'how a thing looks from one side'],
      ['auspice', 'an omen, first read by watching birds'],
      ['circumspect', 'looking around before acting; wary'],
      ['despise', 'to look down on'],
      ['expect', 'to look out for; to regard as likely'],
      ['inspect', 'to look at closely'],
      ['perspective', 'a way of seeing through and across'],
      ['prospect', 'a view ahead; a likely future'],
      ['respect', 'regard, at first a looking back'],
      ['retrospect', 'a look back at the past'],
      ['species', 'a kind, first meaning outward look'],
      ['specimen', 'a thing kept to be looked at'],
      ['spectacle', 'something made to be seen'],
      ['spectator', 'a person who watches'],
      ['spectre', 'an apparition; a thing seen'],
      ['spectrum', 'a band of images or colours'],
      ['speculate', 'to look out from a height; to guess'],
      ['suspect', 'to look at from below; to mistrust']
    ],
    ion: [
      ['circumspection', 'the act of looking around first'],
      ['inspection', 'the act of looking closely'],
      ['prospection', 'the act of looking ahead'],
      ['reflection', 'the act of bending thought back'],
      ['retrospection', 'the act of looking back']
    ],
    ive: [
      ['active', 'tending to act'],
      ['creative', 'tending to make'],
      ['reflective', 'tending to think back'],
      ['secretive', 'tending to keep things hidden'],
      ['talkative', 'tending to talk']
    ],
    ly: [
      ['closely', 'in a close way'],
      ['inwardly', 'in an inward way'],
      ['quietly', 'in a quiet way'],
      ['slowly', 'in a slow way'],
      ['thoughtfully', 'in a thoughtful way']
    ],
    ness: [
      ['awareness', 'the state of being aware'],
      ['inwardness', 'the state of being turned inward'],
      ['quietness', 'the state of being quiet'],
      ['thoughtfulness', 'the state of being thoughtful'],
      ['wariness', 'the state of being wary']
    ],
    stem: [
      ['introspect', 'verb: to examine your own mind'],
      ['introspective', 'adjective: given to looking inward'],
      ['introspectively', 'adverb: in an inward-looking way'],
      ['introspectiveness', 'noun: the quality of being inward-looking'],
      ['introspectionist', 'noun: a psychologist who studies by introspection']
    ],
    sound: [
      ['inspection', 'ends on the same -spection'],
      ['reflection', 'rhymes on -ection'],
      ['direction', 'rhymes on -ection'],
      ['objection', 'rhymes on -ection'],
      ['perfection', 'rhymes on -ection'],
      ['selection', 'rhymes on -ection']
    ]
  },
  synonyms: [
    ['self-examination', 0.96, 'close study of your own conduct and motives'],
    ['self-reflection', 0.93, 'thinking carefully about yourself'],
    ['soul-searching', 0.88, 'hard, honest questioning of yourself'],
    ['reflection', 0.8, 'serious thought or consideration'],
    ['contemplation', 0.7, 'long, quiet attention'],
    ['rumination', 0.64, 'turning a thought over and over'],
    ['meditation', 0.58, 'disciplined stillness of mind'],
    ['brooding', 0.5, 'dark, persistent thinking'],
    ['musing', 0.45, 'idle, wandering thought'],
    ['thought', 0.32, 'the act of thinking at all']
  ],
  antonyms: [
    ['extrospection', 0.96, 'observing the world outside yourself'],
    ['extroversion', 0.88, 'turning attention and energy outward'],
    ['outwardness', 0.82, 'concern with external things'],
    ['obliviousness', 0.68, 'not noticing at all'],
    ['thoughtlessness', 0.62, 'acting without thinking'],
    ['heedlessness', 0.56, 'careless inattention'],
    ['impulsiveness', 0.48, 'acting on sudden urges'],
    ['distraction', 0.42, 'attention pulled elsewhere'],
    ['superficiality', 0.36, 'staying on the surface']
  ],
  /* the forms, shortest first; ring is the order they take round the ring of forms, from the top */
  ring: [1, 0, 2, 3, 4],
  shown: { syn: 7, ant: 3 },
  roles: [
    { role: 'Verb', w: 'introspect', end: '', gloss: 'to examine your own thoughts and feelings', ex: 'She rarely stops to introspect.' },
    { role: 'Noun', w: 'introspection', end: 'ion', gloss: 'the act of looking inward', ex: 'After the match came a long night of introspection.' },
    { role: 'Adjective', w: 'introspective', end: 'ive', gloss: 'given to looking inward', ex: 'It is a quiet, introspective album.' },
    { role: 'Adverb', w: 'introspectively', end: 'ively', gloss: 'in an inward-looking way', ex: 'He stared introspectively at the sea.' },
    { role: 'Noun, quality', w: 'introspectiveness', end: 'iveness', gloss: 'the quality of being inward-looking', ex: 'Her introspectiveness made her a careful writer.' }
  ],
  /* phonemes with their syllable, as a pronunciation dictionary would give them */
  phones: [['ɪ', 0], ['n', 0], ['t', 1], ['r', 1], ['ə', 1], ['s', 2], ['p', 2], ['ɛ', 2], ['k', 2], ['ʃ', 3], ['ə', 3], ['n', 3]],
  rootOrigin: 'From Latin specere, ‘to look’, which goes back to Indo-European *spek-, ‘to observe’. The same root gave Greek skopein: scope and sceptic.',
  collocations: ['a moment of introspection', 'deep introspection', 'given to introspection', 'a period of introspection', 'introspection about the past']
};

/* The same word in its other forms. Choosing a form makes it the word every lens reads. */
{
  const L = window.LEX;
  const pre = { id: 'intro', a: 0, b: 4, kind: 'prefix', label: 'intro-', gloss: 'inward, within' };
  const root = { id: 'spect', a: 5, b: 9, kind: 'root', label: 'spect', gloss: 'to look' };
  const ive = { id: 'ive', a: 10, b: 12, kind: 'suffix', label: '-ive', gloss: 'tending to' };
  const head = [['ɪ', 0], ['n', 0], ['t', 1], ['r', 1], ['ə', 1], ['s', 2], ['p', 2], ['ɛ', 2], ['k', 2]];
  const syl = [{ a: 0, b: 1, ipa: 'ˌɪn', stress: 2 }, { a: 2, b: 4, ipa: 'trə', stress: 0 }, { a: 5, b: 8, ipa: 'ˈspɛk', stress: 1 }];
  const keys = ['word', 'ipa', 'pos', 'senses', 'example', 'morphemes', 'syllables', 'phones', 'synonyms', 'antonyms', 'collocations'];
  L.forms = {
    introspection: Object.fromEntries(keys.map(k => [k, L[k]])),
    introspect: {
      word: 'introspect', ipa: '/ˌɪn.trəˈspɛkt/', pos: 'verb',
      senses: ['To look inward: to examine your own thoughts, feelings and motives.'],
      example: 'She rarely stops to introspect.',
      morphemes: [pre, root],
      syllables: [syl[0], syl[1], { a: 5, b: 9, ipa: 'ˈspɛkt', stress: 1 }],
      phones: [...head, ['t', 2]],
      synonyms: [
        ['self-examine', 0.95, 'to study your own conduct and motives'],
        ['reflect', 0.9, 'to think deeply and carefully'],
        ['soul-search', 0.84, 'to question yourself hard and honestly'],
        ['contemplate', 0.7, 'to look at something thoughtfully for a long time'],
        ['ruminate', 0.63, 'to turn a thought over and over'],
        ['meditate', 0.56, 'to still the mind with discipline'],
        ['brood', 0.48, 'to think darkly and persistently']
      ],
      antonyms: [
        ['extrospect', 0.95, 'to observe the world outside yourself'],
        ['overlook', 0.72, 'to fail to notice'],
        ['ignore', 0.64, 'to refuse to notice'],
        ['disregard', 0.55, 'to pay no attention to'],
        ['react', 0.45, 'to act at once, without reflection'],
        ['drift', 0.36, 'to go along without thinking']
      ],
      collocations: ['time to introspect', 'pause and introspect', 'introspect on a decision', 'unable to introspect']
    },
    introspective: {
      word: 'introspective', ipa: '/ˌɪn.trəˈspɛk.tɪv/', pos: 'adjective',
      senses: ['Given to looking inward; inclined to examine your own thoughts and feelings.'],
      example: 'It is a quiet, introspective album.',
      morphemes: [pre, root, ive],
      syllables: [...syl, { a: 9, b: 12, ipa: 'tɪv', stress: 0 }],
      phones: [...head, ['t', 3], ['ɪ', 3], ['v', 3]],
      synonyms: [
        ['self-examining', 0.95, 'studying your own conduct and motives'],
        ['reflective', 0.9, 'given to careful thought'],
        ['inward-looking', 0.84, 'with attention turned on yourself'],
        ['contemplative', 0.74, 'given to long, quiet attention'],
        ['pensive', 0.66, 'quietly, often sadly, thoughtful'],
        ['meditative', 0.58, 'absorbed in still thought'],
        ['brooding', 0.48, 'darkly, persistently thoughtful']
      ],
      antonyms: [
        ['extrospective', 0.95, 'observing the world outside yourself'],
        ['outward-looking', 0.88, 'with attention on external things'],
        ['extroverted', 0.8, 'turning attention and energy outward'],
        ['unreflective', 0.7, 'not given to thinking things over'],
        ['oblivious', 0.6, 'not noticing at all'],
        ['impulsive', 0.46, 'acting on sudden urges']
      ],
      collocations: ['an introspective mood', 'quiet and introspective', 'deeply introspective', 'an introspective child', 'introspective by nature']
    },
    introspectively: {
      word: 'introspectively', ipa: '/ˌɪn.trəˈspɛk.tɪv.li/', pos: 'adverb',
      senses: ['In an inward-looking way; with your attention on your own thoughts and feelings.'],
      example: 'He stared introspectively at the sea.',
      morphemes: [pre, root, ive, { id: 'ly', a: 13, b: 14, kind: 'suffix', label: '-ly', gloss: 'in the manner of' }],
      syllables: [...syl, { a: 9, b: 12, ipa: 'tɪv', stress: 0 }, { a: 13, b: 14, ipa: 'li', stress: 0 }],
      phones: [...head, ['t', 3], ['ɪ', 3], ['v', 3], ['l', 4], ['i', 4]],
      synonyms: [
        ['reflectively', 0.9, 'with careful thought'],
        ['contemplatively', 0.8, 'with long, quiet attention'],
        ['pensively', 0.68, 'in a quietly thoughtful way'],
        ['meditatively', 0.6, 'in still, absorbed thought'],
        ['broodingly', 0.5, 'in a dark, persistent way'],
        ['thoughtfully', 0.42, 'with thought']
      ],
      antonyms: [
        ['outwardly', 0.85, 'towards external things'],
        ['unreflectively', 0.75, 'without thinking things over'],
        ['obliviously', 0.62, 'without noticing'],
        ['thoughtlessly', 0.56, 'without thinking'],
        ['impulsively', 0.47, 'on a sudden urge'],
        ['superficially', 0.36, 'only on the surface']
      ],
      collocations: ['stare introspectively', 'speak introspectively', 'write introspectively', 'introspectively quiet']
    },
    introspectiveness: {
      word: 'introspectiveness', ipa: '/ˌɪn.trəˈspɛk.tɪv.nəs/', pos: 'noun',
      senses: ['The quality of being inward-looking; a habit of examining your own mind.'],
      example: 'Her introspectiveness made her a careful writer.',
      morphemes: [pre, root, ive, { id: 'ness', a: 13, b: 16, kind: 'suffix', label: '-ness', gloss: 'the state of being' }],
      syllables: [...syl, { a: 9, b: 12, ipa: 'tɪv', stress: 0 }, { a: 13, b: 16, ipa: 'nəs', stress: 0 }],
      phones: [...head, ['t', 3], ['ɪ', 3], ['v', 3], ['n', 4], ['ə', 4], ['s', 4]],
      synonyms: [
        ['reflectiveness', 0.92, 'a habit of careful thought'],
        ['inwardness', 0.85, 'a turning of the mind towards itself'],
        ['introversion', 0.74, 'the habit of turning attention inward'],
        ['pensiveness', 0.66, 'quiet, often sad, thoughtfulness'],
        ['self-awareness', 0.6, 'knowledge of your own character'],
        ['thoughtfulness', 0.5, 'a habit of thinking things through']
      ],
      antonyms: [
        ['outwardness', 0.88, 'concern with external things'],
        ['extroversion', 0.8, 'turning attention and energy outward'],
        ['obliviousness', 0.66, 'not noticing at all'],
        ['thoughtlessness', 0.6, 'acting without thinking'],
        ['impulsiveness', 0.5, 'acting on sudden urges'],
        ['shallowness', 0.4, 'staying on the surface']
      ],
      collocations: ['a natural introspectiveness', 'her quiet introspectiveness', 'a streak of introspectiveness', 'introspectiveness and doubt']
    }
  };
  /* make one of the forms the current word */
  L.set = w => { if (L.forms[w] && L.word !== w) Object.assign(L, L.forms[w]); };
}
