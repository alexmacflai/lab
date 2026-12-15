/* What a measured span means. Units are the spans a reading can settle on. */
window.Readings = (() => {
  const L = window.LEX, W = L.word, N = W.length;
  const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const mark = (w, re) => esc(w).replace(re, m => `<em>${m}</em>`);
  const list = (rows, re) => '<ul>' + rows.map(([w, g]) =>
    `<li><span class="w">${mark(w, re)}</span><span class="g">${esc(g)}</span></li>`).join('') + '</ul>';

  const m = Object.fromEntries(L.morphemes.map(x => [x.id, x]));
  const units = [
    { a: 0, b: N - 1, read: whole },
    { a: 0, b: 9, read: () => ({ title: 'introspect', kind: 'Stem · the verb inside the noun',
      body: list(L.families.stem, /^introspect/) }) },
    { a: 5, b: 12, read: () => ({ title: '-spection', kind: 'Root and suffix · the act of looking',
      body: list(L.families.ion.filter(r => r[0].includes('spection')), /spection$/) }) },
    ...L.morphemes.map(x => ({ a: x.a, b: x.b, read: () => morpheme(x) })),
    ...L.syllables.map((s, i) => ({ a: s.a, b: s.b, read: () => syllable(s, i) }))
  ];

  function morpheme(x) {
    const re = { intro: /^intro/, spect: /s?p(?:ect|ec|ic|is)/, ion: /ion$/ }[x.id];
    const rows = L.families[x.id];
    const kind = x.kind[0].toUpperCase() + x.kind.slice(1);
    return { title: x.label, kind: `${kind} · ${x.gloss}`,
      body: `<p class="g">${rows.length} words share this ${x.kind}.</p>` + list(rows, re) };
  }

  function syllable(s, i) {
    const stress = ['unstressed', 'main stress', 'secondary stress'][s.stress];
    const rows = i === 3 ? L.families.sound : [];
    return { title: W.slice(s.a, s.b + 1), kind: `Syllable ${i + 1} of 4 · /${s.ipa.replace(/[ˈˌ]/, '')}/ · ${stress}`,
      body: rows.length ? list(rows, /ection$/) : '<p class="g">A unit of sound, not of meaning. Its neighbours change how it is said.</p>' };
  }

  function whole() {
    const row = (w, c, g, side) => {
      const pct = (c * 50).toFixed(1);
      const pos = side > 0 ? `left:50%;width:${pct}%` : `right:50%;width:${pct}%`;
      return `<li><span class="w">${esc(w)}</span><span><span class="g">${esc(g)}</span><div class="bar"><s style="${pos}"></s></div></span></li>`;
    };
    return { title: W, kind: `${L.pos} · ${L.ipa}`,
      body: '<div class="scale"><div class="axis"><span>Opposite</span><span>Same</span></div><ul>' +
        L.synonyms.map(r => row(r[0], r[1], r[2], 1)).join('') +
        L.antonyms.map(r => row(r[0], r[1], r[2], -1)).join('') + '</ul></div>' };
  }

  function exact(a, b) { return units.find(u => u.a === a && u.b === b); }

  /* nearest unit by overlap over union */
  function nearest(a, b) {
    let best = units[0], score = -1;
    for (const u of units) {
      const inter = Math.max(0, Math.min(b, u.b) - Math.max(a, u.a) + 1);
      const s = inter / (Math.max(b, u.b) - Math.min(a, u.a) + 1);
      if (s > score) { score = s; best = u; }
    }
    return best;
  }

  function read(a, b) {
    const u = exact(a, b);
    if (u) return { ...u.read(), unit: true };
    return { title: W.slice(a, b + 1), kind: 'Not a unit of meaning or sound',
      body: '<p class="g">Let go to settle on the nearest unit.</p>', unit: false };
  }
  return { read, nearest, exact };
})();
