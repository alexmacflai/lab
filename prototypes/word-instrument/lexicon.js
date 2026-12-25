/* The dictionary: a collection of words built from open sources by tools/build-lexicon.js. The page starts
   with the list of words alone, lexicon-index.js, so that Find works at once; what the lenses show of a word
   comes from data/ when the word is first wanted, 200 words to a file. Any word can be the current word;
   window.LEX always holds the current one, and every lens reads it. The words are Princeton's core WordNet list, the 31 words first chosen for being awkward in
   different ways, and the forms of all of them. Closeness runs from 0 (far) to 1 (near). */
{
  /* without a prototype, so that a word such as constructor is looked up like any other */
  const W = Object.create(null), FAM = Object.create(null);

  /* 'in|tro|spec|tion' and 'ˌɪn trə ˈspɛk ʃən' become syllables with their letters, sounds and stress */
  /* əl before a consonant or the end is one sound, the l that carries a syllable on its own, as the voice has it */
  const SOUND = /tʃ|dʒ|eɪ|aɪ|ɔɪ|aʊ|əʊ|ɪə|eə|ʊə|əl(?![aeiouɑɒæɔəɛɜɪʊʌ])|.ː|./gu;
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
      word, pos, short, say: d.say, senses: d.senses, example: d.ex || '', collocations: d.phr || [], origin: d.origin, rootOrigin: d.rootOrigin,
      morphemes: pieces(d.parts), ...spoken(d.syl, d.ipa), synonyms: d.syn || [], antonyms: d.ant || [],
      /* the words that are forms of this one, itself among them, shortest first: word, the ending it adds to
         the shared stem, word class, short meaning and, for some nouns, what sort of thing it names. Alone, a word is its own only form. */
      forms: d.g || [[word, '', pos, short]]
    };
  }
  const INDEX = window.LEXINDEX, ALL = INDEX.words, AT = Object.create(null);
  ALL.forEach((w, i) => { AT[w] = i; });
  /* the index ignores capitals: Bible sits between bible's neighbours and is found by typing bible */
  const low = s => s.toLowerCase(), BY = Object.create(null);
  for (const w of ALL) if (!BY[low(w)] || w === low(w)) BY[low(w)] = w;

  /* The files of data/. A words file is found by the word's place in the list; a pieces file holds the pieces
     from its first one up to the next file's first. Each file hands itself over by calling LEX.take. */
  const got = Object.create(null), wait = Object.create(null);
  const name = (kind, n) => `data/${kind === 'w' ? 'words' : 'pieces'}-${String(n).padStart(3, '0')}.js`;
  const wordsFile = w => Math.floor(AT[w] / INDEX.per);
  function piecesFile(id) {
    let a = 0, b = INDEX.pieces.length - 1;
    while (a < b) { const m = (a + b + 1) >> 1; if (INDEX.pieces[m] <= id) a = m; else b = m - 1; }
    return a;
  }
  function load(kind, n, then) {
    const k = kind + n;
    if (got[k]) { then?.(); return; }
    if (wait[k]) { if (then) wait[k].push(then); return; }
    wait[k] = then ? [then] : [];
    const s = document.createElement('script');
    s.src = name(kind, n);
    /* a file that does not arrive is asked for again the next time it is wanted */
    s.onerror = () => { delete wait[k]; s.remove(); };
    document.head.append(s);
  }

  const cap = s => s[0].toUpperCase() + s.slice(1);
  let first = '', asked = 0;
  const L = window.LEX = {
    shown: { syn: 7, ant: 3 }, families: FAM,
    has: w => w in AT,
    /* the entry a word names, whatever its capitals */
    find: w => w in AT ? w : BY[low(w)] || null,
    all: () => ALL.slice(),
    /* whether a word's details have arrived */
    loaded: w => !!W[w],
    /* whether the words that share a piece have arrived */
    pieced: id => !!got['p' + piecesFile(id)],
    /* ask for a word's details ahead of need, with the sections before and after its own, where the reader
       is likeliest to go next */
    fetch(w) {
      if (!(w in AT)) return;
      const n = wordsFile(w), last = Math.floor((ALL.length - 1) / INDEX.per);
      load('w', n);
      if (n > 0) load('w', n - 1);
      if (n < last) load('w', n + 1);
    },
    /* do something once a word's details are here: at once if they are. Only the last thing asked for is done,
       so a slow file cannot bring back a word the reader has already left. */
    ready(w, then) {
      const mine = ++asked;
      if (!(w in AT)) return;
      load('w', wordsFile(w), () => { if (mine === asked) then(); });
    },
    /* a file of data/ arrives */
    take(kind, n, data) {
      if (kind === 'w') for (const [word, d] of Object.entries(data)) add(word, d.pos, d.short, d);
      else Object.assign(FAM, data);
      got[kind + n] = true;
      const q = wait[kind + n] || [];
      delete wait[kind + n];
      if (first && W[first] && !L.word) L.open(first);
      q.forEach(f => f());
      if (kind === 'p') L.onPieces?.();
    },
    /* make one of the loaded words the current word. Its forms come with it, and the files its forms and its
       pieces are in are asked for, so that Transform and Dissect have them when they are opened. */
    open(w) {
      const e = W[w];
      if (!e) return false;
      const { forms, ...rest } = e;
      Object.assign(L, rest, {
        roles: forms.map(([fw, end, pos, short, kind]) => ({ role: cap(pos), kind, w: fw, end, gloss: short })),
        ring: forms.map((_, i) => i), role: forms.findIndex(f => f[0] === w)
      });
      L.fetch(w);
      forms.forEach(f => { if (f[0] in AT) load('w', wordsFile(f[0])); });
      e.morphemes.forEach(m => load('p', piecesFile(m.id)));
      return true;
    }
  };
  /* The page opens on the word its address names, or on the usual one. That word's file is written into the
     page here, so that it is read before the scripts that follow and they find a current word. */
  try { first = L.find(decodeURIComponent(location.hash.slice(1))); } catch (e) { /* an odd address: start on the usual word */ }
  first = first || 'introspection';
  wait['w' + wordsFile(first)] = [];
  document.write(`<script src="${name('w', wordsFile(first))}"><\/script>`);
}
