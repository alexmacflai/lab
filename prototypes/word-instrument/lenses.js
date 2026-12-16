/* What each lens shows: the word as that lens sees it, a line under it, and the lens's own content. */
window.Lenses = (() => {
  const L = window.LEX;
  const hue = { prefix: 'var(--pre)', root: 'var(--root)', suffix: 'var(--suf)' };
  const cut = x => L.word.slice(x.a, x.b + 1);
  const END = 0.8, ROW = 1.15; /* dial steps, in ems of their own type */

  /* the plain word, split into its pieces so a pointer can find them */
  const plain = () => L.morphemes.map(x => `<span data-hp="${x.id}" style="--c:${hue[x.kind]}">${cut(x)}</span>`).join('');

  function define() {
    return {
      word: plain(), sub: '',
      body: L.senses.map((s, i) => `<p class="sense"><span>${i + 1}</span>${s}</p>`).join('') +
        `<p class="ex">${L.example}</p><h2>Often used as</h2><div class="phr">${L.collocations.map(c => `<span>${c}</span>`).join('')}</div>`
    };
  }

  function compare(st) {
    const row = ([w, c, g], side, i) => {
      const pct = (c * 50).toFixed(1), col = side > 0 ? 'var(--syn)' : 'var(--ant)';
      const pos = side > 0 ? `left:50%;width:${pct}%` : `right:50%;width:${pct}%`;
      const id = (side > 0 ? 's' : 'a') + i;
      return `<li data-row="${id}" class="${st.open === id ? 'open' : ''}${st.hit === id ? ' hit' : ''}${side < 0 ? ' ant' : ''}"><span class="w">${w}</span><div class="bar"><s style="${pos};background:${col}"></s></div><span class="g">${g}</span></li>`;
    };
    return {
      word: plain(), sub: '',
      body: '<div class="axis"><span>Opposite meaning</span><span>Same meaning</span></div><ul class="scale">' +
        L.synonyms.slice(0, 7).map((r, i) => row(r, 1, i)).join('') + L.antonyms.slice(0, 6).map((r, i) => row(r, -1, i)).join('') + '</ul>'
    };
  }

  /* the stem stands still and the endings turn past it, on the big word itself */
  function transform(st) {
    const r = L.roles[st.role], stem = r.w.slice(0, r.w.length - r.end.length), from = st.roleFrom ?? st.role;
    return {
      word: `<span class="stemw">${stem}</span><span class="ends"><span class="sz">${r.end || '​'}</span>` +
        `<span class="reel" data-to="${-st.role * END}" style="transform:translateY(${-from * END}em)">` +
        L.roles.map((x, i) => `<span class="${i === st.role ? 'on' : Math.abs(i - st.role) === 1 ? 'near' : ''}" style="top:${i * END}em">${x.end}</span>`).join('') + '</span></span>',
      sub: `${r.role.toLowerCase()} · ${r.gloss}`,
      body: '<ul class="roles">' + L.roles.map((x, i) => {
        const s = x.w.slice(0, x.w.length - x.end.length);
        return `<li data-role="${i}" class="${i === st.role ? 'on' : ''}"><div class="r"><span>${x.role}</span></div><div class="w">${s}<em>${x.end}</em></div><p>${x.ex}</p></li>`;
      }).join('') + '</ul>'
    };
  }

  /* the words that share the picked piece, spelt the same way, with the place the dial stands at */
  function family(st) {
    const m = L.morphemes.find(x => x.id === st.piece) || L.morphemes[0], txt = cut(m);
    const at = w => (m.kind === 'suffix' ? w.lastIndexOf(txt) : w.indexOf(txt));
    const list = [...L.families[m.id], [L.word, L.senses[0]]].filter(([w]) => at(w) >= 0).sort((a, b) => a[0].localeCompare(b[0]));
    const key = L.word + ':' + m.id, home = list.findIndex(([w]) => w === L.word);
    return { m, txt, at, list, key, idx: st.fam[key] ?? home };
  }

  function dissect(st) {
    const f = family(st), m = f.m, from = st.famFrom ?? f.idx;
    const word = L.morphemes.map((x, i) => `${i ? '<span class="g"></span>' : ''}<span data-p="${x.id}" class="${x.id === m.id ? '' : 'off'}" style="color:${hue[x.kind]}">${cut(x)}</span>`).join('');
    return {
      word, sub: '',
      body: `<div class="pieces" style="--n:${L.morphemes.length}">` + L.morphemes.map(x =>
        `<button type="button" data-piece="${x.id}" class="${x.id === m.id ? 'on' : ''}" style="--c:${hue[x.kind]}"><b>${x.label}</b><small>${x.kind}<br>${x.gloss}</small></button>`).join('') + '</div>' +
        `<div class="wdial" style="--c:${hue[m.kind]}"><div class="wreel" data-to="${-f.idx * ROW}" style="transform:translateY(${-from * ROW}em)">` + f.list.map(([w], i) => {
          const a = f.at(w), d = Math.abs(i - f.idx);
          return `<div class="wr${d === 0 ? ' on' : d < 3 ? ' d' + d : ''}" data-fam="${i}" style="top:${i * ROW}em"><span class="a">${w.slice(0, a)}</span><span class="k">${f.txt}</span><span class="z">${w.slice(a + f.txt.length)}</span></div>`;
        }).join('') + `</div><span class="fix">${f.txt}</span></div><p class="fmean">${f.list[f.idx][1]}</p>`
    };
  }

  function pronounce(st) {
    const S = L.syllables, size = [0.48, 1, 0.7];
    return {
      word: S.map((s, i) => `<span class="syl-w${st.now === i ? ' now' : ''}${st.now >= 0 && st.now !== i ? ' rest' : ''}" style="font-size:${size[s.stress]}em">${cut(s)}<sub>${s.ipa.replace(/[ˈˌ]/, '')}</sub></span>`).join('<span class="g"></span>') + '<i class="base"></i>',
      sub: '',
      body: '<div class="say"><button type="button" data-say="0">Play</button><button type="button" data-say="1">Slowly</button></div>'
    };
  }
  return { define, compare, transform, dissect, pronounce, family };
})();
