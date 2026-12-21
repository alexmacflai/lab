/* The senses of each prefix and suffix, read from Kaikki.org's file for the affix (one JSON entry per line).
   node affixes.js -er un- ... writes sources/affixes.json. KK names the folder of .jsonl files, named as the affix. */
const fs = require('fs'), DIR = process.env.KK || './kaikki/';
const AFFIX = new Set(['prefix', 'suffix', 'affix', 'interfix', 'circumfix']);
function entry(affix) {
  let lines = [];
  try { lines = fs.readFileSync(DIR + affix + '.jsonl', 'utf8').split('\n').filter(Boolean).map(JSON.parse); } catch (e) { return null; }
  const senses = lines.filter(e => e.lang_code === 'en' && e.word === affix && AFFIX.has(e.pos))
    .flatMap(e => e.senses.filter(s => s.glosses && !s.form_of && !s.alt_of && !(s.tags || []).includes('obsolete'))
      .map(s => ({ id: (s.senseid || []).map(x => String(x).replace(/^en:/, '')), def: s.glosses[s.glosses.length - 1] })));
  return senses.length ? senses : null;
}
module.exports = { entry };
if (require.main === module) {
  const o = {}; for (const a of process.argv.slice(2)) o[a] = entry(a);
  fs.writeFileSync(require('path').join(__dirname, 'sources', 'affixes.json'), JSON.stringify(o, null, 1) + '\n');
  console.log(`${Object.values(o).filter(Boolean).length} of ${process.argv.length - 2} affixes have senses`);
}
