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
  roles: [
    { role: 'Noun', w: 'introspection', end: 'ion', gloss: 'the act of looking inward', ex: 'After the match came a long night of introspection.' },
    { role: 'Verb', w: 'introspect', end: '', gloss: 'to examine your own thoughts and feelings', ex: 'She rarely stops to introspect.' },
    { role: 'Adjective', w: 'introspective', end: 'ive', gloss: 'given to looking inward', ex: 'It is a quiet, introspective album.' },
    { role: 'Adverb', w: 'introspectively', end: 'ively', gloss: 'in an inward-looking way', ex: 'He stared introspectively at the sea.' },
    { role: 'Noun, quality', w: 'introspectiveness', end: 'iveness', gloss: 'the quality of being inward-looking', ex: 'Her introspectiveness made her a careful writer.' }
  ],
  /* phonemes with their syllable, as a pronunciation dictionary would give them */
  phones: [['ɪ', 0], ['n', 0], ['t', 1], ['r', 1], ['ə', 1], ['s', 2], ['p', 2], ['ɛ', 2], ['k', 2], ['ʃ', 3], ['ə', 3], ['n', 3]],
  rootOrigin: 'From Latin specere, ‘to look’, which goes back to Indo-European *spek-, ‘to observe’. The same root gave Greek skopein: scope and sceptic.',
  collocations: ['a moment of introspection', 'deep introspection', 'given to introspection', 'a period of introspection', 'introspection about the past']
};
