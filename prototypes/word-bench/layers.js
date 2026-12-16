/* Five layers of depth. gaps: space after a letter, in em. alpha: letter brightness. k: how much part colour shows. */
window.Layers = (() => {
  const L = window.LEX;
  const all = () => 1;
  const bars = L.syllables.map(s => {
    const h = [10, 40, 24][s.stress];
    return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px"><div style="height:40px;display:flex;align-items:end"><div style="width:9px;height:${h}px;background:var(--ink)"></div></div><span style="font:19px/1 var(--serif)">${L.word.slice(s.a, s.b + 1)}</span></div>`;
  }).join('');
  const colour = { intro: 'var(--pre)', spect: 'var(--root)', ion: 'var(--suf)' };
  return { colour, list: [
    { name: 'Entry', gaps: {}, alpha: all, k: 0, sub: {},
      hint: 'Pull the tape on the right, or swipe up, to go deeper into the word.',
      html: `<h2><b>Entry</b>${L.pos} · ${L.ipa}</h2>` + L.senses.map((s, i) => `<p>${i + 1}. ${s}</p>`).join('') + `<p class="q">${L.example}</p>` },
    { name: 'Sound', gaps: { 1: 0.3, 4: 0.3, 8: 0.3 }, alpha: all, k: 0, sub: { 0: 'ˌɪn', 3: 'trə', 6: 'ˈspɛk', 10: 'ʃən' },
      hint: 'The word splits into its four syllables.',
      html: `<h2><b>Sound</b>4 syllables · stress on the third</h2><div style="display:flex;max-width:20em;margin:4px 0 16px">${bars}</div><p>The t of <i>-tion</i> is said as sh. The first syllable carries a lighter, secondary stress.</p>` },
    { name: 'Parts', gaps: { 4: 0.32, 9: 0.32 }, alpha: all, k: 1, sub: {},
      hint: 'Drag across the word to measure a part, or tap one.',
      html: `<h2><b>Parts</b>3 morphemes</h2><dl>` + L.morphemes.map(m => `<dt style="color:${colour[m.id]}">${m.label}</dt><dd>${m.kind}: ${m.gloss}</dd>`).join('') +
        `</dl><p class="do">Measure a part with the jaws, and a dial of words that share it opens here.</p>` },
    { name: 'Sense', gaps: {}, alpha: all, k: 0, sub: {},
      hint: 'Hold the word, or right-click it, for synonyms and antonyms.',
      html: `<h2><b>Sense</b>what it means, and what lies near it</h2>` + L.senses.map((s, i) => `<p>${i + 1}. ${s}</p>`).join('') +
        `<p class="do">Hold the word for a field of related words. Nearer the centre means nearer in meaning.</p>` },
    { name: 'Origin', gaps: { 4: 0.3, 9: 0.3 }, alpha: i => (i > 9 ? 0.2 : 1), k: 0.35, sub: { 2: 'intro', 7: 'specere' },
      hint: 'Late 17th century, from Latin.',
      html: `<h2><b>Origin</b>late 17th century</h2><div class="chain">
        <div><span>English</span>introspection, the act of looking within</div>
        <div><span>Latin</span>introspicere, to look into</div>
        <div><span>Latin</span>specere, to look</div>
        <div><span>Indo-European</span>*spek-, to observe</div></div>
        <p style="margin-top:12px">The same old root, with its sounds swapped, gave Greek <i>skopein</i>, to look at: scope and sceptic.</p>` }
  ] };
})();
