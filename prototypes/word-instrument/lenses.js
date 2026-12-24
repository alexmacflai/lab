/* What each lens shows: the word as that lens sees it, a line under it, and the lens's own content. */
window.Lenses = (() => {
  const L = window.LEX;
  const hue = { prefix: 'var(--language-prefix)', root: 'var(--language-root)', suffix: 'var(--language-suffix)' };
  const cut = x => L.word.slice(x.a, x.b + 1);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const SHORT = { adjective: 'adj', adverb: 'adv' }; /* word classes in a tooltip */

  /* the plain word, split into its pieces so a pointer can find them, and again where the stem gives way
     to the ending, which need not be where a piece ends */
  const plain = () => {
    const stem = L.word.length - L.roles[L.role].end.length;
    return L.morphemes.map(x => [[x.a, Math.min(x.b + 1, stem), 'st'], [Math.max(x.a, stem), x.b + 1, 'en']].filter(([a, b]) => b > a)
      .map(([a, b, c]) => `<span data-hp="${x.id}" class="${c}" style="--c:${hue[x.kind]}">${L.word.slice(a, b)}</span>`).join('')).join('');
  };

  function define(st) {
    return {
      word: plain(), sub: '',
      body: L.senses.map((s, i) => `<p class="sense"><span>${i + 1}</span>${s}</p>`).join('') +
        /* a word with no example and no phrases has nothing to open */
        (L.example || L.collocations.length ? `<button type="button" class="more" data-more><span>${st.more ? '−' : '+'}</span>${st.more ? 'Hide examples' : 'Show examples'}</button>` : '') +
        (st.more ? (L.example ? `<p class="ex">${L.example}</p>` : '') + (L.collocations.length ? `<div class="phr">${L.collocations.map(c => `<span>${c}</span>`).join('')}</div>` : '') : '')
    };
  }

  /* one axis: synonyms reach left from the middle, antonyms right, and the rows run from the nearest
     meaning down to the most opposite */
  function compare(st) {
    const row = ([w, c, g], side, i) => {
      const id = (side > 0 ? 's' : 'a') + i, fill = `<s style="width:${(c * 100).toFixed(1)}%"></s>`;
      return `<li data-row="${id}" data-w="${w}" class="${st.open === id ? 'open' : ''}${st.hit === id ? ' hit' : ''}${side < 0 ? ' ant' : ''}"><span class="w">${w}</span><div class="bar"><i>${side > 0 ? fill : ''}</i><i>${side < 0 ? fill : ''}</i></div><span class="g"><b>${SHORT[L.pos] || L.pos}</b><span>${g}</span></span></li>`;
    };
    const syn = L.synonyms.slice(0, L.shown.syn), ant = L.antonyms.slice(0, L.shown.ant);
    if (!syn.length && !ant.length) return { word: plain(), sub: '', body: '<p class="nil">No synonyms or antonyms listed.</p>' };
    return {
      word: plain(), sub: '',
      /* a side with no words says so */
      body: `<div class="axis">${syn.length ? '<span class="syn">Synonym</span>' : '<span class="none">No synonyms</span>'}${ant.length ? '<span class="ant">Antonym</span>' : '<span class="none">No antonyms</span>'}</div><ul class="scale">` +
        syn.map((r, i) => row(r, 1, i)).join('') + ant.map((r, i) => row(r, -1, i)).reverse().join('') + '</ul>'
    };
  }

  /* The list of words under Transform and Dissect: a wheel that turns behind a fixed mint mark. The mark is at the
     second place, so one word shows above it and as many below as the page has room for. Once words have gone out of
     sight at the top a line marks where, and the wheel stands a little lower (peek), so the last of them shows, cut.
     rows: how many; at: the one marked; row(i): its inside and attributes; key: which list this is. st.reel is
     where the list on the page stands now: the same list, drawn again, moves on from there. */
  function wheel(st, { rows, at, row, key, step, peek, kind, c }) {
    const low = at > 1 ? peek : 0, y = (1 - at) * step + low, was = st.reel?.key === key ? st.reel : { y, mark: low };
    /* only the rows that can be seen are drawn: where the wheel stands, and all it passes on its way there */
    const top = Math.min(y, was.y), end = Math.max(y, was.y), room = Math.max(innerHeight, screen.height);
    let html = '';
    for (let i = Math.max(0, Math.floor(-end / step) - 1); i < rows && i * step + top < room; i++) html += `<li class="${i === at ? 'on' : ''}" style="top:${i * step}px"${row(i)}</li>`;
    return `<div class="forms ${kind}${at > 1 ? ' past' : ''}" style="--c:${c}"><i class="mk" data-to="${low}" data-unit="px" style="transform:translateY(${was.mark}px)"></i><ul class="freel" data-key="${key}" data-to="${y}" data-unit="px" style="transform:translateY(${was.y}px)">${html}</ul></div>`;
  }
  const tip = (pos, gloss) => `<span class="g"><b>${SHORT[pos] || pos}</b><span>${cap(gloss)}</span></span>`;

  /* the stem keeps its place and the ending changes; below, the wheel of the forms */
  function transform(st) {
    /* the wheel may stand on another form than the word's own while the keyboard looks along it */
    const r = L.roles[st.role], stem = r.w.slice(0, r.w.length - r.end.length), at = st.pick ?? st.role;
    return {
      word: `<span class="stemw">${stem}</span><span class="end">${r.end}</span>`,
      sub: `<span>${r.role.toLowerCase()}</span>${cap(r.gloss)}`,
      /* a word with no other form says so */
      body: L.roles.length < 2 ? '<p class="nil">No other forms listed.</p>' : wheel(st, {
        rows: L.roles.length, at, key: L.roles.map(x => x.w).join(), step: 93, peek: 13, kind: 'named', c: 'var(--language-transformation)',
        row: i => {
          const x = L.roles[i], role = x.role.toLowerCase();
          return ` data-role="${i}"><span class="r">${role}</span><b>${x.w.slice(0, x.w.length - x.end.length)}<em>${x.end}</em></b>${tip(role.split(',')[0], x.gloss)}`;
        }
      })
    };
  }

  /* the words that share the picked piece, spelt the same way, with the place the wheel stands at */
  function family(st) {
    const m = L.morphemes.find(x => x.id === st.piece) || L.morphemes[0], txt = cut(m);
    const at = w => (m.kind === 'suffix' ? w.lastIndexOf(txt) : w.indexOf(txt));
    const list = [...(L.families[m.id] || []).filter(([w]) => w !== L.word), [L.word, L.short, L.pos]].filter(([w]) => at(w) >= 0).sort((a, b) => a[0].localeCompare(b[0]));
    const key = L.word + ':' + m.id, home = list.findIndex(([w]) => w === L.word);
    return { m, txt, at, list, key, idx: st.fam[key] ?? home };
  }

  /* the pieces stand apart, each over its kind and meaning. Under them, the wheel of the words that share the picked
     piece, which keeps its colour in each of them. */
  function dissect(st) {
    const f = family(st), m = f.m;
    const word = L.morphemes.map(x => `<span data-p="${x.id}" data-gloss="${x.gloss.replace(/"/g, '&quot;')}" class="col${x.id === m.id ? ' on' : ''}" style="--c:${hue[x.kind]}"><span class="pc">${cut(x)}</span><span class="note"><b>${cap(x.kind)}</b>${x.gloss}</span></span>`).join('');
    const row = i => {
      const [w, gloss, pos] = f.list[i], a = f.at(w);
      return ` data-fam="${i}" data-w="${w}"><b>${w.slice(0, a)}<em>${f.txt}</em>${w.slice(a + f.txt.length)}</b>${tip(pos, gloss)}`;
    };
    return {
      word, sub: '',
      /* a piece no other word shares says so, once its words have had the time to arrive */
      body: f.list.length > 1 ? wheel(st, { rows: f.list.length, at: f.idx, row, key: f.key, step: 64, peek: 19, kind: 'shared', c: hue[m.kind] })
        : L.pieced(m.id) ? `<p class="nil">No other words share this ${m.kind}.</p>` : ''
    };
  }

  function pronounce(st) {
    const S = L.syllables, size = [2 / 3, 1, 1], name = ['Unstressed', 'Primary stress', 'Secondary stress'];
    const arrow = ['M2 8h12M9 3l5 5-5 5', 'M8 14V2M3 7l5-5 5 5', 'M3.5 12.5l9-9M5 3.5h7.5V11'].map(d => `<svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true"><path d="${d}"/></svg>`);
    return {
      word: S.map((s, i) => `<span class="syl-w s${s.stress}${st.now === i ? (st.playing ? ' now spk' : ' now') : ''}${st.now >= 0 && st.now !== i ? ' rest' : ''}" style="font-size:${size[s.stress]}em">${cut(s)}<sub>${s.ipa}</sub><button type="button" class="sm" aria-label="${name[s.stress]}">${arrow[s.stress]}<span class="stt">${arrow[s.stress]}${name[s.stress]}</span></button></span>`).join('<span class="g"></span>') + '<i class="base"></i>',
      sub: '',
      body: `<div class="say"><button type="button" class="pl${st.playing ? ' on' : ''}" data-say>${st.playing ? 'Pause' : 'Play'}</button>` +
        `<button type="button" class="speed${st.slow ? ' slow' : ''}" data-speed role="switch" aria-checked="${!!st.slow}" aria-label="Half speed"><svg viewBox="-6 -30 60 60" width="60" height="60" aria-hidden="true"><path class="arc" d="M32.4-17.9A37 37 0 0 1 32.4 17.9"/><path class="tk" d="M32.7 0h8.6"/><path class="lv" d="M0 0h41.3"/><circle r="3.25"/></svg><span>1×</span><span>0.5×</span></button>` +
        window.Mouth.svg() + '</div>'
    };
  }
  return { define, compare, transform, dissect, pronounce, family };
})();
