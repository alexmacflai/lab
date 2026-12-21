/* A small reader for Princeton WordNet 3.1's database files, as the wordnet-db package ships them. */
const fs = require('fs'), D = require('path').join(path_of('wordnet-db'), 'dict') + '/';
function path_of(pkg) { return require('path').dirname(require.resolve(pkg + '/package.json')); }
const POS = { n: 'noun', v: 'verb', a: 'adj', r: 'adv', s: 'adj' }, NAME = { n: 'noun', v: 'verb', a: 'adjective', s: 'adjective', r: 'adverb' };
const data = {}, index = {};
for (const p of ['noun', 'verb', 'adj', 'adv']) {
  data[p] = fs.readFileSync(D + 'data.' + p);
  index[p] = Object.create(null);
  for (const l of fs.readFileSync(D + 'index.' + p, 'utf8').split('\n')) {
    if (!l || l[0] === ' ') continue;
    const f = l.trim().split(' '), np = +f[3], offs = f.slice(4 + np + 2).map(Number);
    index[p][f[0]] = { offs, tagged: +f[4 + np + 1] };
  }
}
const cache = new Map();
function synset(p, off) {
  const k = p + off; if (cache.has(k)) return cache.get(k);
  const buf = data[p], end = buf.indexOf(10, off), line = buf.toString('utf8', off, end);
  const [head, gloss] = line.split(' | '), f = head.split(' ');
  const n = parseInt(f[3], 16), words = [];
  for (let i = 0; i < n; i++) words.push(f[4 + i * 2].replace(/\(.*\)$/, '').replace(/_/g, ' '));
  let q = 4 + n * 2; const np = +f[q++], ptrs = [];
  for (let i = 0; i < np; i++, q += 4) ptrs.push({ sym: f[q], off: +f[q + 1], pos: POS[f[q + 2]], src: parseInt(f[q + 3].slice(0, 2), 16), tgt: parseInt(f[q + 3].slice(2), 16) });
  const parts = gloss.trim().split(/;\s*(?=")/), def = parts[0].replace(/;\s*$/, ''), ex = parts.slice(1).map(s => s.replace(/^"|"$/g, '').replace(/"$/, ''));
  const s = { pos: NAME[f[2]], p, off, lex: +f[1], words, ptrs, def, ex };
  cache.set(k, s); return s;
}
function lookup(word) {
  const key = word.replace(/ /g, '_'), out = [];
  for (const p of ['noun', 'verb', 'adj', 'adv']) { const e = index[p][key]; if (e) e.offs.forEach((o, i) => out.push({ ...synset(p, o), rank: i, tagged: i < e.tagged })); }
  return out;
}
module.exports = { lookup, synset, index };
