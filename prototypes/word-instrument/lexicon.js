/* The dictionary: a collection of words built from open sources by tools/build-lexicon.js, which writes
   lexicon-data.js. Any of them can be the current word; window.LEX always holds the current one, and every
   lens reads it. The words are Princeton's core WordNet list, the 31 words first chosen for being awkward in
   different ways, and the forms of all of them. Closeness runs from 0 (far) to 1 (near). */
{
  /* without a prototype, so that a word such as constructor is looked up like any other */
  const W = Object.create(null), GROUP = Object.create(null);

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
      word, pos, short, senses: d.senses, example: d.ex || '', collocations: d.phr || [], origin: d.origin, rootOrigin: d.rootOrigin,
      morphemes: pieces(d.parts), ...spoken(d.syl, d.ipa), synonyms: d.syn || [], antonyms: d.ant || []
    };
  }
  /* words that are forms of one another: each with the ending it adds to the shared stem, shortest first.
     ring is the order they take round the ring of forms, from the top. */
  function forms(list, ring, names = Object.create(null)) {
    const g = { list: list.map(([w, end]) => ({ w, end, name: names[w] })), ring: ring || list.map((_, i) => i) };
    list.forEach(([w]) => { GROUP[w] = g; });
  }

  const DATA = window.LEXDATA, FAM = DATA.fam;
  for (const [word, d] of Object.entries(DATA.words)) add(word, d.pos, d.short, d);
  for (const g of DATA.groups) forms(g);

  /* the index ignores capitals: Bible sits between bible's neighbours and is found by typing bible */
  const low = s => s.toLowerCase(), BY = Object.create(null);
  for (const w of Object.keys(W)) if (!BY[low(w)] || w === low(w)) BY[low(w)] = w;
  const ALL = Object.keys(W).sort((a, b) => (low(a) < low(b) ? -1 : low(a) > low(b) ? 1 : a < b ? -1 : 1));

  const cap = s => s[0].toUpperCase() + s.slice(1);
  const L = window.LEX = {
    shown: { syn: 7, ant: 3 }, families: FAM,
    has: w => !!W[w],
    /* the entry a word names, whatever its capitals */
    find: w => W[w] ? w : BY[low(w)] || null,
    all: () => ALL.slice(),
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
  try { first = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* an odd address: start on the usual word */ }
  L.open(L.find(first) || 'introspection');
}
