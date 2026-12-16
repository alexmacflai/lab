/* What each lens shows: the word as that lens sees it, a line under it, and the lens's own content. */
window.Lenses = (() => {
  const L = window.LEX, W = L.word;
  const colour = { intro: 'var(--pre)', spect: 'var(--root)', ion: 'var(--suf)' };
  const res = { intro: /^intro/, spect: /s?p(?:ect|ec|ic|is)/, ion: /ion$/ };

  function define(st) {
    const row = ([w, c, g], side, i) => {
      const pct = (c * 50).toFixed(1), col = side > 0 ? 'var(--syn)' : 'var(--ant)';
      const pos = side > 0 ? `left:50%;width:${pct}%` : `right:50%;width:${pct}%`;
      const id = (side > 0 ? 's' : 'a') + i;
      return `<li data-row="${id}" class="${st.open === id ? 'open' : ''}"><span class="w">${w}</span><div class="bar"><s style="${pos};background:${col}"></s></div><span class="g">${g}</span></li>`;
    };
    return {
      word: W, sub: `${L.pos} · ${L.ipa}`,
      body: '<h2>Meaning</h2>' + L.senses.map((s, i) => `<p class="sense"><span>${i + 1}</span>${s}</p>`).join('') +
        `<p class="ex">${L.example}</p><h2>Often used as</h2><div class="phr">${L.collocations.map(c => `<span>${c}</span>`).join('')}</div>` +
        '<h2>Nearest and opposite</h2><div class="axis"><span>Opposite</span><span>Same</span></div><ul class="scale">' +
        L.synonyms.slice(0, 7).map((r, i) => row(r, 1, i)).join('') + L.antonyms.slice(0, 6).map((r, i) => row(r, -1, i)).join('') + '</ul>'
    };
  }

  function transform(st) {
    const r = L.roles[st.role], stem = r.w.slice(0, r.w.length - r.end.length);
    return {
      word: `${stem}<span class="end">${r.end}</span>`, sub: `${r.role.toLowerCase()} · ${r.gloss}`,
      body: '<h2>The same word, in other roles</h2><ul class="roles">' + L.roles.map((x, i) => {
        const s = x.w.slice(0, x.w.length - x.end.length);
        return `<li data-role="${i}" class="${i === st.role ? 'on' : ''}"><div class="r"><span>${x.role}</span></div><div class="w">${s}<em>${x.end}</em></div><p>${x.ex}</p></li>`;
      }).join('') + '</ul>'
    };
  }

  function dissect(st) {
    const m = L.morphemes.find(x => x.id === st.piece), re = res[m.id];
    const list = [...L.families[m.id], [W, L.senses[0]]].sort((a, b) => a[0].localeCompare(b[0]));
    const word = L.morphemes.map((x, i) => `${i ? '<span class="g"></span>' : ''}<span data-p="${x.id}" class="${x.id === m.id ? '' : 'off'}" style="color:${colour[x.id]}">${W.slice(x.a, x.b + 1)}</span>`).join('');
    return {
      word, sub: L.morphemes.map(x => `${x.label} ${x.gloss}`).join(' · '),
      body: '<h2>Built from three pieces</h2><div class="pieces">' + L.morphemes.map(x =>
        `<button type="button" data-piece="${x.id}" class="${x.id === m.id ? 'on' : ''}" style="--c:${colour[x.id]}"><b>${x.label}</b><small>${x.kind}<br>${x.gloss}</small></button>`).join('') + '</div>' +
        (m.id === 'spect' ? `<p class="note">${L.rootOrigin}</p>` : '') +
        `<h2>${list.length - 1} more words with ${m.label}</h2><div class="fam" style="--c:${colour[m.id]}">` + list.map(([w, g]) => {
          const x = w.match(re), a = w.slice(0, x.index), z = w.slice(x.index + x[0].length);
          return `<span${w === W ? ' style="color:var(--ink)"' : ''}>${a}</span><span${w === W ? ' style="color:var(--ink)"' : ''}><em>${x[0]}</em>${z}</span><i>${g}</i>`;
        }).join('') + '</div>'
    };
  }

  function pronounce() {
    const S = L.syllables, name = ['light', 'strongest', 'strong'], width = [22, 100, 58];
    return {
      word: S.map(s => `<span class="s${s.stress === 1 ? 1 : s.stress === 0 ? 0 : 2}">${W.slice(s.a, s.b + 1)}</span>`).join('<span class="dot">·</span>'),
      sub: `${L.ipa} · 4 syllables`,
      body: `<div class="say" hidden><button type="button" data-say="0.9">Hear it</button><button type="button" data-say="0.45">Slowly</button></div>` +
        '<h2>Where the weight falls</h2><div class="syl">' + S.map(s =>
          `<div class="k${s.stress === 1 ? 2 : s.stress === 2 ? 1 : 0}"><b>${W.slice(s.a, s.b + 1)}</b><small>/${s.ipa.replace(/[ˈˌ]/, '')}/<br>${name[s.stress]}</small><div class="meter" style="width:${width[s.stress]}%"></div></div>`).join('') + '</div>' +
        '<p class="note">Say <i>spec</i> the strongest and <i>in</i> a little less; <i>tro</i> and <i>tion</i> stay light. The t in <i>-tion</i> sounds like sh.</p>' +
        '<h2>Rhymes and near rhymes</h2><div class="rhyme">' + L.families.sound.map(([w]) => `<span>${w.replace(/ection$/, '<em>ection</em>')}</span>`).join('') + '</div>'
    };
  }
  return { define, transform, dissect, pronounce };
})();
