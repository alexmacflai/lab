/* Builds lexicon-index.js and data/, the words the prototype reads, from open sources:
   WordNet (meanings, examples, synonyms, antonyms, related forms), Wiktionary through Kaikki (what WordNet
   lacks, and the pieces of a word), Datamuse (the words most often found beside a word), the TeX hyphenation
   patterns (syllable breaks in the spelling) and eSpeak NG (the sounds and their stress).
   Run: npm install, then node build-lexicon.js. See README.md for where each source file comes from. */
const fs = require('fs'), path = require('path');
const WN = require('./wordnet.js'), hyphen = require('hyphen/en-us');
const REVIEW = require('./sources/dissect-review.js'), FORMS = require('./sources/forms-review.js');
/* the pieces written out for words the rules leave whole; an entry in the review wins over one here */
REVIEW.split = { ...require('./sources/dissect-pieces.js').split, ...REVIEW.split };
REVIEW.fix = { ...require('./sources/dissect-roots.js').fix, ...REVIEW.fix };
/* objects without a prototype, so that words such as constructor are looked up like any other */
const src = f => Object.assign(Object.create(null), JSON.parse(fs.readFileSync(path.join(__dirname, 'sources', f), 'utf8')));
const WK = src('wiktionary.json'), DM = src('datamuse.json'), SAID = src('espeak.json');
const AF = fs.existsSync(path.join(__dirname, 'sources', 'affixes.json')) ? src('affixes.json') : Object.create(null);
const WORDS = Object.keys(WK).sort(), IN = new Set(WORDS);

const uniq = a => [...new Set(a)];
const POSNAME = { adj: 'adjective', adv: 'adverb', conj: 'conjunction', intj: 'interjection', prep: 'preposition', pron: 'pronoun', det: 'determiner', num: 'numeral' };
const sentence = s => { s = s.trim().replace(/\s+/g, ' '); return s ? s[0].toUpperCase() + s.slice(1) + (/[.!?]$/.test(s) ? '' : '.') : ''; };
const brief = s => s.replace(/\s*\([^)]*\)/g, '').split(';')[0].trim();
const plainWord = w => /^[a-z][a-z' -]*$/.test(w);
const firstDef = (w, pos) => { const all = WN.lookup(w), s = all.find(x => x.pos === pos) || all[0]; return s ? brief(s.def) : WK[w] && WK[w].senses[0] ? brief(WK[w].senses[0].def).replace(/\.$/, '') : ''; };

/* ---- Define: the word class WordNet uses most, its senses, one example ---- */
/* an example written by hand stands in where no source has one */
const DEFINE = require('./sources/define-review.js'), PRON = require('./sources/pronounce-review.js'), align = require('./align.js');
const own = (o, k) => Object.hasOwn(o, k) ? o[k] : undefined;
/* what sort of thing a noun names, from the WordNet file its first meaning is kept in: the ring of forms uses it
   to tell a word's nouns apart, as analyst, a person, from analysis, an act. Sorts too broad to help are left out */
const NOUNS = { 4: 'act', 5: 'animal', 6: 'thing', 7: 'quality', 9: 'idea', 11: 'event', 12: 'feeling', 13: 'food', 14: 'group', 15: 'place', 18: 'person', 20: 'plant', 22: 'process', 26: 'state', 27: 'substance', 28: 'time' };
function meaning(word) {
  const all = WN.lookup(word), wk = WK[word];
  if (all.length) {
    const by = {}; all.forEach(s => (by[s.pos] ||= []).push(s));
    const order = ['noun', 'verb', 'adjective', 'adverb'], tagged = p => by[p].filter(s => s.tagged).length;
    const counted = Object.keys(by).sort((a, b) => tagged(b) - tagged(a) || order.indexOf(a) - order.indexOf(b))[0], pos = by[own(DEFINE.as, word)] ? DEFINE.as[word] : counted, mine = by[pos];
    const lead = own(DEFINE.lead, word); if (lead) mine.sort((a, b) => b.def.includes(lead) - a.def.includes(lead));
    const stem = new RegExp('\\b' + word.slice(0, Math.max(3, word.length - 2)), 'i');
    const ex = own(DEFINE.better, word) || mine.flatMap(s => s.ex).find(e => stem.test(e) && e.split(' ').length > 3) || (wk && wk.examples[0]) || '';
    return { pos, kind: pos === 'noun' ? NOUNS[mine[0].lex] : undefined, senses: mine.slice(0, 5).map(s => sentence(s.def)), short: brief(mine[0].def), ex: sentence(ex || (Object.hasOwn(DEFINE.ex, word) && DEFINE.ex[word]) || ''), mine, from: 'WordNet' };
  }
  if (!wk) throw new Error('No source has ' + word);
  const p = wk.pos[0], pos = POSNAME[p] || p, mine = wk.senses.filter(s => s.pos === p);
  return { pos, senses: mine.slice(0, 5).map(s => sentence(s.def)), short: brief(mine[0].def).replace(/\.$/, '').replace(/^./, c => c.toLowerCase()), ex: sentence(wk.examples[0] || (Object.hasOwn(DEFINE.ex, word) && DEFINE.ex[word]) || ''), mine: [], from: 'Wiktionary' };
}

/* ---- Define: the words most often found beside it ---- */
const DULL = new Set(['such', 'much', 'more', 'most', 'less', 'least', 'own', 'only', 'same', 'other', 'many', 'few', 'self', 'due', 'further', 'next', 'greatest', 'first', 'last', 'whole', 'total', 'little', 'mere', 'second', 'better', 'best', 'greater', 'closer']);
function beside(word, pos) {
  const near = (DM[word] || []).filter(w => !DULL.has(w) && plainWord(w)).slice(0, 5);
  if (near.length) return near.map(w => (pos === 'adjective' ? `${word} ${w}` : `${w} ${word}`));
  return ((WK[word] || {}).usage || []).filter(u => new RegExp('(^| )' + word + '( |$)').test(u) && /^\S+ \S+( \S+)?$/.test(u) && !/,|^(to|a|an|the) /.test(u)).slice(0, 5);
}

/* ---- Compare: synonyms by how near they sit in WordNet, antonyms by how they were reached.
   Only single words that the dictionary holds are listed: a great deal of, or old-fashioned, are left out ---- */
function compare(word, m) {
  const self = w => w.toLowerCase() === word, seen = new Set([word]), syn = [], ant = [];
  /* a word the dictionary does not hold is not listed: every word shown can be opened */
  const take = (list, w, c, gloss) => { const k = w.toLowerCase(); if (seen.has(k) || !plainWord(w) || /[ -]/.test(w) || !(IN.has(w) || IN.has(k))) return false; seen.add(k); list.push([IN.has(w) ? w : k, +c.toFixed(2), gloss]); return true; };
  const near = [], close = [], loose = [], direct = [], viaSense = [], viaCluster = [];
  m.mine.forEach((s, i) => {
    const me = s.words.findIndex(self) + 1;
    s.words.forEach(w => (i === 0 ? near : close).push([w, brief(s.def)]));
    for (const p of s.ptrs) {
      const t = WN.synset(p.pos, p.off);
      if (p.sym === '!' && (!p.src || p.src === me)) { direct.push([t.words[p.tgt - 1], brief(t.def)]); t.words.forEach(w => viaSense.push([w, brief(t.def)])); }
      if ((p.sym === '@' || p.sym === '&' || p.sym === '^') && i < 2) t.words.forEach(w => loose.push([w, brief(t.def)]));
      if (p.sym === '&') for (const q of t.ptrs) if (q.sym === '!') { const u = WN.synset(q.pos, q.off); viaCluster.push([u.words[q.tgt - 1], brief(u.def)]); }
    }
  });
  /* an opposite reached through a related form: introspection, introspective, extrospective, extrospection */
  const viaForm = [];
  for (const s of m.mine) for (const p of s.ptrs) if (p.sym === '+') {
    const r = WN.synset(p.pos, p.off);
    for (const q of r.ptrs) if (q.sym === '!' && (!q.src || q.src === p.tgt)) {
      const o = WN.synset(q.pos, q.off);
      for (const b of o.ptrs) if (b.sym === '+' && (!b.src || b.src === q.tgt)) { const back = WN.synset(b.pos, b.off); if (back.pos === m.pos) viaForm.push([back.words[b.tgt - 1], brief(back.def)]); }
    }
  }
  const wk = WK[word] || { synD: [], antD: [], antT: [] };
  let n = 0; for (const [w, g] of near) if (n < 4 && take(syn, w, 0.96 - n * 0.02, g)) n++;
  n = 0; for (const [w, g] of [...close, ...wk.synD.map(w => [w, firstDef(w, m.pos)])]) if (n < 4 && take(syn, w, 0.76 - n * 0.04, g)) n++;
  n = 0; for (const [w, g] of loose) if (syn.length < 10 && take(syn, w, 0.5 - n * 0.04, g)) n++;
  n = 0; for (const [w, g] of direct) if (take(ant, w, 0.96 - n * 0.02, g)) n++;
  n = 0; for (const [w, g] of viaForm) if (take(ant, w, 0.86 - n * 0.02, g)) n++;
  n = 0; for (const w of [...wk.antD, ...wk.antT]) if (n < 4 && take(ant, w, 0.78 - n * 0.04, firstDef(w, m.pos))) n++;
  n = 0; for (const [w, g] of [...viaSense, ...viaCluster]) if (ant.length < 9 && take(ant, w, 0.56 - n * 0.04, g)) n++;
  return { syn, ant: ant.slice(0, 9) };
}

/* ---- Dissect: words that came whole from Latin ----
   Design was never put together in English: it came as Latin designare, de + signare. Wiktionary gives such a
   word no English pieces, but it names the Latin word it came from and often that word's two parts with their
   meanings. A word is split here when its Latin ancestor starts with a Latin prefix that the word still starts
   with, and either Wiktionary states the two parts or what follows the prefix is a root from the list below.
   So de + sign and con + tain are found, and decorate, whose Latin is decus and not de-, is left whole. */
const plainLa = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^-|-$/g, '');
/* each prefix: the spellings it takes before different letters, longest first; the Latin words Wiktionary may
   name it by; a short meaning */
const LAPRE = [
  ['de-', ['de'], ['de'], 'down, away'], ['con-', ['con', 'com', 'col', 'cor', 'co'], ['con', 'com', 'cum', 'co'], 'together, with'],
  ['sub-', ['sub', 'suc', 'suf', 'sug', 'sup', 'sus'], ['sub'], 'under'], ['in-', ['in', 'im', 'il', 'ir'], ['in'], 'in, into'],
  ['ex-', ['ex', 'ef', 'e'], ['ex', 'e'], 'out'], ['re-', ['red', 're'], ['re', 'red'], 'back, again'], ['pro-', ['pro'], ['pro'], 'forward'],
  ['pre-', ['pre'], ['prae'], 'before'], ['per-', ['per'], ['per'], 'through'], ['trans-', ['trans', 'tra'], ['trans'], 'across'],
  ['ad-', ['ad', 'ac', 'af', 'ag', 'al', 'an', 'ap', 'ar', 'as', 'at', 'a'], ['ad'], 'to, towards'], ['ob-', ['ob', 'oc', 'of', 'op'], ['ob'], 'against, towards'],
  ['dis-', ['dis', 'dif', 'di'], ['dis', 'di'], 'apart'], ['inter-', ['inter'], ['inter'], 'between'], ['ab-', ['abs', 'ab', 'a'], ['ab', 'a', 'abs'], 'away'],
  ['se-', ['se'], ['se'], 'apart'], ['circum-', ['circum'], ['circum'], 'around'], ['super-', ['super'], ['super'], 'over'],
  ['contra-', ['contra'], ['contra'], 'against'], ['intro-', ['intro'], ['intro'], 'inwards'], ['post-', ['post'], ['post'], 'after']
];
/* roots English took from Latin and never used alone, in the spellings they take, with what they meant */
const LAROOT = Object.entries({
  'sign': 'to mark', 'tain tin ten': 'to hold', 'cide cis': 'to cut', 'scribe script': 'to write', 'mit miss': 'to send', 'duce duct': 'to lead',
  'ceive cept cip': 'to take', 'spect spic': 'to look', 'port': 'to carry', 'pose pone posit pound': 'to put', 'tract': 'to pull', 'ject': 'to throw',
  'vert vers': 'to turn', 'fer': 'to carry', 'form': 'shape', 'press': 'to press', 'struct': 'to build', 'clude clus': 'to shut', 'pel puls': 'to drive',
  'rupt': 'to break', 'sist': 'to stand', 'cede ceed cess': 'to go', 'cur curs': 'to run', 'dict': 'to say', 'fect fic fact': 'to make, to do',
  'flect flex': 'to bend', 'fuse fund': 'to pour', 'gress grade': 'to step', 'lect leg': 'to choose, to read', 'move mot': 'to move',
  'pend pens': 'to hang, to weigh', 'ply plic plex': 'to fold', 'quire quest quis': 'to seek', 'sent sens': 'to feel', 'sequ secut': 'to follow',
  'serve serv': 'to keep, to serve', 'solve solut': 'to loosen', 'spire spir': 'to breathe', 'sume sumpt': 'to take up', 'tend tens': 'to stretch',
  'vene vent': 'to come', 'vide vis': 'to see', 'voke voc': 'to call', 'volve volut': 'to roll', 'vince vict': 'to conquer', 'cline': 'to lean',
  'cern cret': 'to separate', 'cord': 'heart', 'cred': 'to believe', 'fide fid': 'to trust', 'fine fin': 'end, limit', 'firm': 'strong',
  'flu flux': 'to flow', 'fort': 'strong', 'fract fring': 'to break', 'gest': 'to carry', 'habit hibit': 'to have, to hold', 'here hes': 'to stick',
  'jure jur': 'to swear', 'late': 'to carry', 'lude lus': 'to play', 'merge mers': 'to dip', 'mand mend': 'to order', 'mute mut': 'to change',
  'nounce nunci': 'to report', 'part': 'part', 'pute put': 'to reckon', 'rect': 'straight, to rule', 'sect': 'to cut', 'sert': 'to join',
  'side sid sess': 'to sit', 'sorb sorpt': 'to suck in', 'sperse spers': 'to scatter', 'stant stance stat stit': 'to stand', 'strict strain': 'to draw tight',
  'sult': 'to leap', 'test': 'to witness', 'tort': 'to twist', 'tribute': 'to give', 'trude trus': 'to push', 'turb': 'to stir up', 'vade vas': 'to go',
  'vive viv': 'to live', 'vail val': 'to be strong'
}).flatMap(([k, m]) => k.split(' ').map(r => [r, m])).sort((a, b) => b[0].length - a[0].length);
const LATAIL = ['ation', 'ition', 'ion', 'ive', 'or', 'ure', 'ent', 'ence', 'ency', 'ant', 'ance', 'ancy', 'ate', 'ible', 'able', 'al', 'ory', 'ity', 'ment', 'ous', 'ic'];
const firstClause = g => g.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').split(/[,;]/)[0].trim();
function latin(word) {
  const wk = WK[word]; if (!wk || !wk.la || !wk.la.length || !/^[a-z]+$/.test(word)) return null;
  const said = wk.plus && wk.plus.map(([x, g]) => [plainLa(x), g]);
  for (const [key, forms, names, meaning] of LAPRE) for (const f of forms) {
    const rest = word.slice(f.length);
    if (!word.startsWith(f) || rest.length < 3 || !wk.la.some(l => plainLa(l).startsWith(f === 'pre' ? 'prae' : f))) continue;
    /* an assimilated prefix doubles the next letter, as in accept and support: af- before anything but f is not one */
    if (forms.length > 1 && f.length === 2 && f !== forms[0] && !['co', 'di', 're'].includes(f) && rest[0] !== f[1]) continue;
    const stated = said && names.includes(said[0][0]) && said[1][0];
    const root = LAROOT.find(([r]) => rest.startsWith(r) && (rest === r || rest === r + 'e' || LATAIL.includes(rest.slice(r.length))));
    if (f.length === 1 && !(stated && root)) continue;
    if (!stated && !root) continue;
    const pre = { txt: f, kind: 'prefix', src: key, said: (stated && firstClause(said[0][1])) || meaning };
    const tail = root && rest !== root[0] && rest !== root[0] + 'e' ? rest.slice(root[0].length) : '';
    const body = tail ? rest.slice(0, -tail.length) : rest;
    const out = [pre, { txt: body, kind: 'root', src: body, stem: body, said: (stated && !tail && firstClause(said[1][1])) || (root ? root[1] : '') }];
    if (tail) out.push({ txt: tail, kind: 'suffix', src: '-' + tail });
    return out;
  }
  return null;
}

/* ---- Dissect: the pieces Wiktionary's etymology names, laid over the letters ---- */
const bare = p => p.replace(/^-|-$/g, '');
function lay(text, pieces, depth = 0) {
  /* a word needs a root: when every piece is written as an affix, the last one is the root */
  let r = pieces.findIndex(p => !/^-|-$/.test(p)); if (r < 0) r = pieces.length - 1;
  let a = 0, b = text.length; const out = [];
  for (let i = 0; i < r; i++) { const t = bare(pieces[i]); if (!text.startsWith(t, a)) return null; out.push({ txt: t, kind: 'prefix', src: pieces[i] }); a += t.length; }
  const tail = [];
  for (let i = pieces.length - 1; i > r; i--) { const t = bare(pieces[i]); if (!text.slice(a, b).endsWith(t)) return null; const kind = /^-/.test(pieces[i]) || (SHORT['-' + t] && (t.length < 4 || !known(t))) ? 'suffix' : 'root'; tail.unshift({ txt: t, kind, src: kind === 'suffix' && !/^-/.test(pieces[i]) ? '-' + t : pieces[i], stem: t }); b -= t.length; }
  if (b <= a) return null;
  const root = text.slice(a, b), stem = bare(pieces[r]);
  /* the root may be a word with pieces of its own */
  const inner = depth < 3 && WK[stem] ? best(root, stem, depth + 1) : null;
  return [...out, ...(inner || [{ txt: root, kind: 'root', src: pieces[r], stem }]), ...tail];
}
function best(text, word, depth = 0) {
  if (text === word && Object.hasOwn(REVIEW.split, word)) return handPieces(word);
  const tries = ((WK[word] || {}).piecesAll || []).map(p => lay(text, p, depth)).filter(Boolean);
  if (!tries.length && depth < 3) tries.push(...guess(word).map(p => lay(text, p, depth)).filter(Boolean));
  if (!tries.length && text === word) { const l = latin(word) || auto(word); if (l) tries.push(l); }
  return tries.sort((x, y) => y.length - x.length)[0] || null;
}
/* Where Wiktionary names no pieces, as for disadvantage, the word may still be a known prefix or suffix on
   another word. That is only taken when a source ties the two words: Wiktionary lists the word as made from the
   other, or WordNet links them as opposites (for a prefix) or as derived (for a suffix). So dis + advantage is found and dis + tress is not. */
/* Wiktionary's list does not say which word of that spelling it means: butter is listed under butt for the one
   who butts. So it only counts for a word with a single origin */
const made = (a, b) => ((WK[b] || {}).derWords || []).includes(a) && (WK[a] || {}).origins === 1;
/* WordNet's link counts from a sense people use: its first, or one found in its tagged texts. Not butter, a fighter who butts */
const linked = (a, b, syms) => WN.lookup(a).some(s => (s.rank === 0 || s.tagged) && s.ptrs.some(p => syms.includes(p.sym) && p.tgt && s.words[p.src - 1] === a && WN.synset(p.pos, p.off).words[p.tgt - 1] === b));
const known = w => !!WK[w] || WN.lookup(w).length > 0;
/* prefixes English still makes words with; ad- or ob- came in with their Latin words and are not guessed */
const LIVE = new Set(['anti-', 'co-', 'counter-', 'de-', 'dis-', 'ex-', 'fore-', 'il-', 'im-', 'in-', 'inter-', 'ir-', 'micro-', 'mid-', 'mis-', 'mono-', 'multi-', 'non-', 'out-', 'over-', 'pre-', 're-', 'sub-', 'super-', 'trans-', 'tri-', 'un-', 'under-', 'uni-', 'up-']);
function guess(word) {
  const out = [];
  for (const k of Object.keys(AF)) {
    if (!AF[k]) continue;
    const t = bare(k);
    if (LIVE.has(k) && word.startsWith(t)) { const base = word.slice(t.length); if (base.length > 2 && known(base) && (made(word, base) || linked(word, base, ['!']))) out.push([k, base]); }
    if (/^-/.test(k) && !/-$/.test(k) && t && word.endsWith(t)) {
      const stem = word.slice(0, -t.length);
      /* the base may have lost an e, turned its y to i or doubled its last letter: argue, argument */
      for (const base of [stem, stem + 'e', stem.replace(/i$/, 'y'), stem.replace(/(.)\1$/, '$1')]) if (base.length > 2 && base !== word && known(base) && (made(word, base) || linked(word, base, ['+', '\\']))) { out.push([base, k]); break; }
    }
  }
  return out;
}

/* ---- Dissect: the hand review of which words split ----
   The sources leave a word whole when Wiktionary names no pieces and no source ties it to a shorter word. Three
   rules in this file split it: the hand table in sources/dissect-review.js, English endings and prefixes on a
   word the dictionary holds, and Latin prefixes, roots and endings. Each rule has a veto list in the same file. */
const handPieces = word => {
  const list = REVIEW.split[word];
  if (!list.length) return null;
  const out = list.map(x => { const [txt, kind, ...m] = x.split(':'); return { txt, kind, src: kind === 'suffix' ? '-' + txt : kind === 'prefix' ? txt + '-' : txt, said: m.join(':') || undefined, stem: kind === 'root' ? txt : undefined }; });
  if (out.map(p => p.txt).join('') !== word) throw new Error('Hand pieces do not spell ' + word);
  return out;
};
const ENDINGS = ['ability', 'isation', 'ization', 'ness', 'ment', 'less', 'hood', 'able', 'ible', 'ful', 'ism', 'ist', 'ize', 'ise', 'ing', 'ed', 'ly'];
const stems = st => [st, st + 'e', st.replace(/i$/, 'y'), st.replace(/(.)\1$/, '$1')];
const classOf = (w, c) => WN.lookup(w).some(x => x.pos === c);
function autoEnd(word) {
  for (const t of ENDINGS) {
    if (!word.endsWith(t) || word.length < t.length + 4) continue;
    const suffix = t === 'isation' || t === 'ization' ? 'ation' : t, cut = word.length - suffix.length;
    for (const b of stems(word.slice(0, cut))) {
      if (b.length < 4 || b === word || !IN.has(b)) continue;
      if ((t === 'ing' || t === 'ed' || t === 'able' || t === 'ible') && !classOf(b, 'verb') && !(t === 'able' && classOf(b, 'noun'))) continue;
      if ((t === 'ness' || t === 'ly') && !classOf(b, 'adjective')) continue;
      if ((t === 'ize' || t === 'ise') && !(classOf(b, 'adjective') || classOf(b, 'noun'))) continue;
      if ((t === 'isation' || t === 'ization') && !/iz?s?e$/.test(b)) continue;
      return [{ txt: word.slice(0, cut), kind: 'root', src: b, stem: b }, { txt: suffix, kind: 'suffix', src: '-' + suffix }];
    }
  }
  return null;
}
const AUTOPRE = ['un', 'non', 'anti', 'ir', 'il'];
function auto(word) {
  if (!/^[a-z]+$/.test(word) || REVIEW.veto.has(word)) return null;
  for (const p of AUTOPRE) if (word.startsWith(p) && word.length > p.length + 3) {
    const rest = word.slice(p.length), whole = IN.has(rest) && rest.length >= 4;
    const inner = whole ? (best(rest, rest, 1) || autoEnd(rest)) : autoEnd(rest);
    const base = inner || (whole ? [{ txt: rest, kind: 'root', src: rest, stem: rest }] : null);
    if (base) return [{ txt: p, kind: 'prefix', src: p + '-' }, ...base];
  }
  return autoEnd(word) || latinGuess(word);
}
/* Latin parts without a Latin ancestor on record: a prefix, a root from the two lists and an ending */
const LATAILS = new Set(['', 'e', 'ate', 'ation', 'ition', 'ive', 'ative', 'itive', 'ure', 'ous', 'ious', 'al', 'ial', 'ual', 'ary', 'ory', 'ity', 'ty', 'ic', 'ical', 'ile', 'ule', 'ular', 'acle', 'icle', 'ude', 'ent', 'ant', 'ence', 'ance', 'ency', 'ancy', 'ize', 'ise', 'ify', 'or', 'ion', 'sion', 'tion', 'ment', 'ism', 'ist', 'able', 'ible', 'ly', 'ity']);
const ROOTS2 = Object.entries(REVIEW.roots).flatMap(([k, m]) => k.split(' ').map(r => [r, m]));
const ALLROOTS = [...LAROOT, ...ROOTS2].filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).sort((a, b) => b[0].length - a[0].length);
function latinGuess(word) {
  if (word.length < 6) return null;
  let best = null;
  for (const [key, forms, , meaning] of [['', [''], 0, ''], ...LAPRE]) for (const f of forms) {
    if (f && (f.length < 2 || !word.startsWith(f))) continue;
    const rest = word.slice(f.length);
    if (rest.length < 3) continue;
    for (const [r, said] of ALLROOTS) {
      if (r.length < 3 || !rest.startsWith(r)) continue;
      const tail = rest.slice(r.length);
      if (!LATAILS.has(tail) || (!f && !tail)) continue;
      const score = f.length + r.length + tail.length;
      if (!best || score > best.score) best = { score, f, r, tail, key, meaning, said };
      break;
    }
  }
  if (!best) return null;
  const { f, r, tail, key, meaning, said } = best;
  const body = tail === 'e' ? r + 'e' : r, end = tail === 'e' ? '' : tail;
  const out = [];
  if (f) out.push({ txt: f, kind: 'prefix', src: key, said: meaning });
  out.push({ txt: body, kind: 'root', src: body, stem: body, said });
  if (end) out.push({ txt: end, kind: 'suffix', src: '-' + end });
  return out;
}
/* ---- Dissect: what each piece means, in a few words ----
   Wiktionary's senses for a prefix or suffix are written for a dictionary entry and run to a line or more:
   under a piece there is room for a few words. So the common ones are written here by hand, by the class of
   word they make where that changes the meaning. Others fall back on Wiktionary's sense, cut to its core. */
const SHORT = {
  '-ly': { adverb: 'in this way', adjective: 'like, typical of', '*': 'in this way' }, '-ally': 'in this way', '-ness': 'the state of being',
  '-er': { adjective: 'more', '*': 'one who, that which' }, '-or': 'one who, that which', '-ing': { adjective: 'doing', '*': 'the act or its result' },
  '-ion': 'the act or its result', '-ation': 'the act or its result', '-ition': 'the act or its result', '-sion': 'the act or its result', '-tion': 'the act or its result',
  '-al': { noun: 'the act of', '*': 'relating to' }, '-ial': 'relating to', '-ual': 'relating to', '-able': 'able to be', '-ible': 'able to be',
  '-y': { noun: 'the state or act of', '*': 'full of, like' }, '-ity': 'the quality of being', '-ty': 'the quality of being',
  '-ive': 'tending to', '-ative': 'tending to', '-itive': 'tending to', '-ed': 'having, having been', '-less': 'without',
  '-ful': { noun: 'as much as fills', '*': 'full of' }, '-ist': 'one who practises or believes', '-ic': 'relating to', '-ical': 'relating to', '-atic': 'relating to',
  '-ment': 'the act or its result', '-ism': 'a practice, belief or condition', '-ous': 'full of, having', '-ious': 'full of, having', '-eous': 'full of, having',
  '-ize': 'to make, to become', '-ise': 'to make, to become', '-ish': 'somewhat, like', '-ant': { noun: 'one who, that which', '*': 'doing' }, '-ent': { noun: 'one who, that which', '*': 'doing' },
  '-ance': 'the state or act of', '-ence': 'the state or act of', '-ancy': 'the state of being', '-ency': 'the state of being', '-cy': 'the state of being',
  '-ate': { verb: 'to make, to do', noun: 'one who, that which', '*': 'having' }, '-ship': 'the state or skill of', '-age': 'the act, result or collection of',
  '-ary': { noun: 'one who, a place for', '*': 'relating to' }, '-ory': { noun: 'a place for', '*': 'relating to' }, '-ee': 'one who receives the action', '-ar': 'relating to',
  '-man': 'a person who', '-t': 'the act or state of', '-th': 'the act or state of', '-like': 'resembling', '-en': { verb: 'to make, to become', '*': 'made of' },
  '-hood': 'the state of being', '-dom': 'the state or realm of', '-ure': 'the act or its result', '-ify': 'to make', '-fy': 'to make',
  '-ian': 'relating to, one who', '-an': 'relating to, one who', '-ward': 'in the direction of', '-wards': 'in the direction of', '-wise': 'in the manner of',
  '-some': 'tending to', '-let': 'a small one', '-ling': 'a small one', '-ette': 'a small one', '-ess': 'a female', '-eer': 'one who works with', '-ier': 'one who works with',
  '-ery': 'a place, practice or collection', '-ry': 'a place, practice or collection', '-oid': 'resembling', '-logy': 'the study of', '-ology': 'the study of',
  '-graphy': 'writing, recording', '-ics': 'the study or practice of', '-itis': 'inflammation', '-ile': 'able to, relating to', '-ine': 'relating to', '-ose': 'full of',
  '-ster': 'one who', '-most': 'furthest', '-fold': 'times', '-proof': 'resistant to', '-free': 'without', '-worthy': 'deserving',
  'un-': { verb: 'to reverse', '*': 'not' }, 're-': 'again, back', 'dis-': 'not, the reverse of', 'non-': 'not', 'mis-': 'wrongly, badly', 'pre-': 'before',
  'in-': 'not', 'im-': 'not', 'il-': 'not', 'ir-': 'not', 'ex-': 'former', 'de-': 'to reverse, to remove', 'pro-': 'in favour of', 'con-': 'together, with', 'com-': 'together, with',
  'per-': 'through', 'sub-': 'under', 'inter-': 'between', 'trans-': 'across', 'over-': 'too much, above', 'under-': 'too little, below', 'out-': 'beyond, outside',
  'anti-': 'against', 'co-': 'together', 'counter-': 'against', 'fore-': 'before, front', 'micro-': 'small', 'mid-': 'middle', 'mono-': 'one', 'uni-': 'one',
  'multi-': 'many', 'super-': 'above, beyond', 'tri-': 'three', 'bi-': 'two', 'semi-': 'half', 'up-': 'up', 'auto-': 'self', 'bio-': 'life', 'tele-': 'far',
  'photo-': 'light', 'geo-': 'earth', 'hyper-': 'over, too much', 'hypo-': 'under', 'poly-': 'many', 'neo-': 'new', 'pseudo-': 'false', 'a-': 'not, without',
  'en-': 'to put into, to make', 'em-': 'to put into, to make', 'be-': 'thoroughly, to make', 'extra-': 'outside, beyond', 'ultra-': 'beyond', 'philo-': 'loving',
  'sym-': 'together', 'syn-': 'together', 'para-': 'beside', 'dia-': 'through', 'epi-': 'upon', 'mal-': 'bad', 'omni-': 'all', 'intro-': 'inwards', 'post-': 'after',
  'ab-': 'away', 'ad-': 'to, towards', 'ob-': 'against, towards', 'se-': 'apart', 'circum-': 'around', 'contra-': 'against', 'demo-': 'people', 'psycho-': 'mind',
  '-ability': 'the ability to be', '-ibility': 'the ability to be', '-tic': 'relating to', '-istic': 'relating to', '-etic': 'relating to', '-ification': 'the act of making', '-ization': 'the act of making', '-isation': 'the act of making',
  '-arian': 'one who, relating to', '-ie': 'a small or dear one', '-el': 'a small one, a tool', '-ard': 'one who is', '-itude': 'the state of being', '-le': 'tending to',
  '-aceous': 'relating to', '-woman': 'a woman who', '-crat': 'one who rules', 'grand-': 'one generation further', 'with-': 'against', 'ant-': 'against', 'anthropo-': 'human',
  '-work': 'things made of or by', '-um': 'a noun ending', '-i-': 'a linking letter', '-o-': 'a linking letter', '-s': 'a linking letter', '-i': 'a linking letter', '-u': 'a linking letter', '-o': 'a linking letter',
  'thermo-': 'heat', 'hydro-': 'water', 'electro-': 'electric', 'aero-': 'air', 'astro-': 'star', 'chrono-': 'time', 'eco-': 'environment', 'homo-': 'same', 'hetero-': 'different'
};
const short = (key, pos) => { const m = SHORT[key]; return !m ? '' : typeof m === 'string' ? m : m[pos] || m['*']; };
/* a sense cut to its core: no asides, no 'Used to form nouns meaning', and only its first clause */
function core(def) {
  let d = def.replace(/\([^)]*\)/g, ' ').replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
  const lead = /^(used|added|appended|attached|suffix used|forms?|forming|creates?|an? \w+ suffix)\b.*?\b(meaning|denoting|indicating|signifying|in the sense of|with the sense of|to mean|expressing|to show)\s+/i;
  if (lead.test(d)) d = d.replace(lead, ''); else d = d.replace(/^used to form (\w+)\b.*$/i, 'forms $1');
  d = d.split(/[;:.]|, (?=(?:or|and|often|especially|usually)\b)/)[0].trim().replace(/^(that|the|a|an) (?=\w+ (of|or) being\b)/i, '');
  return d;
}
/* no piece's meaning runs past a few words: a long one stops at its first joint after the opening words, which
   is a comma, an or, a that, a preposition or a word such as having or used */
const JOINT = /[,;:]| (or|and|that|which|who|whose|when|where|while|especially|usually|of|to|in|into|for|with|by|from|on|at|as|about|than|through|between|over|under|without|within|upon|against|during|inside|outside|toward|towards|along|across|around|after|before|near|typically|usually|[a-z]{3,}ing|[a-z]{3,}ed|used|made|given|held) /g;
function tight(s) {
  if (s.length <= 34) return s;
  const d = s.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().replace(/^any (one )?of (the )?(various|numerous|several|many) /, '');
  if (d.length <= 34) return d;
  let m, at = -1, last = -1;
  JOINT.lastIndex = 0;
  while ((m = JOINT.exec(d))) { last = last < 0 ? m.index : last; if (m.index >= 10 && at < 0) at = m.index; JOINT.lastIndex = m.index + 1; }
  if (at < 0) at = last > 3 ? last : -1;
  return at < 0 ? d : d.slice(0, at).trim();
}
const lower = g => (/^[A-Z][a-z]/.test(g) ? g[0].toLowerCase() + g.slice(1) : g).replace(/\.$/, '');
/* a root that is a word shows that word's meaning in its main class. A long definition gives way to the words
   WordNet lists beside it for the same meaning, as nation has country and land */
function rootGloss(stem) {
  let m; try { m = meaning(stem); } catch (e) { return ''; }
  if (m.short.length <= 34 || !m.mine.length) return m.short;
  const same = m.mine[0].words.filter(w => w !== stem && /^[a-z]+$/.test(w)).slice(0, 2);
  return same.length ? same.join(', ') : firstClause(m.short);
}
function dissect(word, pos) {
  const got = best(word, word) || [{ txt: word, kind: 'root', src: word, stem: word }], gloss = glosses(word, 'pieceGloss'), id = glosses(word, 'pieceId');
  /* a word that came from Latin keeps the Latin sense of its prefix: pro is forward in prospect, not in favour of */
  const la = ((WK[word] || {}).la || []).map(plainLa);
  const fromLatin = p => { const l = LAPRE.find(x => x[1].includes(p.txt)); return l && la.some(w => w.startsWith(p.txt === 'pre' ? 'prae' : p.txt)) ? l : null; };
  return got.map((p, i) => {
    if (p.kind !== 'root') (USED[p.src] ||= []).push(word);
    const rest = got.slice(i + 1).map(q => q.txt).join('');
    let said;
    if (p.said !== undefined) said = p.said;
    else if (gloss[p.src]) said = gloss[p.src].length > 34 ? firstClause(gloss[p.src]) : gloss[p.src];
    else if (p.kind === 'root') {
      /* a root English never used alone, such as spect, takes its Latin meaning; so does one that is also a
         word when this word came from Latin: the port of transport carries, and is no harbour */
      const bound = LAROOT.find(([r]) => r === p.txt), isWord = p.stem && p.stem !== word && (WK[p.stem] || WN.lookup(p.stem).length);
      said = /^-|-$/.test(p.src) && short(p.src, pos) ? short(p.src, pos) : bound && (la.length || !isWord) ? bound[1] : isWord ? rootGloss(p.stem) : '';
    } else if (p.kind === 'prefix' && /^(in|im|il|ir)$/.test(p.txt)) {
      /* in- is not when the word is the opposite of what follows it, as inactive is of active; else it is into */
      const is = (w, c) => WN.lookup(w).some(x => x.pos === c), next = got[i + 1] ? p.txt + got[i + 1].txt : '';
      said = linked(word, rest, ['!']) || pos === 'adjective' || pos === 'adverb' || is(rest, 'adjective') ? 'not' : pos === 'verb' || is(next, 'verb') || is(rest, 'verb') ? 'in, into' : 'not';
    } else if (p.kind === 'prefix' && fromLatin(p)) said = fromLatin(p)[3];
    else said = short(p.src, p.kind === 'prefix' || i === got.length - 1 ? pos : '*') || core(affixMeaning(p, pos, id[p.src], rest));
    /* the hand review comes last: it fills a root the sources left blank and replaces one they got wrong */
    /* a prefix or suffix the sources describe instead of translating ('forms adjectives', 'pre-'), or one that
       carries the wrong sense in one word */
    if (p.kind !== 'root' && got.length > 1 && said === p.txt + '-') said = '';
    const mine = got.length > 1 && ((p.kind === 'root' ? REVIEW.fix[word + ':' + p.txt] ?? (p.said === undefined ? REVIEW.fix[p.txt] : undefined) : undefined) ?? (said ? undefined : REVIEW.fill[word + ':' + p.txt] ?? REVIEW.fill[p.txt]));
    if (mine) { said = mine; if (mine.length > 34) throw new Error('Review meaning too long: ' + p.txt + ' ' + mine); return `${p.txt}:${p.kind}:${mine}`; }
    const final = lower(tight(said)), swap = p.kind !== 'root' && got.length > 1 ? REVIEW.fix[word + ':' + p.txt] ?? REVIEW.affix[p.kind[0] + ':' + p.txt + '|' + final] : undefined;
    return `${p.txt}:${p.kind}:${swap || final}`;
  }).join('|');
}
/* the sense of a prefix or suffix that fits the word: the one Wiktionary names for this word; for a suffix, the
   one that forms the word's class; for a prefix on a word of the same class, the one that names that class, as
   in- means not in inactive; otherwise the first */
const USED = Object.create(null), plainDef = d => d.split(/;\s/)[0].trim().replace(/\.$/, '');
function affixMeaning(p, pos, id, rest) {
  const senses = AF[p.src]; if (!senses) return '';
  const pick = s => s && plainDef(s.def);
  if (id) { const s = senses.find(s => s.id.includes(id)); if (s) return pick(s); }
  const cls = { noun: 'nouns?', verb: 'verbs?', adjective: 'adjectives?', adverb: 'adverbs?' }[pos];
  if (cls && p.kind === 'suffix') { const s = senses.find(s => new RegExp('\\b(form|create|make)(s|ing)?\\b[^.;]*?\\b' + cls + '\\b', 'i').test(s.def)); if (s) return pick(s); }
  if (cls && p.kind === 'prefix' && WN.lookup(rest).some(s => s.pos === pos)) { const s = senses.find(s => new RegExp('\\b' + cls + '\\b', 'i').test(s.def)); if (s) return pick(s); }
  return pick(senses[0]);
}
/* meanings Wiktionary's templates state for a piece, such as hap, 'chance, luck, fortune'. Only the word's own
   templates and those of the words it is made from count: the same piece can mean something else in another
   word, as in- means 'not' in inhuman and 'into' in inspect */
function glosses(word, key, depth = 0, out = {}) {
  const wk = WK[word]; if (!wk || depth > 3) return out;
  for (const p of wk.piecesAll || []) for (const x of p) if (!/^-|-$/.test(x) && x !== word) glosses(x, key, depth + 1, out);
  return Object.assign(out, wk[key] || {});
}

/* ---- Pronounce: eSpeak's sounds gathered into syllables, and the spelling broken to match ---- */
const VOWEL = /[aeiouɑɒæɔəɛɜɪʊʌɐᵻ]/, ONSET = new Set(['pl', 'pr', 'bl', 'br', 'tr', 'dr', 'kl', 'kr', 'gl', 'gr', 'fl', 'fr', 'θr', 'ʃr', 'sp', 'st', 'sk', 'sm', 'sn', 'sl', 'sw', 'tw', 'dw', 'kw', 'gw', 'spr', 'str', 'skr', 'spl', 'skw', 'pj', 'bj', 'tj', 'dj', 'kj', 'fj', 'vj', 'mj', 'nj', 'hj', 'lj', 'sj']);
function sounds(word, said = SAID[word]) {
  let ph = (said || '').trim().split('_').filter(Boolean).map(p => p.replace(/ɹ/g, 'r').replace(/ɡ/g, 'g').replace(/ᵻ/g, 'ɪ').replace(/^([ˈˌ]?)a$/, '$1æ').replace(/ɐ/g, 'ə'))
    .map(p => ({ p: p.replace(/[ˈˌ]/g, ''), mark: (p.match(/[ˈˌ]/) || [''])[0] }));
  /* eSpeak gives the two vowels of dialect or audience as one sound. Written as two they are two syllables, unlike the
     one of fire and fear, or of million, where the i is only a glide */
  const at = align(word, ph.map(x => x.p));
  ph = ph.flatMap((x, i) => {
    const near = word.slice(Math.max(0, at[i][0] - 1), at[i][1] + 2).toLowerCase(), two = x.p === 'aɪə' ? /[iy][aeou]/i.test(word) : x.p === 'iə' && !x.mark && /[iey][aeou]/.test(word.slice(at[i][0], at[i][1] + 1).toLowerCase()) && !/[ln]i(on|a|ou?r)|viou?r|eal/.test(near + word.slice(at[i][1] + 2, at[i][1] + 3));
    return two ? [{ p: x.p.slice(0, -1), mark: x.mark }, { p: 'ə', mark: '' }] : [x];
  });
  const nuclei = ph.map((x, i) => (VOWEL.test(x.p) ? i : -1)).filter(i => i >= 0);
  if (!nuclei.length) throw new Error('No vowel in ' + word + ': ' + said);
  /* as many consonants as can begin a syllable go to the next one */
  const starts = [0];
  for (let k = 1; k < nuclei.length; k++) {
    const between = ph.slice(nuclei[k - 1] + 1, nuclei[k]).map(x => x.p); let take = Math.min(between.length, 3);
    if (between[between.length - 1] === 'ŋ') take = 0;
    while (take > 1 && !ONSET.has(between.slice(between.length - take).join(''))) take--;
    starts.push(nuclei[k] - take);
  }
  return {
    said: starts.map((s, k) => { const part = ph.slice(s, starts[k + 1] ?? ph.length); return (part.find(x => x.mark) || { mark: '' }).mark + part.map(x => x.p).join(''); }),
    syl: breaks(word, starts, nuclei, align(word, ph.map(x => x.p)))
  };
}
/* The spelling, broken where the sounds break. The sources know the customary places, as in be|come and hap|py, but
   can agree on the number of syllables and not on which: a break is used only where each part holds the letters of
   its own vowel. */
const ENDING = /(less|ness|ment|let|ling|ship|ful|ly|like|hood|some|ward)(ness|ly|s)?$/;
function breaks(word, starts, nuclei, at) {
  const n = starts.length, by = own(PRON.syl, word);
  if (by) return by.split('|');
  const fits = t => { let a = 0; return t.every((part, k) => { const [x, y] = at[nuclei[k]], from = a; a += part.length; return /[aeiouy]/i.test(part) ? x === y || (x < a && y > from) : x === y; }); };
  for (const t of [hyphen.hyphenateSync(word, { hyphenChar: '|' }).split('|'), (WK[word] || {}).syl]) if (t && t.length === n && t.join('') === word && fits(t)) return t;
  /* neither does: break before the letters of the first sound of each syllable, and between two that are the same.
     An s stays with the vowel before it, as in his|to|ry, but for a prefix, as in re|start, and an ending stays whole. */
  const cuts = starts.slice(1).map((s, k) => {
    const [a, b] = at[s], prev = at[s - 1], onset = s < nuclei[k + 1], before = word.slice(0, a);
    const end = word.slice(a).search(ENDING), whole = end > 0 && a + end < at[nuclei[k + 1]][0] ? a + end : -1;
    if (prev[0] === a && prev[1] === b && b > a) return b;
    if (whole > 0) return whole;
    if (!onset && /ll$/.test(before)) return a - 1;
    if (onset && b - a > 1 && word[a] === word[a + 1]) return a + 1;
    return onset && word[a] === 's' && b === a + 1 && s + 1 < nuclei[k + 1] && /[aeiouy]$/.test(before) && !/^(un)?(re|de|pre|pro)$/.test(before) ? b : a;
  });
  for (let k = cuts.length - 1, top = word.length; k >= 0; top = cuts[k--]) cuts[k] = Math.max(k + 1, Math.min(cuts[k], top - 1));
  return [0, ...cuts].map((c, k) => word.slice(c, cuts[k] ?? word.length));
}

/* a word written in parts, such as credit card or X-ray, is broken part by part, each part keeping its space or hyphen */
function pronounce(word) {
  const parts = word.match(/[^ -]+[ -]?/g), said = (SAID[word] || '').trim().split(' ');
  if (parts.length < 2 || parts.length !== said.length) return sounds(word);
  const out = { said: [], syl: [] };
  parts.forEach((part, i) => {
    const bare = part.replace(/[ -]$/, ''), { said: s, syl: b } = sounds(bare, said[i]);
    b[b.length - 1] += part.slice(bare.length); out.said.push(...s); out.syl.push(...b);
  });
  return out;
}

/* ---- Transform: the words of the collection that are forms of one another ---- */
function families(entries) {
  /* a word that is another word with a whole word after it, as necktie is neck and tie, is a compound and not a
     form. Endings that are also words, such as less and ship, do not count, nor does a doubled letter, as in mapping */
  const ENDS = new Set('able ally ance ation less like ness ship hood ward wards ways wise some fold most ling ette ology'.split(' '));
  const compound = (a, b) => { if (a.length > b.length) [a, b] = [b, a]; const rest = b.slice(a.length).replace(/^-/, ''); return a.length >= 3 && b.startsWith(a) && rest.length >= 4 && rest[0] !== a[a.length - 1] && !ENDS.has(rest) && (IN.has(rest) || WN.lookup(rest).length > 0); };
  const link = Object.create(null), tied = new Map(), setOf = w => { if (!tied.has(w)) tied.set(w, FORMS.setOf(w)); return tied.get(w); };
  const join = (a, b) => { if (a !== b && IN.has(a) && IN.has(b) && setOf(a) === setOf(b) && !compound(a, b)) { (link[a] ||= new Set()).add(b); (link[b] ||= new Set()).add(a); } };
  const shared = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
  /* forms share at least four letters and all but the last two of the shorter word, as happy and happiness do;
     a word shorter than that is whole inside the other, as run in runner. A common start alone, as in introspect
     and introvert, or form and forge, does not make two words forms */
  const kin = (a, b) => { const n = Math.min(a.length, b.length), s = shared(a, b); return n < 4 ? s === n : s >= Math.max(4, n - 2); };
  /* or they are the same stem under different suffixes, as decide and decision are once -ion is taken off: up to
     three suffixes come off each word, and what is left must match but for its last letter or two. The start of
     the word has to match, so unhappy is not a form of happy. Wiktionary's related and derived words are only
     taken on this test: its lists also hold compounds and loose relatives */
  const SUF = 'able ability al ally ance ancy ant ary ate ation ative ator cy dom ed ee en ence ency ent er ery ful hood ial ian ibility ible ic ical ication ification ify fy ing ion ious eous isation ise ish ism ist istic ition ity ive ization ize less ly ment ness or ory ous ship sion tion ty ual ure y th ety iety ality osity itude'.split(' ');
  const strips = w => { const out = new Set([w]); let cur = [w]; for (let d = 0; d < 3; d++) { const nx = []; for (const x of cur) for (const f of SUF) if (x.length >= f.length + 3 && x.endsWith(f)) { const y = x.slice(0, -f.length); if (!out.has(y)) { out.add(y); nx.push(y); } } cur = nx; } return [...out]; };
  const match = (b, c) => { if (b.length < c.length) [b, c] = [c, b]; if (b === c) return true; const sh = shared(b, c); return b.startsWith(c) ? b.length - c.length === 1 && b[b.length - 1] === c[c.length - 1] : sh >= 3 && c.length - sh <= 2 && b.length - sh <= 2 && b.length - c.length <= 1; };
  const suffixed = (a, b) => a !== b && /^[a-z]+$/.test(a) && /^[a-z]+$/.test(b) && strips(a).some(x => strips(b).some(y => !(x === a && y === b) && match(x, y)));
  /* A word's origin is a looser tie than the other two: Wiktionary makes designation from design, which is how
     the word was built and not what it means today. The origin counts when the ending is one English still
     adds freely, as in absorbing, thankless or neutralize, or when the stem's own entry lists the word as made from it */
  const PLAIN = /(ing|ed|er|ly|ness|less|able|ful|ish|ize|ise|ism|ist|ess|ology)$/;
  for (const w of WORDS) {
    for (const s of WN.lookup(w)) for (const p of s.ptrs) if (p.sym === '+' || p.sym === '\\') { const o = WN.synset(p.pos, p.off).words[p.tgt - 1]; if (o && (kin(w, o) || suffixed(w, o))) join(w, o); }
    for (const o of [...((WK[w] || {}).relWords || []), ...((WK[w] || {}).derWords || [])]) if (IN.has(o) && suffixed(w, o)) join(w, o);
    for (const p of (WK[w] || {}).piecesAll || []) { const stem = bare(p[0]); if (!/^-|-$/.test(p[0]) && kin(w, stem) && (PLAIN.test(w) || ((WK[stem] || {}).derWords || []).includes(w))) join(w, stem); }
  }
  /* Links chain: common leads to commune, and commune to communicate, until one group holds 28 words. A group
     of more than eight is taken apart again. Each word looks for the word it is made from: a shorter word of
     the group, linked to it, that it comes down to when one suffix is taken off, the closest in spelling first.
     A word made from none of the others starts a group, and the words made from it, straight or through
     another, are its group. A group still over eight is cut once more below its first word: that word keeps
     the words made straight from it that have made no others, and each one that has stands with its own. So
     common keeps commonly and commonness, and communicate has communication and communicative. */
  const one = w => SUF.filter(f => w.length >= f.length + 3 && w.endsWith(f)).map(f => w.slice(0, -f.length));
  const down = (w, h) => one(w).some(y => { const sh = shared(y, h); return sh >= 3 && y.length - sh <= 1 && h.length - sh <= 2; });
  function split(g) {
    const kids = Object.create(null), roots = [], all = w => [w, ...(kids[w] || []).flatMap(all)], near = (h, w) => link[h].has(w) ? 2 : [...link[h]].some(x => link[x].has(w)) ? 1 : 0;
    for (const w of g) {
      const from = g.filter(h => h !== w && h.length <= w.length && near(h, w) && down(w, h) && !(kids[w] || []).includes(h)).sort((a, b) => near(b, w) - near(a, w) || shared(b, w) - shared(a, w) || b.length - a.length)[0];
      if (from) (kids[from] ||= []).push(w); else roots.push(w);
    }
    /* a word left with no forms at all goes back to the linked word nearest in spelling, as analysis to
       analyst, unless one is whole inside the other, as air is in airport */
    for (const w of roots.filter(w => !kids[w])) {
      const from = g.filter(h => h !== w && link[h].has(w) && !w.startsWith(h) && !h.startsWith(w) && shared(h, w) >= Math.max(4, Math.min(h.length, w.length) - 2)).sort((a, b) => shared(b, w) - shared(a, w))[0];
      if (from && !all(w).includes(from)) { (kids[from] ||= []).push(w); roots.splice(roots.indexOf(w), 1); }
    }
    /* each part: its words, and the ones whose ring it is */
    const cut = (w, up) => {
      const t = all(w), top = up ? [up] : [];
      if (t.length + top.length <= 8) return [[[...top, ...t], t]];
      const k = kids[w] || [];
      return [[[...top, w, ...k], [w, ...k.filter(x => !kids[x])]], ...k.filter(x => kids[x]).flatMap(x => cut(x, w))];
    };
    return roots.flatMap(w => cut(w)).filter(p => p[0].length > 1);
  }
  /* No ring holds more than eight words. A part that is still longer gives up words one at a time: first those the
     review names, then the -ize spelling of a word it also has in -ise, then the longest. A word given up keeps a
     ring of its own: itself, and the shortest seven of the others. */
  const eight = ([part, whose]) => {
    if (part.length <= 8) return [[part, whose]];
    const twin = w => /iz(e|er|ing|ation)$/.test(w) && part.includes(w.replace(/iz(e|er|ing|ation)$/, 'is$1'));
    const rank = w => FORMS.last.has(w) ? 0 : twin(w) ? 1 : 2;
    const order = [...part].sort((a, b) => rank(a) - rank(b) || b.length - a.length || a.localeCompare(b));
    const out = order.slice(0, part.length - 8), kept = order.slice(part.length - 8);
    const near = kept.slice().sort((a, b) => a.length - b.length || a.localeCompare(b)).slice(0, 7);
    return [[kept, whose.filter(w => kept.includes(w))], ...out.filter(w => whose.includes(w)).map(w => [[...near, w], [w]])];
  };
  const done = new Set(), parts = [];
  for (const w of WORDS) if (link[w] && !done.has(w)) {
    const g = [], todo = [w]; while (todo.length) { const x = todo.pop(); if (done.has(x)) continue; done.add(x); g.push(x); todo.push(...link[x]); }
    g.sort((a, b) => a.length - b.length || a.localeCompare(b));
    parts.push(...(g.length > 8 ? split(g) : [[g, g]]).flatMap(eight).map(([part, whose]) => [[...part], [...whose]]));
  }
  /* The forms tied by hand come last, so that they never push out a form the sources give: each joins the ring of
     its word, or, where that is full, has a ring of its own with the word and its shortest forms. */
  for (const [word, form] of FORMS.together) {
    if (!IN.has(word) || !IN.has(form)) throw new Error('Not in the dictionary: ' + word + ' or ' + form);
    if (parts.some(p => p[1].includes(form))) continue;
    const ring = parts.find(p => p[1].includes(word));
    if (!ring) parts.push([[word, form], [word, form]]);
    else if (ring[0].length < 8) ring.forEach(list => list.push(form));
    else parts.push([[word, ...ring[0].filter(x => x !== word).sort((a, b) => a.length - b.length || a.localeCompare(b)).slice(0, 6), form], [form]]);
  }
  return parts.map(([part, whose]) => {
    part.sort((a, b) => a.length - b.length || a.localeCompare(b));
    const stem = part.reduce((s, x) => s.slice(0, shared(s, x)), part[0]), list = part.map(x => [x, x.slice(stem.length)]);
    list.whose = whose;
    return list;
  });
}

/* ---- put it together ---- */
const words = {}, report = [];
for (const word of WORDS) {
  const m = meaning(word), c = compare(word, m), { said, syl } = pronounce(word);
  words[word] = { pos: m.pos, kind: m.kind, short: m.short, senses: m.senses, ex: m.ex, phr: beside(word, m.pos), parts: dissect(word, m.pos), syl: syl.join('|'), ipa: said.join(' '), say: own(PRON.say, word), syn: c.syn, ant: c.ant };
  report.push({ word, from: m.from, senses: m.senses.length, ex: !!m.ex, phr: words[word].phr.length, syn: c.syn.length, ant: c.ant.length, parts: words[word].parts.split('|').length, syl: syl.join('|'), ipa: said.join(' ') });
}
const groups = families(words);

/* ---- Compare, second pass: what the sources imply without saying it ----
   The sources list a word's opposites on one word and not on the other, or on happy and not on happiness.
   Each step below adds only words the dictionary holds, and marks them a little further off than a listed one. */
{
  const HAND = require('./sources/compare-review.js');
  const has = (list, x) => list.some(e => e[0] === x);
  const put = (w, side, x, c) => {
    const e = words[w], o = words[x];
    if (!e || !o || w === x || has(e.syn, x) || has(e.ant, x) || e[side].length >= (side === 'syn' ? 10 : 9)) return false;
    e[side].push([x, +c.toFixed(2), o.short]); return true;
  };
  const group = {};
  for (const g of groups) for (const w of g.whose) group[w] = g.map(x => x[0]);
  /* written by hand, for words the sources give nothing */
  for (const side of ['syn', 'ant']) for (const [w, list] of Object.entries(HAND[side])) list.forEach((x, i) => put(w, side, x, 0.9 - i * 0.06));
  /* a word and the same word behind a prefix that means not: able and unable, legal and illegal. un and non
     always; in and dis only on adjectives and adverbs, where they seldom mean anything else */
  for (const w of WORDS) {
    const [first, ...rest] = words[w].parts.split('|').map(p => p.split(':'));
    if (first[1] !== 'prefix' || !/^(un|in|im|il|ir|non|dis)$/.test(first[0]) || !/^not\b/.test(first[2] || '') || HAND.apart.includes(w)) continue;
    const base = rest.map(p => p[0]).join(''), pos = words[w].pos;
    if (!words[base] || words[base].pos !== pos || (!/^(un|non)$/.test(first[0]) && pos !== 'adjective' && pos !== 'adverb')) continue;
    put(w, 'ant', base, 0.94); put(base, 'ant', w, 0.94);
  }
  /* an opposite holds both ways, and so does a near synonym */
  const mirror = () => { for (const w of WORDS) for (const side of ['syn', 'ant']) for (const [x, c] of [...words[w][side]]) if (c >= 0.7 && words[x] && words[x].pos === words[w].pos) put(x, side, w, c - 0.06); };
  mirror();
  /* the adverb and the quality made from an adjective take after it: bravely is near courageously and far from
     timidly because brave is near courageous and far from timid, and happiness is far from unhappiness. Only
     the plain -ly and -ness of a word count, and not the adverbs that left their adjective behind */
  const DRIFTED = new Set(['hardly', 'lately', 'shortly', 'barely', 'scarcely', 'nearly', 'highly', 'really', 'fairly', 'presently', 'directly', 'roundly', 'largely', 'summarily', 'practically', 'virtually', 'terribly', 'awfully', 'dearly', 'deadly', 'duly', 'fully', 'newly', 'solely', 'utterly', 'merely', 'namely', 'purely', 'surely', 'simply', 'business', 'witness', 'likeness', 'kindly', 'mostly', 'partly']);
  const made = (x, suf) => [x + suf, x.replace(/y$/, 'i') + suf, x.replace(/le$/, '') + suf, x.replace(/ic$/, 'ical') + suf, x.replace(/e$/, '') + suf].find(v => v !== x && words[v]);
  const from = {}; /* quickly: [quick, ly] */
  for (const x of WORDS) if (words[x].pos === 'adjective') for (const suf of ['ly', 'ness']) { const v = made(x, suf); if (v && !DRIFTED.has(v) && words[v].pos === (suf === 'ly' ? 'adverb' : 'noun') && !from[v]) from[v] = [x, suf]; }
  for (const [w, [x, suf]] of Object.entries(from)) for (const side of ['ant', 'syn']) {
    if (words[w][side].length >= (side === 'syn' ? 3 : 1)) continue;
    for (const [y, c] of words[x][side]) if (c >= 0.7 && words[y] && words[y].pos === 'adjective') { const v = made(y, suf); if (v && from[v] && from[v][0] === y) put(w, side, v, c - 0.14); }
  }
  mirror();
  for (const w of WORDS) for (const side of ['syn', 'ant']) words[w][side].sort((a, b) => b[1] - a[1]);
}
/* Dissect's wheel: the collection's words that hold the same piece */
const fam = Object.create(null);
for (const w of WORDS) for (const p of words[w].parts.split('|')) { const [txt] = p.split(':'); if (txt !== w) (fam[txt] ||= []).push([w, words[w].short]); }
for (const k of Object.keys(fam)) if (fam[k].length < 2) delete fam[k];

/* the prefixes and suffixes the words use, each with its senses: entries of their own, kept out of the index */
const affixes = {};
for (const a of Object.keys(USED).sort()) if (AF[a]) affixes[a] = AF[a].slice(0, 5).map(s => sentence(plainDef(s.def)));
if (process.argv.includes('--affixes')) console.log(Object.keys(USED).sort().join(' '));

const banner = `/* Built by tools/build-lexicon.js. Do not edit by hand: change the sources or the script and build again.
   Meanings, examples, synonyms, antonyms and related forms: WordNet 3.1, copyright Princeton University.
   Entries WordNet lacks, extra antonyms and the pieces of words: Wiktionary, through Kaikki.org, under CC BY-SA 4.0.
   Words found beside a word: the Datamuse API, from Google Books Ngrams. Sounds: eSpeak NG. Breaks: TeX hyphenation patterns.
   This list and data/ are under CC BY-SA 4.0. The notices that must stay with them are in LICENSE.md. */\n`;
/* The page does not load every word when it opens. lexicon-index.js is the list of words, which is all the Find
   level needs; each word's details are in data/, in files of PER words that follow the index's order, and each
   comes with its forms, so that one file is enough to open a word. The words that share a piece are in files of
   their own, read when Dissect asks for them. */
const PER = 200, low = s => s.toLowerCase(), out = path.join(__dirname, '..'), dir = path.join(out, 'data');
const order = Object.keys(words).sort((a, b) => (low(a) < low(b) ? -1 : low(a) > low(b) ? 1 : a < b ? -1 : 1));
for (const g of groups) for (const w of g.whose) words[w].g = g.map(([x, end]) => (words[x].kind ? [x, end, words[x].pos, words[x].short, words[x].kind] : [x, end, words[x].pos, words[x].short]));
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
const file = (name, call, data) => fs.writeFileSync(path.join(dir, name), `${call}${JSON.stringify(data)});\n`);
const pad = n => String(n).padStart(3, '0');
for (let i = 0; i * PER < order.length; i++) file(`words-${pad(i)}.js`, `LEX.take('w',${i},`, Object.fromEntries(order.slice(i * PER, (i + 1) * PER).map(w => [w, words[w]])));
/* pieces in plain order, a file closing once it holds about 60 KB; each word that shares a piece brings its meaning and
   its class */
for (const k in fam) fam[k] = fam[k].map(([w, gloss]) => [w, gloss, words[w].pos]);
const pieceStarts = []; let batch = {}, size = 0;
const flush = () => { if (size) file(`pieces-${pad(pieceStarts.length - 1)}.js`, `LEX.take('p',${pieceStarts.length - 1},`, batch); batch = {}; size = 0; };
for (const k of Object.keys(fam).sort()) { if (!size) pieceStarts.push(k); batch[k] = fam[k]; size += JSON.stringify(fam[k]).length; if (size > 60000) flush(); }
flush();
fs.writeFileSync(path.join(dir, 'affixes.json'), JSON.stringify(affixes, null, 1) + '\n');
fs.writeFileSync(path.join(out, 'lexicon-index.js'), banner + 'window.LEXINDEX = ' + JSON.stringify({ per: PER, words: order, pieces: pieceStarts }) + ';\n');
if (process.argv.includes('--report')) console.table(report);
console.log(`${WORDS.length} words, ${groups.length} groups of forms, ${Object.keys(fam).length} shared pieces`);
