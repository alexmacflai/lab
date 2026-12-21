/* What Wiktionary holds for one word, read from Kaikki.org's file for it (one JSON entry per line).
   node wiktionary.js --all word... writes sources/wiktionary.json. KK names the folder of .jsonl files. */
const fs = require('fs'), DIR = process.env.KK || './kaikki/';
const uniq = a => [...new Set(a)];
const clean = s => String(s).replace(/<[^>]*>/g, '').replace(/#.*$/, '').trim();
const SKIPFORM = new Set(['table-tags', 'inflection-template', 'class', 'canonical']);
const isPhr = x => x.split(' ').length <= 4 && !/[.!?]$/.test(x) && x === x.replace(/^[A-Z]/, c => c.toLowerCase());
function entry(word) {
  let lines = [];
  try { lines = fs.readFileSync(DIR + word + '.jsonl', 'utf8').split('\n').filter(Boolean).map(JSON.parse); } catch (e) { return null; }
  const es = lines.filter(e => e.lang_code === 'en' && e.word === word);
  const lemma = es.filter(e => e.senses.some(s => !s.form_of && !s.alt_of && !(s.tags || []).includes('form-of')));
  if (!lemma.length) return null;
  const senses = lemma.flatMap(e => e.senses.filter(s => !s.form_of && !s.alt_of && s.glosses).map(s => ({ pos: e.pos, def: s.glosses[s.glosses.length - 1], ex: (s.examples || []).filter(x => x.type === 'example' && x.text).map(x => x.text), quotes: (s.examples || []).filter(x => x.type === 'quotation').length, syn: s.synonyms || [], ant: s.antonyms || [] })));
  const all = k => lemma.flatMap(e => e[k] || []);
  const syn = [...all('synonyms'), ...senses.flatMap(s => s.syn)], ant = [...all('antonyms'), ...senses.flatMap(s => s.ant)];
  const W = x => x.word.replace(/\s*\[.*$/, '').trim();
  const split = a => [uniq(a.filter(x => !x.source).map(W)), uniq(a.filter(x => x.source).map(W))];
  const [synD, synT] = split(syn), [antD, antT] = split(ant);
  const inflections = uniq(all('forms').filter(f => !(f.tags || []).some(t => SKIPFORM.has(t)) && f.form !== word && !/ /.test(f.form) && f.form !== '-').map(f => f.form));
  const rel = uniq([...all('derived'), ...all('related')].map(x => x.word).filter(w => w && w !== word));
  const phrases = rel.filter(w => / /.test(w) && new RegExp('\\b' + word + '\\b', 'i').test(w));
  const relWords = rel.filter(w => !/[ \-]/.test(w) && w[0] === w[0].toLowerCase() && !/^-|-$/.test(w));
  /* the words made from this one, without those that are only related to it */
  const derWords = uniq(all('derived').map(x => x.word).filter(w => w && w !== word && !/[ \-]/.test(w)));
  // pieces from the etymology templates (affix, surface analysis, prefix, suffix, confix)
  let pieces = null; const piecesAll = [], pieceGloss = {}, pieceId = {};
  /* only the word's first origin counts: butter the food, not butt + -er, one who butts */
  const ety = e => +e.etymology_number || 1, firstEty = Math.min(...lemma.map(ety));
  for (const e of lemma) if (ety(e) === firstEty) for (const t of e.etymology_templates || []) {
    const a = t.args || {}; let p = null;
    if (['af', 'affix', 'surf', 'compound', 'com', 'confix', 'con', 'prefix', 'pre', 'suffix', 'suf'].includes(t.name)) { const from = String(a['1'] || '').startsWith('+') ? 3 : 2; p = Object.keys(a).filter(k => /^\d+$/.test(k) && +k >= from).sort((x, y) => x - y).map(k => a[k]); if (/^suf/.test(t.name) && p.length > 1 && !/^-/.test(p[p.length - 1])) p[p.length - 1] = '-' + p[p.length - 1]; if (/^con/.test(t.name) && p.length > 1) { if (!/-$/.test(p[0])) p[0] += '-'; if (!/^-/.test(p[p.length - 1])) p[p.length - 1] = '-' + p[p.length - 1]; }
      if (/^pre/.test(t.name) && p.length > 1 && !/-$/.test(p[0])) p[0] += '-'; }
    else if (t.name === 'ety' && a['2'] === ':af') p = Object.keys(a).filter(k => /^\d+$/.test(k) && +k >= 3).sort((x, y) => x - y).map(k => a[k]);
    if (p) {
      /* a piece may carry its meaning, as in hap<t:chance, luck, fortune> */
      p.forEach((x, i) => { const g = /<t:([^>]*)>/.exec(String(x)); if (g || a['t' + (i + 1)]) pieceGloss[clean(x)] = g ? g[1] : a['t' + (i + 1)]; });
      /* and which of the affix's senses it is, as in run + -er, whose id2 is agent noun: part numbers start at 1 */
      p.forEach((x, i) => { const id = a['id' + (i + 1)] || (/<id:([^>]*)>/.exec(String(x)) || [])[1]; if (id) pieceId[clean(x)] = id; });
      p = p.map(clean).filter(Boolean);
      if (p.length > 1 && !piecesAll.some(q => q.join('+') === p.join('+'))) { piecesAll.push(p); pieces = pieces || p; }
    }
  }
  const etym = (lemma.find(e => e.etymology_text) || {}).etymology_text || '';
  /* Where the word came from Latin: the Latin words its first origin names, and the two parts the origin gives
     for it with their meanings, as decide has dē (“down from”) + caedō (“cut”) */
  const first = lemma.find(e => ety(e) === firstEty) || {}, ftext = first.etymology_text || '';
  const la = uniq((first.etymology_templates || []).filter(t => ['der', 'bor', 'inh', 'lbor', 'bor+', 'der+', 'inh+', 'uder', 'slbor'].includes(t.name) && /^(la|la-.*|LL\.|ML\.|NL\.)$/.test((t.args || {})['2'] || '') && (t.args || {})['3'] && (t.args || {})['3'] !== '-').map(t => clean(t.args['3'])));
  const pm = /([\p{L}\-]+)\s*(?:\(“([^”]*)”\))?\s*\+\s*([\p{L}\-]+)\s*(?:\(“([^”]*)”\))?/u.exec(ftext);
  const plus = pm ? [[pm[1], pm[2] || ''], [pm[3], pm[4] || '']] : null;
  const origin = etym.split('\n').filter(l => /^(From|Borrowed|Learned|Inherited)/.test(l)).slice(-1)[0] || '';
  const hy = lemma.flatMap(e => e.hyphenations || []).map(h => h.parts).filter(Boolean)[0] || null;
  const sounds = lemma.flatMap(e => e.sounds || []).filter(s => s.ipa);
  const pick = re => (sounds.find(s => (s.tags || []).concat(s.raw_tags || []).some(t => re.test(t))) || {}).ipa;
  const ipaUK = pick(/^(UK|Received-Pronunciation|British)$/), ipaUS = pick(/^(US|General-American)$/), ipaAny = sounds[0] && sounds[0].ipa;
  return { word, la, plus, pos: uniq(lemma.map(e => e.pos)), senses, examples: senses.flatMap(s => s.ex).filter(x => !isPhr(x)), usage: uniq(senses.flatMap(s => s.ex).filter(isPhr)), quotes: senses.reduce((n, s) => n + s.quotes, 0), synD, synT, antD, antT, inflections, relWords, derWords, origins: uniq(lemma.map(ety)).length, phrases, pieces, piecesAll, pieceGloss, pieceId, origin, syl: hy, ipaUK, ipaUS, ipa: ipaUK || ipaUS || ipaAny || null };
}
module.exports = { entry };
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args[0] === '--all') { const o = {}; for (const w of args.slice(1)) o[w] = entry(w); fs.writeFileSync(require('path').join(__dirname, 'sources', 'wiktionary.json'), JSON.stringify(o)); console.log(Object.keys(o).length + ' words'); }
  else for (const w of args) { const e = entry(w); console.log(JSON.stringify(e && { ...e, senses: e.senses.length }).slice(0, 2500)); }
}
