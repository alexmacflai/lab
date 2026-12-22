/* The keyboard, and the bar that says what it can do.
   At rest nothing is marked. The first key acts at once and marks where the keyboard now is: on the navigation,
   on the lens's words, or on the pieces of the word. Tab moves from one of these groups to the next, the arrows
   move within the group, and Escape goes back to rest. A click, a scroll or a drag goes back to rest too; moving
   the pointer does not. What the arrows pass over is only looked at: Enter takes it, and leaving puts it back.
   The bar along the bottom lists the keys that do something where you are, and nothing else. */
window.Keys = (() => {
  const A = window.App, L = window.LEX, F = window.Fav, D = window.Dict, S = window.Sound, X = window.Lenses;
  const st = A.st, bar = document.getElementById('keys'), dial = document.getElementById('dial');
  /* the groups a lens has besides the navigation, in the order Tab reaches them */
  const GROUPS = { compare: ['words'], transform: ['words'], dissect: ['parts', 'words'], define: [], pronounce: [] };
  /* where the keyboard is: '' at rest, or 'nav', 'words', 'parts'; and what to put back on leaving */
  let group = '', row = 0, was = null, word = '';

  const rows = () => [...document.querySelectorAll('.scale li')];
  const pieces = () => L.morphemes.map(x => x.id);

  /* after every paint, and whenever the keyboard moves: the mark goes on the one thing the arrows act on */
  function mark() {
    document.querySelectorAll('.kf').forEach(el => el.classList.remove('kf'));
    document.querySelectorAll('.scale li.kopen').forEach(el => el.classList.remove('kopen', 'open'));
    document.body.dataset.kb = st.lens === 'dictionary' ? '' : group;
    if (!group || st.lens === 'dictionary') return;
    let el = null;
    if (group === 'nav') el = dial.querySelector('span.on');
    else if (group === 'parts') el = document.querySelector('#word .col.on .note b');
    else if (st.lens === 'compare') {
      const list = rows(); row = Math.max(0, Math.min(list.length - 1, row));
      if (list[row]) { list[row].classList.add('open', 'kopen'); el = list[row].querySelector('.w'); }
    }
    else if (st.lens === 'transform') el = document.querySelector('.freel li.on b');
    else if (st.lens === 'dissect') el = document.querySelector('.wr.on');
    el?.classList.add('kf');
  }
  /* a paint has just replaced the lens: a new word starts its groups afresh */
  function painted() {
    if (word !== L.word) {
      word = L.word; row = 0; was = null;
      if (group === 'words' && st.lens === 'transform') st.pick = st.role;
    }
    if (group && group !== 'nav' && !GROUPS[st.lens]?.includes(group)) group = 'nav';
    if (group === 'words' && st.lens === 'compare' && !rows().length) group = 'nav';
    mark(); render();
  }

  /* put back whatever the keyboard was only looking at; says whether the lens must be painted again */
  function restore() {
    let dirty = false;
    if (group === 'words' && st.lens === 'transform') { dirty = st.pick !== undefined && st.pick !== st.role; st.roleFrom = st.pick; st.pick = undefined; }
    if (group === 'words' && st.lens === 'dissect') { const f = X.family(st); if (st.fam[f.key] !== undefined && st.fam[f.key] !== was) { st.famFrom = f.idx; if (was == null) delete st.fam[f.key]; else st.fam[f.key] = was; dirty = true; } }
    if (group === 'parts' && was && was !== st.piece) { st.piece = was; dirty = true; }
    st.pick = undefined; was = null;
    return dirty;
  }
  function enter(g) {
    const dirty = restore();
    group = g; was = null;
    if (g === 'words' && st.lens === 'transform') st.pick = st.role;
    if (g === 'words' && st.lens === 'dissect') was = st.fam[X.family(st).key] ?? null;
    if (g === 'parts') was = st.piece;
    if (dirty) A.paint(); else { mark(); render(); }
  }
  /* Escape from a group: back to rest, with nothing taken */
  function cancel() {
    if (st.lens === 'dictionary' || !group || group === 'nav') { if (group) { group = ''; mark(); } return false; }
    S.tick(0.35); enter('');
    return true;
  }
  /* a click, a scroll or a drag: back to rest at once. The paint, if one is owed, waits for the click to land. */
  function rest() {
    if (!group) return;
    const dirty = restore();
    group = ''; mark(); render();
    if (dirty) setTimeout(() => A.paint(), 0);
  }
  ['pointerdown', 'wheel'].forEach(t => addEventListener(t, rest, { capture: true, passive: true }));

  function move(d, side) {
    if (group === 'parts') {
      if (!side) return false;
      const ids = pieces(), i = ids.indexOf(st.piece), n = Math.max(0, Math.min(ids.length - 1, i + d));
      if (n === i) { S.dull(); return true; }
      st.piece = ids[n]; S.detent(1 - n / ids.length); A.paint();
      return true;
    }
    if (side) return false;
    if (group === 'words') {
      if (st.lens === 'compare') {
        const n = Math.max(0, Math.min(rows().length - 1, row + d));
        if (n === row) S.dull(); else { row = n; S.tick(0.6); mark(); }
      }
      else if (st.lens === 'transform') {
        const n = Math.max(0, Math.min(L.roles.length - 1, st.pick + d));
        if (n === st.pick) S.dull(); else { st.roleFrom = st.pick; st.pick = n; S.detent(1 - n / 4); A.paint(); }
      }
      else if (st.lens === 'dissect') A.setFam(X.family(st).idx + d);
      return true;
    }
    /* at rest or on the navigation, up and down change the mode; the index is Escape's, not theirs */
    const n = A.order.indexOf(st.lens) + d;
    group = 'nav';
    if (n < 1 || n >= A.order.length) { S.dull(); mark(); render(); } else A.turn(d);
    return true;
  }
  function take() {
    if (group !== 'words') return false;
    if (st.lens === 'compare') { const li = rows()[row]; if (li) A.openWord(li.dataset.w); }
    else if (st.lens === 'transform') { if (st.pick === st.role) S.dull(); else A.setRole(st.pick); }
    else if (st.lens === 'dissect') { const f = X.family(st), w = f.list[f.idx][0]; if (w === L.word) S.dull(); else { was = null; A.openWord(w); } }
    return true;
  }
  function tab(back) {
    const all = ['nav', ...GROUPS[st.lens].filter(g => g !== 'words' || st.lens !== 'compare' || rows().length)];
    const i = all.indexOf(group || 'nav'), n = (i + (back ? -1 : 1) + all.length) % all.length;
    if (all.length < 2) { S.dull(); enter('nav'); return; }
    S.tick(0.7); enter(all[n]);
  }

  /* the keys of a word's lenses; the dictionary's own line listens for its keys itself */
  function key(e) {
    if (st.lens === 'dictionary' || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, done = () => { e.preventDefault(); document.activeElement?.blur?.(); };
    if (k === 'Tab') { done(); tab(e.shiftKey); return; }
    if (k === 'ArrowUp' || k === 'ArrowDown') { done(); move(k === 'ArrowDown' ? 1 : -1, false); return; }
    if (k === 'ArrowLeft' || k === 'ArrowRight') { if (move(k === 'ArrowRight' ? 1 : -1, true)) done(); return; }
    if (k === 'Enter' && !e.shiftKey) { if (take()) done(); return; }
    if (group === 'words' || group === 'parts' || e.repeat) return;
    if (st.lens === 'define' && k.toLowerCase() === 'e' && (L.example || L.collocations.length)) { done(); st.more = !st.more; S.tick(0.5); A.paint(); }
    if (st.lens === 'pronounce' && (k === ' ' || e.code === 'Space') && !e.shiftKey) { done(); A.speak(); }
    if (st.lens === 'pronounce' && k.toLowerCase() === 's') { done(); A.setSlow(!st.slow); }
  }

  /* The bar. Each entry is the keys, then what they do. */
  const ICON = n => `<img src="icons/${n}.svg" width="12" height="12" alt="">`;
  const KEYS = {
    tab: ['TAB', 'Tab'], esc: ['ESC', 'Escape'], e: ['E', 'E'], s: ['S', 'S'], space: ['SPACE', 'Space'],
    enter: [ICON('return'), 'Enter'], keep: [ICON('shift') + ICON('return'), 'Shift Enter'], list: [ICON('shift') + 'SPACE', 'Shift Space'],
    updown: [ICON('up') + ICON('down'), 'Up or Down'], sides: [ICON('left') + ICON('right'), 'Left or Right']
  };
  function entries() {
    if (st.lens === 'dictionary') {
      const s = D.scene();
      return [s.tab && ['tab', 'Complete word'], s.clear && ['esc', 'Clear'], s.keep && ['keep', s.keep], ['list', s.list]];
    }
    const keep = ['keep', F.has(L.word) ? 'Unfavourite' : 'Favourite'], mode = ['updown', 'Change mode'], index = ['esc', 'Back to index'];
    if (group === 'words') return [['tab', 'Focus navigation'], ['updown', 'Select word'], ['enter', 'Open word'], ['esc', 'Cancel']];
    if (group === 'parts') return [['tab', 'Focus words'], ['sides', 'Select part'], ['esc', 'Cancel']];
    if (st.lens === 'define') return [(L.example || L.collocations.length) && ['e', st.more ? 'Hide examples' : 'Show examples'], keep, mode, index];
    if (st.lens === 'pronounce') return [['space', st.playing ? 'Pause' : 'Play'], ['s', st.slow ? '1× speed' : '0.5× speed'], keep, index];
    const first = GROUPS[st.lens][0], next = first === 'words' && st.lens === 'compare' && !rows().length ? '' : first;
    return [next && ['tab', next === 'parts' ? 'Focus parts' : 'Focus words'], keep, mode, index];
  }
  let due = false, shown = '';
  function render() {
    if (due) return;
    due = true;
    queueMicrotask(() => {
      due = false;
      const html = entries().filter(Boolean).map(([k, label]) => `<span><kbd aria-label="${KEYS[k][1]}">${KEYS[k][0]}</kbd>${label}</span>`).join('');
      if (html !== shown) bar.innerHTML = shown = html;
    });
  }
  const prev = A.onLens;
  A.onLens = l => { prev?.(l); if (l === 'dictionary') { restore(); group = ''; } mark(); render(); };
  F.on(render);
  word = L.word; mark(); render();
  return { key, cancel, painted, render };
})();
