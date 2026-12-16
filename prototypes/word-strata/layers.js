/* The eight layers of focus. gaps: space after a letter index, in em. alpha: letter brightness. sub: labels under letters. */
window.Layers = (() => {
  const L = window.LEX, V = /[aeiou]/;
  const all = () => 1;
  const range = (a, b, lo = 0.22) => i => (i >= a && i <= b ? 1 : lo);
  const dl = rows => '<dl>' + rows.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('') + '</dl>';
  const bars = L.syllables.map(s => {
    const h = [10, 46, 28][s.stress];
    return `<div style="display:flex;flex-direction:column;align-items:center;gap:6px;flex:1"><div style="height:46px;display:flex;align-items:end"><div style="width:9px;height:${h}px;background:var(--ink)"></div></div><span style="font:20px/1 var(--serif)">${L.word.slice(s.a, s.b + 1)}</span></div>`;
  }).join('');
  const near = (rows, n) => rows.slice(0, n).map(r => `<div>${r[0]}<small>${r[2]}</small></div>`).join('');

  return [
    { name: 'Entry', gaps: {}, alpha: all, sub: {},
      html: `<h2><b>Entry</b>${L.pos} · ${L.ipa}</h2>` + L.senses.map((s, i) => `<p>${i + 1}. ${s}</p>`).join('') + `<p class="q">${L.example}</p>` },
    { name: 'Letters', gaps: Object.fromEntries([...Array(12)].map((_, i) => [i, 0.16])), alpha: i => (V.test(L.word[i]) ? 1 : 0.5),
      sub: Object.fromEntries([...L.word].map((c, i) => [i, V.test(c) ? 'V' : 'C'])),
      html: `<h2><b>Letters</b>13 letters · 5 vowels · 8 consonants</h2><p>The pattern runs VCCCV CCVCC VVC. Four letters appear twice: i, n, o and t.</p><p>The longest run of consonants is n‑t‑r, near the start.</p>` },
    { name: 'Sound', gaps: { 1: 0.32, 4: 0.32, 8: 0.32 }, alpha: all, sub: { 0: 'ˌɪn', 3: 'trə', 6: 'ˈspɛk', 10: 'ʃən' },
      html: `<h2><b>Sound</b>4 syllables · stress on the third</h2><p style="font:26px/1.2 var(--text)">${L.ipa}</p><div style="display:flex;max-width:22em;margin:16px 0">${bars}</div><p>The t of <i>-tion</i> is said as sh. The first syllable carries a lighter, secondary stress.</p>` },
    { name: 'Parts', gaps: { 4: 0.42, 9: 0.42 }, alpha: all, sub: { 2: 'inward', 7: 'look', 11: 'act of' },
      html: `<h2><b>Parts</b>3 morphemes</h2>` + dl(L.morphemes.map(m => [m.label, `${m.kind}: ${m.gloss}`])) + `<p style="margin-top:14px">Read literally, the act of looking inward.</p>` },
    { name: 'Grammar', gaps: { 9: 0.3 }, alpha: range(0, 9, 0.45), sub: { 5: 'stem', 11: 'noun' },
      html: `<h2><b>Grammar</b>noun, mostly uncountable</h2>` + dl(L.families.stem.slice(0, 4).map(([w, g]) => [w, g.split(':')[0]])) + `<p style="margin-top:14px" class="q">${L.collocations.slice(0, 3).join(' · ')}</p>` },
    { name: 'Sense', gaps: {}, alpha: all, sub: {},
      html: `<h2><b>Sense</b>nearest in meaning, and furthest</h2><div class="cols" style="grid-auto-flow:column;grid-template-rows:repeat(5,auto)"><small style="color:var(--mid)">Synonyms</small>${near(L.synonyms, 4)}<small style="color:var(--mid)">Antonyms</small>${near(L.antonyms, 4)}</div>` },
    { name: 'Origin', gaps: { 4: 0.42, 9: 0.42 }, alpha: range(0, 9, 0.18), sub: { 2: 'intro', 7: 'specere' },
      html: `<h2><b>Origin</b>late 17th century</h2><div class="chain">
        <div><span>English</span>introspection, the act of looking within</div>
        <div><span>Latin</span>introspicere, to look into</div>
        <div><span>Latin</span>specere, to look</div>
        <div><span>Indo-European</span>*spek-, to observe</div></div>
        <p style="margin-top:12px">The same old root, with its sounds swapped, gave Greek <i>skopein</i>, to look at: scope and sceptic.</p>` },
    { name: 'Kin', gaps: { 4: 0.18, 9: 0.18 }, alpha: range(5, 9, 0.14), sub: {},
      html: `<h2><b>Kin</b>${L.families.spect.length} words that share the root</h2><div class="cols">` +
        L.families.spect.map(([w]) => `<div style="font-size:19px">${w.replace(/sp(?:ect|ec|ic|is)/, m => `<u style="text-decoration-thickness:1px;text-underline-offset:4px">${m}</u>`)}</div>`).join('') + '</div>' }
  ];
})();
