/* A small collection of words, described by hand, standing in for a dictionary. Any of them can be the
   current word; window.LEX always holds the current one, and every lens reads it. The words were picked to
   be awkward in different ways: no pieces, one syllable, many senses, no opposites, no other forms, no phrases.
   Closeness runs from 0 (far) to 1 (near). */
{
  const W = {}, GROUP = {};
  const ION = 'ion:suffix:the act or state of', IVE = 'ive:suffix:tending to', NESS = 'ness:suffix:the state of being';

  /* 'in|tro|spec|tion' and 'ˌɪn trə ˈspɛk ʃən' become syllables with their letters, sounds and stress */
  const SOUND = /tʃ|dʒ|eɪ|aɪ|ɔɪ|aʊ|əʊ|ɪə|eə|ʊə|.ː|./gu;
  function spoken(syl, ipa) {
    const said = ipa.split(' '), syllables = [], phones = [];
    let a = 0;
    syl.split('|').forEach((s, i) => {
      syllables.push({ a, b: a + s.length - 1, ipa: said[i], stress: said[i].includes('ˈ') ? 1 : said[i].includes('ˌ') ? 2 : 0 });
      a += s.length;
      said[i].replace(/[ˈˌ]/g, '').match(SOUND).forEach(p => phones.push([p, i]));
    });
    /* a word of one syllable, said alone, carries its own stress */
    if (syllables.length === 1) syllables[0].stress = 1;
    return { syllables, phones };
  }
  /* 'intro:prefix:inward, within|spect:root:to look' becomes the pieces, with their place in the word */
  function pieces(parts) {
    let a = 0;
    return parts.split('|').map(p => {
      const [txt, kind, ...gloss] = p.split(':'), m = { id: txt, a, b: a + txt.length - 1, kind, label: txt, gloss: gloss.join(':') };
      a += txt.length;
      return m;
    });
  }
  function add(word, pos, short, d) {
    W[word] = {
      word, pos, short, senses: d.senses, example: d.ex || '', collocations: d.phr || [], origin: d.origin, rootOrigin: d.rootOrigin,
      morphemes: pieces(d.parts), ...spoken(d.syl, d.ipa), synonyms: d.syn || [], antonyms: d.ant || []
    };
  }
  /* words that are forms of one another: each with the ending it adds to the shared stem, shortest first.
     ring is the order they take round the ring of forms, from the top. */
  function forms(list, ring, names = {}) {
    const g = { list: list.map(([w, end]) => ({ w, end, name: names[w] })), ring: ring || list.map((_, i) => i) };
    list.forEach(([w]) => { GROUP[w] = g; });
  }

  add('introspection', 'noun', 'the act of looking inward', {
    senses: [
      'The act of looking inward: examining your own thoughts, feelings and motives.',
      'In psychology, observing and reporting your own conscious experience as a method of study.'
    ],
    ex: 'After the match came a long night of introspection.',
    phr: ['a moment of introspection', 'deep introspection', 'given to introspection', 'a period of introspection', 'introspection about the past'],
    origin: 'Late 17th century, from Latin introspicere, ‘to look into’: intro-, ‘inward’, and specere, ‘to look’.',
    rootOrigin: 'From Latin specere, ‘to look’, which goes back to Indo-European *spek-, ‘to observe’. The same root gave Greek skopein: scope and sceptic.',
    parts: 'intro:prefix:inward, within|spect:root:to look|' + ION, syl: 'in|tro|spec|tion', ipa: 'ˌɪn trə ˈspɛk ʃən',
    syn: [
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
    ant: [
      ['extrospection', 0.96, 'observing the world outside yourself'],
      ['extroversion', 0.88, 'turning attention and energy outward'],
      ['outwardness', 0.82, 'concern with external things'],
      ['obliviousness', 0.68, 'not noticing at all'],
      ['thoughtlessness', 0.62, 'acting without thinking'],
      ['heedlessness', 0.56, 'careless inattention'],
      ['impulsiveness', 0.48, 'acting on sudden urges'],
      ['distraction', 0.42, 'attention pulled elsewhere'],
      ['superficiality', 0.36, 'staying on the surface']
    ]
  });
  add('introspect', 'verb', 'to examine your own thoughts and feelings', {
    senses: ['To look inward: to examine your own thoughts, feelings and motives.'],
    ex: 'She rarely stops to introspect.',
    phr: ['time to introspect', 'pause and introspect', 'introspect on a decision', 'unable to introspect'],
    parts: 'intro:prefix:inward, within|spect:root:to look', syl: 'in|tro|spect', ipa: 'ˌɪn trə ˈspɛkt',
    syn: [
      ['self-examine', 0.95, 'to study your own conduct and motives'],
      ['reflect', 0.9, 'to think deeply and carefully'],
      ['soul-search', 0.84, 'to question yourself hard and honestly'],
      ['contemplate', 0.7, 'to look at something thoughtfully for a long time'],
      ['ruminate', 0.63, 'to turn a thought over and over'],
      ['meditate', 0.56, 'to still the mind with discipline'],
      ['brood', 0.48, 'to think darkly and persistently']
    ],
    ant: [
      ['extrospect', 0.95, 'to observe the world outside yourself'],
      ['overlook', 0.72, 'to fail to notice'],
      ['ignore', 0.64, 'to refuse to notice'],
      ['disregard', 0.55, 'to pay no attention to'],
      ['react', 0.45, 'to act at once, without reflection'],
      ['drift', 0.36, 'to go along without thinking']
    ]
  });
  add('introspective', 'adjective', 'given to looking inward', {
    senses: ['Given to looking inward; inclined to examine your own thoughts and feelings.'],
    ex: 'It is a quiet, introspective album.',
    phr: ['an introspective mood', 'quiet and introspective', 'deeply introspective', 'an introspective child', 'introspective by nature'],
    parts: 'intro:prefix:inward, within|spect:root:to look|' + IVE, syl: 'in|tro|spec|tive', ipa: 'ˌɪn trə ˈspɛk tɪv',
    syn: [
      ['self-examining', 0.95, 'studying your own conduct and motives'],
      ['reflective', 0.9, 'given to careful thought'],
      ['inward-looking', 0.84, 'with attention turned on yourself'],
      ['contemplative', 0.74, 'given to long, quiet attention'],
      ['pensive', 0.66, 'quietly, often sadly, thoughtful'],
      ['meditative', 0.58, 'absorbed in still thought'],
      ['brooding', 0.48, 'darkly, persistently thoughtful']
    ],
    ant: [
      ['extrospective', 0.95, 'observing the world outside yourself'],
      ['outward-looking', 0.88, 'with attention on external things'],
      ['extroverted', 0.8, 'turning attention and energy outward'],
      ['unreflective', 0.7, 'not given to thinking things over'],
      ['oblivious', 0.6, 'not noticing at all'],
      ['impulsive', 0.46, 'acting on sudden urges']
    ]
  });
  add('introspectively', 'adverb', 'in an inward-looking way', {
    senses: ['In an inward-looking way; with your attention on your own thoughts and feelings.'],
    ex: 'He stared introspectively at the sea.',
    phr: ['stare introspectively', 'speak introspectively', 'write introspectively', 'introspectively quiet'],
    parts: 'intro:prefix:inward, within|spect:root:to look|' + IVE + '|ly:suffix:in the manner of', syl: 'in|tro|spec|tive|ly', ipa: 'ˌɪn trə ˈspɛk tɪv li',
    syn: [
      ['reflectively', 0.9, 'with careful thought'],
      ['contemplatively', 0.8, 'with long, quiet attention'],
      ['pensively', 0.68, 'in a quietly thoughtful way'],
      ['meditatively', 0.6, 'in still, absorbed thought'],
      ['broodingly', 0.5, 'in a dark, persistent way'],
      ['thoughtfully', 0.42, 'with thought']
    ],
    ant: [
      ['outwardly', 0.85, 'towards external things'],
      ['unreflectively', 0.75, 'without thinking things over'],
      ['obliviously', 0.62, 'without noticing'],
      ['thoughtlessly', 0.56, 'without thinking'],
      ['impulsively', 0.47, 'on a sudden urge'],
      ['superficially', 0.36, 'only on the surface']
    ]
  });
  add('introspectiveness', 'noun', 'the quality of being inward-looking', {
    senses: ['The quality of being inward-looking; a habit of examining your own mind.'],
    ex: 'Her introspectiveness made her a careful writer.',
    phr: ['a natural introspectiveness', 'her quiet introspectiveness', 'a streak of introspectiveness', 'introspectiveness and doubt'],
    parts: 'intro:prefix:inward, within|spect:root:to look|' + IVE + '|' + NESS, syl: 'in|tro|spec|tive|ness', ipa: 'ˌɪn trə ˈspɛk tɪv nəs',
    syn: [
      ['reflectiveness', 0.92, 'a habit of careful thought'],
      ['inwardness', 0.85, 'a turning of the mind towards itself'],
      ['introversion', 0.74, 'the habit of turning attention inward'],
      ['pensiveness', 0.66, 'quiet, often sad, thoughtfulness'],
      ['self-awareness', 0.6, 'knowledge of your own character'],
      ['thoughtfulness', 0.5, 'a habit of thinking things through']
    ],
    ant: [
      ['outwardness', 0.88, 'concern with external things'],
      ['extroversion', 0.8, 'turning attention and energy outward'],
      ['obliviousness', 0.66, 'not noticing at all'],
      ['thoughtlessness', 0.6, 'acting without thinking'],
      ['impulsiveness', 0.5, 'acting on sudden urges'],
      ['shallowness', 0.4, 'staying on the surface']
    ]
  });
  forms([['introspect', ''], ['introspection', 'ion'], ['introspective', 'ive'], ['introspectively', 'ively'], ['introspectiveness', 'iveness']], [1, 0, 2, 3, 4], { introspectiveness: 'Noun, quality' });

  /* several senses, and two other forms */
  add('reflection', 'noun', 'serious thought; an image thrown back', {
    senses: ['Serious thought or consideration.', 'An image seen in a mirror, in glass or in water.', 'The throwing back of light, heat or sound from a surface.', 'A sign of what something is really like.'],
    ex: 'On reflection, she decided to stay.',
    phr: ['on reflection', 'a moment of reflection', 'a pale reflection of', 'time for reflection'],
    parts: 're:prefix:back, again|flect:root:to bend|' + ION, syl: 're|flec|tion', ipa: 'rɪ ˈflɛk ʃən',
    syn: [
      ['contemplation', 0.9, 'long, quiet attention'], ['thought', 0.82, 'the act of thinking'], ['consideration', 0.76, 'careful thought before deciding'],
      ['introspection', 0.68, 'looking inward at your own mind'], ['meditation', 0.6, 'disciplined stillness of mind'],
      ['rumination', 0.52, 'turning a thought over and over'], ['musing', 0.44, 'idle, wandering thought']
    ],
    ant: [['thoughtlessness', 0.8, 'acting without thinking'], ['impulse', 0.66, 'a sudden urge to act'], ['distraction', 0.5, 'attention pulled elsewhere']]
  });
  add('reflect', 'verb', 'to think deeply; to throw back light', {
    senses: ['To think deeply and carefully about something.', 'To throw back light, heat or sound from a surface.', 'To show what something is like.'],
    ex: 'He needed time to reflect on the offer.',
    phr: ['reflect on', 'pause to reflect', 'reflect badly on', 'reflect the light'],
    parts: 're:prefix:back, again|flect:root:to bend', syl: 're|flect', ipa: 'rɪ ˈflɛkt',
    syn: [
      ['contemplate', 0.9, 'to look at something thoughtfully for a long time'], ['consider', 0.84, 'to think about carefully'], ['ponder', 0.78, 'to weigh in the mind'],
      ['introspect', 0.66, 'to examine your own mind'], ['ruminate', 0.58, 'to turn a thought over and over'], ['meditate', 0.5, 'to still the mind with discipline'], ['mirror', 0.4, 'to show an image of']
    ],
    ant: [['ignore', 0.7, 'to refuse to notice'], ['disregard', 0.6, 'to pay no attention to'], ['absorb', 0.45, 'to take light in, not throw it back']]
  });
  add('reflective', 'adjective', 'given to careful thought', {
    senses: ['Given to careful thought; quiet and thinking.', 'Able to throw back light.'],
    ex: 'She was in a reflective mood after the funeral.',
    phr: ['a reflective mood', 'quiet and reflective', 'a reflective surface', 'reflective of'],
    parts: 're:prefix:back, again|flect:root:to bend|' + IVE, syl: 're|flec|tive', ipa: 'rɪ ˈflɛk tɪv',
    syn: [
      ['thoughtful', 0.92, 'thinking things through'], ['contemplative', 0.86, 'given to long, quiet attention'], ['pensive', 0.78, 'quietly, often sadly, thoughtful'],
      ['introspective', 0.7, 'given to looking inward'], ['meditative', 0.6, 'absorbed in still thought'], ['shiny', 0.35, 'throwing back light']
    ],
    ant: [['thoughtless', 0.8, 'not thinking of others or of results'], ['impulsive', 0.66, 'acting on sudden urges'], ['matt', 0.4, 'not shiny']]
  });
  forms([['reflect', ''], ['reflection', 'ion'], ['reflective', 'ive']]);

  add('contemplation', 'noun', 'long, quiet attention', {
    senses: ['The act of looking at or thinking about something for a long time.', 'Deep religious or spiritual thought.'],
    ex: 'He sat in quiet contemplation of the sea.',
    phr: ['quiet contemplation', 'lost in contemplation', 'a life of contemplation', 'in contemplation of'],
    parts: 'con:prefix:with, thoroughly|templ:root:a space marked out for watching|ation:suffix:the act of', syl: 'con|tem|pla|tion', ipa: 'ˌkɒn təm ˈpleɪ ʃən',
    syn: [
      ['reflection', 0.9, 'serious thought or consideration'], ['meditation', 0.84, 'disciplined stillness of mind'], ['thought', 0.7, 'the act of thinking'],
      ['study', 0.6, 'close, careful attention'], ['rumination', 0.52, 'turning a thought over and over'], ['reverie', 0.42, 'a waking dream']
    ],
    ant: [['distraction', 0.75, 'attention pulled elsewhere'], ['neglect', 0.6, 'failure to give attention'], ['haste', 0.45, 'hurry that leaves no time for thought']]
  });
  add('contemplate', 'verb', 'to look at or think about for a long time', {
    senses: ['To look at something thoughtfully for a long time.', 'To think about something you might do.'],
    ex: 'She contemplated the painting in silence.',
    phr: ['contemplate the future', 'too awful to contemplate', 'contemplate a move'],
    parts: 'con:prefix:with, thoroughly|templ:root:a space marked out for watching|ate:suffix:to do', syl: 'con|tem|plate', ipa: 'ˈkɒn təm pleɪt',
    syn: [
      ['reflect', 0.86, 'to think deeply and carefully'], ['consider', 0.8, 'to think about carefully'], ['ponder', 0.76, 'to weigh in the mind'],
      ['study', 0.64, 'to look at closely'], ['gaze', 0.5, 'to look steadily']
    ],
    ant: [['ignore', 0.7, 'to refuse to notice'], ['overlook', 0.6, 'to fail to notice'], ['dismiss', 0.5, 'to put out of mind']]
  });
  forms([['contemplate', 'ate'], ['contemplation', 'ation']]);

  /* one syllable, no pieces, no other forms */
  add('thought', 'noun', 'the act of thinking; an idea', {
    senses: ['An idea or opinion produced by thinking.', 'The act or process of thinking.', 'Care or consideration for someone.'],
    ex: 'The thought had never crossed her mind.',
    phr: ['lost in thought', 'on second thoughts', 'food for thought', 'a train of thought', 'spare a thought for'],
    parts: 'thought:root:Old English thōht, from the verb think', syl: 'thought', ipa: 'θɔːt',
    syn: [
      ['idea', 0.9, 'something formed in the mind'], ['notion', 0.8, 'a vague idea or belief'], ['reflection', 0.7, 'serious thought or consideration'],
      ['thinking', 0.64, 'the process of using your mind'], ['contemplation', 0.55, 'long, quiet attention'], ['consideration', 0.48, 'careful thought before deciding']
    ],
    ant: [['thoughtlessness', 0.7, 'acting without thinking']]
  });

  add('distraction', 'noun', 'something that pulls attention away', {
    senses: ['Something that takes your attention away from what you are doing.', 'A pleasant activity that takes your mind off things.', 'A state of great agitation.'],
    ex: 'The phone was a constant distraction.',
    phr: ['a welcome distraction', 'driven to distraction', 'free from distraction', 'a distraction from'],
    parts: 'dis:prefix:apart, away|tract:root:to pull|' + ION, syl: 'dis|trac|tion', ipa: 'dɪ ˈstræk ʃən',
    syn: [
      ['diversion', 0.9, 'something that turns attention aside'], ['interruption', 0.8, 'a break in what you are doing'], ['disturbance', 0.7, 'something that breaks the calm'],
      ['amusement', 0.55, 'something that entertains'], ['pastime', 0.42, 'something done to pass the time pleasantly']
    ],
    ant: [['concentration', 0.9, 'attention fixed on one thing'], ['focus', 0.84, 'the centre of attention'], ['contemplation', 0.6, 'long, quiet attention'], ['introspection', 0.5, 'looking inward at your own mind']]
  });
  add('distract', 'verb', 'to pull attention away', {
    senses: ['To take someone’s attention away from what they are doing.'],
    ex: 'Don’t distract the driver.',
    phr: ['distract attention from', 'easily distracted', 'distract yourself'],
    parts: 'dis:prefix:apart, away|tract:root:to pull', syl: 'dis|tract', ipa: 'dɪ ˈstrækt',
    syn: [
      ['divert', 0.9, 'to turn aside'], ['sidetrack', 0.8, 'to lead away from the subject'], ['interrupt', 0.66, 'to break in on'],
      ['disturb', 0.58, 'to break the calm of'], ['amuse', 0.4, 'to entertain']
    ],
    ant: [['focus', 0.85, 'to fix attention on'], ['concentrate', 0.8, 'to give all your attention'], ['attract', 0.5, 'to pull towards']]
  });
  forms([['distract', ''], ['distraction', 'ion']]);

  add('inspect', 'verb', 'to look at closely', {
    senses: ['To look at something closely, to check that it is as it should be.', 'To visit officially and check standards.'],
    ex: 'She inspected the fruit for bruises.',
    phr: ['inspect the damage', 'inspect closely', 'inspect the troops'],
    parts: 'in:prefix:into|spect:root:to look', syl: 'in|spect', ipa: 'ɪn ˈspɛkt',
    syn: [
      ['examine', 0.94, 'to look at carefully'], ['check', 0.86, 'to make sure of'], ['scrutinise', 0.8, 'to examine in great detail'],
      ['survey', 0.68, 'to look over the whole of'], ['study', 0.6, 'to look at closely'], ['view', 0.42, 'to look at']
    ],
    ant: [['ignore', 0.75, 'to refuse to notice'], ['overlook', 0.7, 'to fail to notice'], ['glance', 0.45, 'to look quickly']]
  });
  add('inspection', 'noun', 'the act of looking closely', {
    senses: ['A careful look at something, to check it.', 'An official visit to check standards.'],
    ex: 'On closer inspection, the note was a fake.',
    phr: ['on closer inspection', 'a safety inspection', 'open to inspection', 'pass inspection'],
    parts: 'in:prefix:into|spect:root:to look|' + ION, syl: 'in|spec|tion', ipa: 'ɪn ˈspɛk ʃən',
    syn: [
      ['examination', 0.94, 'a careful look'], ['check', 0.86, 'a look to make sure'], ['scrutiny', 0.8, 'examination in great detail'],
      ['survey', 0.66, 'a look over the whole of something'], ['review', 0.58, 'a second look'], ['audit', 0.5, 'an official check of records']
    ],
    ant: [['neglect', 0.7, 'failure to give attention'], ['glance', 0.5, 'a quick look'], ['oversight', 0.45, 'a failure to notice']]
  });
  forms([['inspect', ''], ['inspection', 'ion']]);

  add('respect', 'noun', 'regard for someone’s worth', {
    senses: ['Admiration for someone because of their qualities or achievements.', 'Care for the feelings and rights of others.', 'A particular point or detail.'],
    ex: 'She earned the respect of her rivals.',
    phr: ['with respect', 'in every respect', 'mutual respect', 'pay your respects', 'out of respect for'],
    parts: 're:prefix:back, again|spect:root:to look', syl: 're|spect', ipa: 'rɪ ˈspɛkt',
    syn: [
      ['esteem', 0.92, 'high regard'], ['regard', 0.86, 'a good opinion of someone'], ['admiration', 0.8, 'warm approval'],
      ['reverence', 0.66, 'deep, almost religious respect'], ['deference', 0.56, 'yielding to another’s judgement'], ['courtesy', 0.42, 'polite behaviour']
    ],
    ant: [['contempt', 0.92, 'the feeling that someone is worthless'], ['disrespect', 0.86, 'a lack of respect'], ['scorn', 0.74, 'open contempt'], ['disdain', 0.68, 'cool contempt']]
  });

  /* no opposites */
  add('spectacle', 'noun', 'something made to be seen', {
    senses: ['An impressive show or sight.', 'A person or thing that draws attention by looking foolish.'],
    ex: 'The fireworks were a spectacle to remember.',
    phr: ['make a spectacle of yourself', 'a rare spectacle', 'pure spectacle'],
    parts: 'spect:root:to look|acle:suffix:a thing for', syl: 'spec|ta|cle', ipa: 'ˈspɛk tə kəl',
    syn: [
      ['show', 0.9, 'something put on to be watched'], ['display', 0.84, 'something laid out to be seen'], ['pageant', 0.7, 'a grand public show'],
      ['sight', 0.62, 'a thing worth seeing'], ['extravaganza', 0.5, 'a lavish show']
    ]
  });
  add('spectator', 'noun', 'a person who watches', {
    senses: ['A person who watches an event, especially a sport.'],
    ex: 'Thousands of spectators lined the route.',
    phr: ['a spectator sport', 'a crowd of spectators', 'a mere spectator'],
    parts: 'spect:root:to look|ator:suffix:a person who', syl: 'spec|ta|tor', ipa: 'spɛk ˈteɪ tə',
    syn: [
      ['onlooker', 0.94, 'a person who looks on'], ['watcher', 0.88, 'a person who watches'], ['observer', 0.82, 'a person who notices and watches'],
      ['viewer', 0.7, 'a person who looks at something'], ['witness', 0.6, 'a person who sees something happen'], ['bystander', 0.5, 'a person standing near, not taking part']
    ],
    ant: [['participant', 0.9, 'a person who takes part'], ['player', 0.8, 'a person in the game'], ['performer', 0.7, 'a person on the stage']]
  });
  /* the syllables and the pieces break in different places */
  add('prospect', 'noun', 'a view ahead; a likely future', {
    senses: ['The possibility that something will happen.', 'A wide view of a landscape.', 'A person likely to succeed, or to become a customer.'],
    ex: 'There is little prospect of rain.',
    phr: ['in prospect', 'the prospect of', 'job prospects', 'a daunting prospect'],
    parts: 'pro:prefix:forward|spect:root:to look', syl: 'pros|pect', ipa: 'ˈprɒs pɛkt',
    syn: [
      ['likelihood', 0.9, 'the chance that something will happen'], ['expectation', 0.84, 'a belief about what will come'], ['outlook', 0.78, 'what seems likely to come'],
      ['possibility', 0.7, 'a thing that may happen'], ['view', 0.5, 'what can be seen from a place'], ['vista', 0.42, 'a long, open view']
    ],
    ant: [['retrospect', 0.8, 'a look back at the past'], ['impossibility', 0.6, 'a thing that cannot happen']]
  });
  add('retrospect', 'noun', 'a look back at the past', {
    senses: ['A look back at past events.'],
    ex: 'In retrospect, we should have left earlier.',
    phr: ['in retrospect', 'with the benefit of retrospect'],
    parts: 'retro:prefix:backwards|spect:root:to look', syl: 're|tro|spect', ipa: 'ˈrɛ trə spɛkt',
    syn: [
      ['hindsight', 0.94, 'understanding that comes after the event'], ['review', 0.74, 'a second look'], ['reflection', 0.66, 'serious thought or consideration'],
      ['recollection', 0.58, 'the act of remembering']
    ],
    ant: [['prospect', 0.85, 'a view ahead'], ['foresight', 0.8, 'seeing what will be needed'], ['anticipation', 0.66, 'looking forward to something']]
  });

  add('introvert', 'noun', 'a person whose energy turns inward', {
    senses: ['A quiet person who prefers their own thoughts to company.'],
    ex: 'A natural introvert, he dreaded parties.',
    phr: ['a natural introvert', 'a shy introvert', 'introverts and extroverts'],
    parts: 'intro:prefix:inward, within|vert:root:to turn', syl: 'in|tro|vert', ipa: 'ˈɪn trə vɜːt',
    syn: [
      ['loner', 0.78, 'a person who prefers to be alone'], ['homebody', 0.6, 'a person who likes to stay at home'],
      ['wallflower', 0.5, 'a shy person at a party'], ['recluse', 0.4, 'a person who lives apart from others']
    ],
    ant: [['extrovert', 0.96, 'a person whose energy turns outward'], ['socialite', 0.6, 'a person seen at every party'], ['mixer', 0.5, 'a person at ease in company']]
  });
  add('extroversion', 'noun', 'turning attention and energy outward', {
    senses: ['The quality of being lively and at ease with other people.'],
    ex: 'Her extroversion made her the life of the party.',
    phr: ['a streak of extroversion', 'extroversion and introversion'],
    parts: 'extro:prefix:outward|vers:root:to turn|' + ION, syl: 'ex|tro|ver|sion', ipa: 'ˌɛk strə ˈvɜː ʃən',
    syn: [
      ['sociability', 0.9, 'ease in company'], ['outgoingness', 0.84, 'readiness to meet people'], ['gregariousness', 0.76, 'liking to be with others'],
      ['liveliness', 0.6, 'energy and spirit'], ['confidence', 0.5, 'trust in yourself']
    ],
    ant: [['introversion', 0.96, 'the habit of turning attention inward'], ['shyness', 0.78, 'unease with other people'], ['reserve', 0.68, 'holding yourself back'], ['introspection', 0.5, 'looking inward at your own mind']]
  });
  add('meditation', 'noun', 'disciplined stillness of mind', {
    senses: ['The practice of stilling the mind, often by attending to the breath.', 'Serious thought about a subject.', 'A piece of writing that gives someone’s thoughts on a subject.'],
    ex: 'She begins each day with ten minutes of meditation.',
    phr: ['deep in meditation', 'a meditation on', 'guided meditation', 'daily meditation'],
    parts: 'medit:root:to think over|ation:suffix:the act of', syl: 'med|i|ta|tion', ipa: 'ˌmɛ dɪ ˈteɪ ʃən',
    syn: [
      ['contemplation', 0.92, 'long, quiet attention'], ['reflection', 0.84, 'serious thought or consideration'], ['mindfulness', 0.76, 'calm attention to the present'],
      ['prayer', 0.6, 'words or thoughts addressed to a god'], ['rumination', 0.52, 'turning a thought over and over'], ['thought', 0.4, 'the act of thinking']
    ],
    ant: [['distraction', 0.72, 'attention pulled elsewhere'], ['agitation', 0.64, 'a troubled, restless state'], ['restlessness', 0.56, 'being unable to keep still']]
  });

  /* one syllable, one piece, no opposites */
  add('cat', 'noun', 'a small furry animal kept as a pet', {
    senses: ['A small furry animal with whiskers, often kept as a pet.', 'Any animal of its family, such as a lion or a tiger.'],
    ex: 'The cat slept on the windowsill all afternoon.',
    phr: ['let the cat out of the bag', 'cat and mouse', 'the cat’s whiskers', 'curiosity killed the cat'],
    parts: 'cat:root:Old English catt, from Latin cattus', syl: 'cat', ipa: 'kæt',
    syn: [
      ['feline', 0.92, 'an animal of the cat family'], ['puss', 0.84, 'a cat, said fondly'], ['moggy', 0.76, 'a cat of no particular breed'],
      ['kitty', 0.7, 'a cat, to a child'], ['tomcat', 0.5, 'a male cat'], ['kitten', 0.4, 'a young cat']
    ]
  });
  /* a joining word: no opposites, no phrases, no other forms */
  add('although', 'conjunction', 'in spite of the fact that', {
    senses: ['In spite of the fact that.', 'But; however.'],
    ex: 'Although it was late, nobody wanted to leave.',
    parts: 'al:prefix:all, wholly|though:root:despite that', syl: 'al|though', ipa: 'ɔːl ˈðəʊ',
    syn: [['though', 0.96, 'despite the fact that'], ['while', 0.7, 'at the same time as; whereas'], ['whereas', 0.6, 'in contrast with the fact that'], ['albeit', 0.5, 'even though']]
  });
  /* many senses */
  add('run', 'verb', 'to move fast on foot', {
    senses: [
      'To move fast on foot, faster than walking.', 'To be in charge of a business or an activity.', 'To work, or to make a machine work.', 'To flow.',
      'To travel a regular route.', 'To continue for a period of time.', 'To stand as a candidate in an election.'
    ],
    ex: 'She runs five miles before breakfast.',
    phr: ['run out of', 'in the long run', 'run a risk', 'run in the family', 'up and running'],
    parts: 'run:root:Old English rinnan, to flow or run', syl: 'run', ipa: 'rʌn',
    syn: [
      ['sprint', 0.9, 'to run at full speed'], ['dash', 0.84, 'to run a short way, suddenly'], ['race', 0.78, 'to run against others'], ['jog', 0.66, 'to run slowly and steadily'],
      ['manage', 0.5, 'to be in charge of'], ['operate', 0.42, 'to work a machine'], ['flow', 0.34, 'to move as water does']
    ],
    ant: [['walk', 0.8, 'to move on foot at an easy pace'], ['stop', 0.7, 'to come to rest'], ['stand', 0.55, 'to stay on your feet in one place']]
  });
  /* the stem and the piece break in different places: happ-y, happ-iness */
  add('happy', 'adjective', 'feeling or showing pleasure', {
    senses: ['Feeling or showing pleasure or contentment.', 'Lucky; fortunate.', 'Willing to do something.'],
    ex: 'They were happy to be home.',
    phr: ['happy birthday', 'a happy ending', 'happy to help', 'happy with'],
    parts: 'happy:root:from hap, an old word for luck', syl: 'hap|py', ipa: 'ˈhæ pi',
    syn: [
      ['cheerful', 0.9, 'noticeably in good spirits'], ['glad', 0.86, 'pleased about something'], ['content', 0.8, 'satisfied with what you have'],
      ['joyful', 0.74, 'full of great pleasure'], ['pleased', 0.66, 'feeling satisfaction'], ['lucky', 0.4, 'favoured by chance']
    ],
    ant: [['sad', 0.92, 'feeling sorrow'], ['unhappy', 0.9, 'not happy'], ['miserable', 0.8, 'very unhappy']]
  });
  add('happiness', 'noun', 'the state of being happy', {
    senses: ['The state of feeling pleasure or contentment.'],
    ex: 'Money cannot buy happiness.',
    phr: ['the pursuit of happiness', 'find happiness', 'tears of happiness'],
    parts: 'happi:root:happy|' + NESS, syl: 'hap|pi|ness', ipa: 'ˈhæ pi nəs',
    syn: [
      ['joy', 0.92, 'great pleasure'], ['contentment', 0.86, 'quiet satisfaction'], ['gladness', 0.8, 'the feeling of being pleased'],
      ['cheerfulness', 0.72, 'good spirits that show'], ['well-being', 0.6, 'the state of being comfortable and healthy'], ['bliss', 0.5, 'perfect happiness']
    ],
    ant: [['unhappiness', 0.94, 'the state of being unhappy'], ['sadness', 0.9, 'the feeling of sorrow'], ['misery', 0.82, 'great unhappiness'], ['sorrow', 0.74, 'deep sadness']]
  });
  forms([['happy', 'y'], ['happiness', 'iness']]);
  /* a piece at each end of a root whose spelling has changed */
  add('unhappiness', 'noun', 'the state of being unhappy', {
    senses: ['The state of feeling sad or not satisfied.'],
    ex: 'He could not hide his unhappiness.',
    phr: ['deep unhappiness', 'a source of unhappiness', 'unhappiness with'],
    parts: 'un:prefix:not|happi:root:happy|' + NESS, syl: 'un|hap|pi|ness', ipa: 'ʌn ˈhæ pi nəs',
    syn: [
      ['sadness', 0.94, 'the feeling of sorrow'], ['misery', 0.86, 'great unhappiness'], ['sorrow', 0.8, 'deep sadness'],
      ['discontent', 0.7, 'not being satisfied'], ['gloom', 0.6, 'low, dark spirits'], ['dissatisfaction', 0.5, 'the feeling that something is not good enough']
    ],
    ant: [['happiness', 0.96, 'the state of being happy'], ['joy', 0.9, 'great pleasure'], ['contentment', 0.82, 'quiet satisfaction']]
  });
  /* letters and sounds far apart */
  add('rhythm', 'noun', 'a regular repeated pattern of sound or movement', {
    senses: ['A regular repeated pattern of sounds or movements.', 'A regular pattern of changes or events.'],
    ex: 'She tapped out the rhythm on the table.',
    phr: ['a sense of rhythm', 'the rhythm of the seasons', 'find your rhythm', 'rhythm and blues'],
    parts: 'rhythm:root:Greek rhythmos, a measured flow', syl: 'rhy|thm', ipa: 'ˈrɪ ðəm',
    syn: [
      ['beat', 0.92, 'the regular pulse in music'], ['pulse', 0.84, 'a steady, repeated throb'], ['tempo', 0.76, 'the speed of a piece of music'],
      ['cadence', 0.68, 'the rise and fall of sound'], ['metre', 0.6, 'the pattern of beats in verse'], ['pattern', 0.42, 'a regular arrangement']
    ]
  });
  add('queue', 'noun', 'a line of people waiting', {
    senses: ['A line of people or vehicles waiting for something.', 'A list of items waiting to be dealt with.'],
    ex: 'There was a long queue at the bakery.',
    phr: ['join the queue', 'jump the queue', 'a queue of traffic', 'at the front of the queue'],
    parts: 'queue:root:French queue, a tail', syl: 'queue', ipa: 'kjuː',
    syn: [
      ['line', 0.94, 'a row of people waiting'], ['file', 0.76, 'a line of people one behind another'], ['row', 0.7, 'things or people side by side'],
      ['column', 0.58, 'a long, moving line'], ['tailback', 0.5, 'a long line of stopped traffic'], ['chain', 0.4, 'a connected line']
    ]
  });

  /* the words that share a piece, for the wheel in Dissect. A piece with no list has only its own word. */
  const FAM = {
    intro: [
      ['introduce', 'to lead in; to bring something in for the first time'], ['introit', 'a chant sung as the priest enters'],
      ['introject', 'to take another’s attitudes into yourself'], ['introspection', 'the act of looking inward'],
      ['introversion', 'the habit of turning attention inward'], ['introvert', 'a person whose energy turns inward']
    ],
    spect: [
      ['aspect', 'how a thing looks from one side'], ['auspice', 'an omen, first read by watching birds'], ['circumspect', 'looking around before acting; wary'],
      ['despise', 'to look down on'], ['expect', 'to look out for; to regard as likely'], ['inspect', 'to look at closely'],
      ['introspection', 'the act of looking inward'], ['perspective', 'a way of seeing through and across'], ['prospect', 'a view ahead; a likely future'],
      ['respect', 'regard, at first a looking back'], ['retrospect', 'a look back at the past'], ['species', 'a kind, first meaning outward look'],
      ['specimen', 'a thing kept to be looked at'], ['spectacle', 'something made to be seen'], ['spectator', 'a person who watches'],
      ['spectre', 'an apparition; a thing seen'], ['spectrum', 'a band of images or colours'], ['speculate', 'to look out from a height; to guess'],
      ['suspect', 'to look at from below; to mistrust']
    ],
    ion: [
      ['circumspection', 'the act of looking around first'], ['distraction', 'something that pulls attention away'], ['extroversion', 'turning attention and energy outward'],
      ['inspection', 'the act of looking closely'], ['introspection', 'the act of looking inward'], ['prospection', 'the act of looking ahead'],
      ['reflection', 'the act of bending thought back'], ['retrospection', 'the act of looking back']
    ],
    ive: [['active', 'tending to act'], ['creative', 'tending to make'], ['reflective', 'tending to think back'], ['secretive', 'tending to keep things hidden'], ['talkative', 'tending to talk']],
    ly: [['closely', 'in a close way'], ['inwardly', 'in an inward way'], ['quietly', 'in a quiet way'], ['slowly', 'in a slow way'], ['thoughtfully', 'in a thoughtful way']],
    ness: [
      ['awareness', 'the state of being aware'], ['happiness', 'the state of being happy'], ['inwardness', 'the state of being turned inward'],
      ['quietness', 'the state of being quiet'], ['thoughtfulness', 'the state of being thoughtful'], ['unhappiness', 'the state of being unhappy'], ['wariness', 'the state of being wary']
    ],
    stem: [
      ['introspect', 'verb: to examine your own mind'], ['introspective', 'adjective: given to looking inward'], ['introspectively', 'adverb: in an inward-looking way'],
      ['introspectiveness', 'noun: the quality of being inward-looking'], ['introspectionist', 'noun: a psychologist who studies by introspection']
    ],
    sound: [
      ['inspection', 'ends on the same -spection'], ['reflection', 'rhymes on -ection'], ['direction', 'rhymes on -ection'],
      ['objection', 'rhymes on -ection'], ['perfection', 'rhymes on -ection'], ['selection', 'rhymes on -ection']
    ],
    re: [
      ['recall', 'to call back to mind'], ['reflect', 'to bend back; to think deeply'], ['reflection', 'serious thought; an image thrown back'],
      ['respect', 'regard, at first a looking back'], ['return', 'to come or go back'], ['review', 'to look at again']
    ],
    flect: [['deflect', 'to bend aside'], ['genuflect', 'to bend the knee'], ['inflect', 'to bend the voice or a word'], ['reflect', 'to bend back; to think deeply'], ['reflection', 'serious thought; an image thrown back']],
    con: [['concentrate', 'to bring to one centre'], ['connect', 'to join together'], ['consider', 'to think about carefully'], ['contemplate', 'to look at for a long time'], ['contemplation', 'long, quiet attention']],
    templ: [['contemplate', 'to look at for a long time'], ['contemplation', 'long, quiet attention'], ['template', 'a shape used as a guide'], ['temple', 'a building set apart for worship']],
    ation: [['contemplation', 'long, quiet attention'], ['creation', 'the act of making'], ['meditation', 'disciplined stillness of mind'], ['observation', 'the act of watching']],
    ate: [['contemplate', 'to look at for a long time'], ['create', 'to make'], ['meditate', 'to still the mind'], ['separate', 'to set apart']],
    dis: [['dismiss', 'to send away'], ['displace', 'to move from its place'], ['distract', 'to pull attention away'], ['distraction', 'something that pulls attention away'], ['disturb', 'to break the calm of']],
    tract: [
      ['attract', 'to pull towards'], ['contract', 'to pull together'], ['distract', 'to pull attention away'], ['distraction', 'something that pulls attention away'],
      ['extract', 'to pull out'], ['subtract', 'to take away from below'], ['traction', 'the grip of a pull'], ['tractor', 'a machine that pulls']
    ],
    in: [['include', 'to shut in'], ['inhale', 'to breathe in'], ['inject', 'to throw in'], ['inspect', 'to look at closely'], ['inspection', 'the act of looking closely']],
    acle: [['miracle', 'a thing to wonder at'], ['obstacle', 'a thing that stands in the way'], ['oracle', 'a place or person that speaks for a god'], ['spectacle', 'something made to be seen']],
    ator: [['creator', 'a person who makes'], ['narrator', 'a person who tells'], ['spectator', 'a person who watches'], ['translator', 'a person who carries words across']],
    pro: [['proceed', 'to go forward'], ['progress', 'a stepping forward'], ['project', 'to throw forward'], ['prospect', 'a view ahead; a likely future']],
    retro: [['retroactive', 'working backwards in time'], ['retrograde', 'stepping backwards'], ['retrospect', 'a look back at the past']],
    vert: [['convert', 'to turn round completely'], ['divert', 'to turn aside'], ['extrovert', 'a person whose energy turns outward'], ['introvert', 'a person whose energy turns inward'], ['revert', 'to turn back']],
    extro: [['extroversion', 'turning attention and energy outward'], ['extrovert', 'a person whose energy turns outward']],
    vers: [['conversion', 'a turning into something else'], ['diversion', 'a turning aside'], ['extroversion', 'turning attention and energy outward'], ['reverse', 'to turn back'], ['version', 'one turn or form of a thing']],
    medit: [['meditate', 'to still the mind'], ['meditation', 'disciplined stillness of mind'], ['premeditated', 'thought over beforehand']],
    thought: [['afterthought', 'an idea that comes too late'], ['forethought', 'thinking ahead'], ['thoughtful', 'thinking things through'], ['thoughtless', 'not thinking of others']],
    cat: [['catlike', 'quiet and graceful, like a cat'], ['catnap', 'a short sleep'], ['catty', 'spiteful'], ['copycat', 'a person who imitates'], ['tomcat', 'a male cat'], ['wildcat', 'a cat that was never tamed']],
    al: [['almost', 'very nearly'], ['already', 'before now'], ['also', 'as well'], ['altogether', 'wholly'], ['always', 'at all times']],
    run: [['outrun', 'to run faster than'], ['overrun', 'to spread over'], ['rerun', 'to run again'], ['runaway', 'a person who has run off'], ['runner', 'a person who runs'], ['runway', 'a strip where aircraft take off']],
    un: [['undo', 'to reverse what was done'], ['unfair', 'not fair'], ['unhappiness', 'the state of being unhappy'], ['unhappy', 'not happy'], ['unknown', 'not known']],
    happi: [['happier', 'more happy'], ['happily', 'in a happy way'], ['happiness', 'the state of being happy'], ['unhappiness', 'the state of being unhappy']],
    happy: [['slaphappy', 'cheerfully careless'], ['unhappy', 'not happy']],
    rhythm: [['arrhythmia', 'an uneven heartbeat'], ['biorhythm', 'a cycle in the body'], ['polyrhythm', 'several rhythms at once'], ['rhythmic', 'having a steady beat']]
  };

  const cap = s => s[0].toUpperCase() + s.slice(1);
  const L = window.LEX = {
    shown: { syn: 7, ant: 3 }, families: FAM,
    has: w => !!W[w],
    all: () => Object.keys(W).sort(),
    /* make one of the collection's words the current word. Its forms come with it: alone, a word is its own only form. */
    open(w) {
      const e = W[w];
      if (!e) return false;
      const g = GROUP[w] || { list: [{ w, end: '' }], ring: [0] };
      Object.assign(L, e, {
        roles: g.list.map(f => ({ role: f.name || cap(W[f.w].pos), w: f.w, end: f.end, gloss: W[f.w].short })),
        ring: g.ring, role: g.list.findIndex(f => f.w === w)
      });
      return true;
    }
  };
  let first = '';
  try { first = decodeURIComponent(location.hash.slice(1)).toLowerCase(); } catch (e) { /* an odd address: start on the usual word */ }
  L.open(L.has(first) ? first : 'introspection');
}
