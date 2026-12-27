/* The keyboard, and the bar that says what it can do.
   At rest nothing is marked: up and down change the lens, and left and right change the piece in Dissect, and
   each of those already shows itself. Tab puts the keyboard on the one thing that needs saying: the lens's list
   of words, marked with a mint box, or a definition too long for the page, marked with a bar to scroll by. There
   the arrows act on it; Tab goes back to rest, Escape too from a list, and so does a click, a scroll or a drag. Moving the
   mouse does so in Compare only, where it opens the words it passes. What the arrows pass over in a list is only looked at: Enter takes it, and leaving puts it back.
   The bar along the bottom lists the keys that do something where you are, and nothing else. */
window.Keys = (() => {
  const A = window.App, L = window.LEX, F = window.Fav, D = window.Dict, S = window.Sound, X = window.Lenses;
  const st = A.st, bar = document.getElementById('keys');
  const main = document.querySelector('main'), rail = document.getElementById('rail');
  /* where the keyboard is: '' at rest, 'words' on the lens's list, 'scroll' on a long definition;
     and what to put back on leaving */
  let group = '', row = 0, was = null, word = '';
  /* long: some of the definition itself lies under the bar, not only the empty space left below it */
  const long = () => st.lens === 'define' && main.scrollHeight > main.clientHeight + 41;
  /* what Tab reaches in this lens, if anything */
  const reach = () => st.lens === 'define' ? (long() ? 'scroll' : '')
    : (st.lens === 'transform' && L.roles.length > 1) || (st.lens === 'dissect' && X.family(st).list.length > 1) || (st.lens === 'compare' && rows().length) ? 'words' : '';

  const rows = () => [...document.querySelectorAll('.scale li')];
  const pieces = () => L.morphemes.map(x => x.id);

  /* after every paint, and whenever the keyboard moves: the mark goes on the one thing the arrows act on */
  function mark() {
    document.querySelectorAll('.kf').forEach(el => el.classList.remove('kf'));
    document.querySelectorAll('.scale li.kopen').forEach(el => el.classList.remove('kopen', 'open'));
    document.body.dataset.kb = st.lens === 'dictionary' ? '' : group;
    if (!group || st.lens === 'dictionary') return;
    let el = null;
    if (group === 'scroll') { place(); return; }
    if (st.lens === 'compare') {
      const list = rows(); row = Math.max(0, Math.min(list.length - 1, row));
      if (list[row]) { list[row].classList.add('open', 'kopen'); el = list[row].querySelector('.w'); }
    }
    else el = document.querySelector('.freel li.on b');
    el?.classList.add('kf');
  }
  /* a paint has just replaced the lens: a new word starts its groups afresh */
  function painted() {
    if (word !== L.word) {
      word = L.word; row = 0; was = null;
      if (group === 'words' && st.lens === 'transform') st.pick = st.role;
    }
    if (group && reach() !== group) group = '';
    mark(); render();
  }

  /* put back whatever the keyboard was only looking at; says whether the lens must be painted again */
  function restore() {
    let dirty = false;
    if (group === 'words' && st.lens === 'transform') { dirty = st.pick !== undefined && st.pick !== st.role; st.pick = undefined; }
    if (group === 'words' && st.lens === 'dissect') { const f = X.family(st); if (st.fam[f.key] !== undefined && st.fam[f.key] !== was) { if (was == null) delete st.fam[f.key]; else st.fam[f.key] = was; dirty = true; } }
    st.pick = undefined; was = null;
    return dirty;
  }
  function enter(g) {
    const dirty = restore();
    group = g; was = null;
    if (g === 'words' && st.lens === 'transform') st.pick = st.role;
    if (g === 'words' && st.lens === 'dissect') was = st.fam[X.family(st).key] ?? null;
    if (dirty) A.paint(); else { mark(); render(); }
    /* the list may have been scrolled since: the word the keyboard lands on comes back into view */
    if (g === 'words' && st.lens === 'compare') reveal();
  }
  /* a word of Compare chosen with a control: the keyboard is on it, as if it had been moved there */
  function land(id) {
    if (st.lens !== 'compare') return;
    const n = rows().findIndex(li => li.dataset.row === id);
    if (n < 0) return;
    restore(); group = 'words'; row = n;
    mark(); render(); reveal();
  }
  /* Escape from a list: back to rest, with nothing taken. While scrolling there is nothing to take back, so it goes
     to the index as it does at rest. */
  function cancel() {
    if (st.lens === 'dictionary' || group !== 'words') return false;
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
  /* Compare opens a word under the mouse as it does the one the keyboard is on, so the last one used has it. A few
     pixels are let pass: a hand resting on the mouse, or letting go of it after a drag, is not using it. */
  const STILL = 6;
  let rested = null;
  addEventListener('pointermove', e => {
    if (group !== 'words' || st.lens !== 'compare' || e.pointerType !== 'mouse') { rested = null; return; }
    rested ??= [e.clientX, e.clientY];
    if (Math.hypot(e.clientX - rested[0], e.clientY - rested[1]) > STILL) { rested = null; rest(); }
  }, { passive: true });

  /* the bar to scroll a long definition by: it stands beside the text, its handle as long as the share in view */
  function place() {
    /* it stands inside the room the text has: against its right edge, from the edge under the word down to the
       bar of keys with a little air at each end, and it does not move with the text */
    const box = document.getElementById('head').getBoundingClientRect(), top = box.bottom + 24;
    const h = Math.max(0, bar.getBoundingClientRect().top - 24 - top), end = main.scrollHeight - main.clientHeight;
    rail.style.left = box.right - 4 + 'px'; rail.style.top = top + 'px'; rail.style.height = h + 'px';
    rail.style.setProperty('--len', Math.max(24, h * h / (h + end)) + 'px');
    rail.style.setProperty('--at', (end > 0 ? Math.min(1, main.scrollTop / end) : 0).toFixed(4));
  }
  main.addEventListener('scroll', () => { main.classList.toggle('moved', main.scrollTop > 1); if (group === 'scroll') place(); }, { passive: true });
  addEventListener('resize', () => { if (group && reach() !== group) enter(''); else if (group === 'scroll') place(); render(); });

  /* a list longer than the page follows the keyboard: the row it is on stays between the names of the two sides and
     the bar of keys, with the start of the next one in sight */
  function reveal() {
    const li = rows()[row], axis = document.querySelector('.axis');
    if (!li || !axis) return;
    const r = li.getBoundingClientRect(), over = r.top - 28 - axis.getBoundingClientRect().bottom, under = r.bottom + 28 - bar.getBoundingClientRect().top;
    const by = over < 0 ? (row ? over : -main.scrollTop) : under > 0 ? under : 0;
    if (by) main.scrollBy({ top: by, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
  function move(d, side) {
    if (side) {
      /* left and right are Dissect's alone: they move along the pieces of the word, wherever the keyboard is */
      if (st.lens !== 'dissect') return false;
      const ids = pieces(), i = ids.indexOf(st.piece), n = Math.max(0, Math.min(ids.length - 1, i + d));
      if (n === i) { S.dull(); return true; }
      if (group === 'words') restore();
      st.piece = ids[n]; S.tick(1 - n / ids.length);
      if (group === 'words') was = st.fam[X.family(st).key] ?? null;
      A.paint();
      return true;
    }
    if (group === 'scroll') {
      const end = main.scrollHeight - main.clientHeight, to = Math.max(0, Math.min(end, main.scrollTop + d * 120));
      if (Math.abs(to - main.scrollTop) < 1) S.dull(); else { S.tick(0.5); main.scrollTo({ top: to, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
      return true;
    }
    if (group === 'words') {
      if (st.lens === 'compare') {
        const n = Math.max(0, Math.min(rows().length - 1, row + d));
        if (n === row) S.dull(); else { row = n; S.riffle(0.6); mark(); reveal(); }
      }
      else if (st.lens === 'transform') {
        const n = Math.max(0, Math.min(L.roles.length - 1, st.pick + d));
        if (n === st.pick) S.dull(); else { st.pick = n; S.riffle(1 - n / 4); A.paint(); }
      }
      else if (st.lens === 'dissect') A.setFam(X.family(st).idx + d);
      return true;
    }
    /* at rest, up and down change the mode; up from the first mode goes on to the index */
    const n = A.order.indexOf(st.lens) + d;
    if (n >= A.order.length) S.dull(); else if (n < 1) A.go('dictionary'); else A.turn(d);
    return true;
  }
  function take() {
    if (group !== 'words') return false;
    if (st.lens === 'compare') { const li = rows()[row]; if (li) A.openWord(li.dataset.w); }
    else if (st.lens === 'transform') { if (st.pick === st.role) S.dull(); else A.setRole(st.pick, true); }
    else if (st.lens === 'dissect') { const f = X.family(st), w = f.list[f.idx][0]; if (w === L.word) S.dull(); else { was = null; A.openWord(w); } }
    return true;
  }
  function tab() {
    const to = reach();
    if (!to) { S.dull(); return; }
    S.tick(0.7); enter(group ? '' : to);
  }

  /* the keys of a word's lenses; the dictionary's own line listens for its keys itself */
  function key(e) {
    if (st.lens === 'dictionary' || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, done = () => { e.preventDefault(); document.activeElement?.blur?.(); };
    if (k === 'Tab') { done(); tab(); return; }
    if (k === 'ArrowUp' || k === 'ArrowDown') { done(); move(k === 'ArrowDown' ? 1 : -1, false); return; }
    if (k === 'ArrowLeft' || k === 'ArrowRight') { if (move(k === 'ArrowRight' ? 1 : -1, true)) done(); return; }
    if (k === 'Enter' && !e.shiftKey) { if (take()) done(); return; }
    if (group || e.repeat) return;
    if (st.lens === 'define' && k.toLowerCase() === 'e' && (L.example || L.collocations.length)) { done(); st.more = !st.more; if (st.more) S.select(0.5); else S.deselect(); A.paint(); }
    if (st.lens === 'pronounce' && (k === ' ' || e.code === 'Space') && !e.shiftKey) { done(); A.speak(); }
    if (st.lens === 'pronounce' && k.toLowerCase() === 's') { done(); A.setSlow(!st.slow); }
  }

  /* The bar. Each entry is the keys, then what they do. */
  const ICON = window.Icon;
  const KEYS = {
    tab: ['TAB', 'Tab'], esc: ['ESC', 'Escape'], e: ['E', 'E'], s: ['S', 'S'], space: ['SPACE', 'Space'],
    enter: [ICON('return'), 'Enter'], keep: [ICON('shift') + ICON('return'), 'Shift Enter'], list: [ICON('shift') + 'SPACE', 'Shift Space'],
    updown: [ICON('up') + ICON('down'), 'Up or Down'], sides: [ICON('left') + ICON('right'), 'Left or Right']
  };
  function entries() {
    if (window.About?.on) return [['sides', 'Change section'], ['esc', 'Back']];
    if (st.lens === 'dictionary') {
      const s = D.scene();
      return [s.tab && ['tab', 'Complete word'], s.clear && ['esc', 'Clear'], s.keep && ['keep', s.keep], s.list && ['list', s.list]];
    }
    const keep = ['keep', F.has(L.word) ? 'Unfavourite' : 'Favourite'], mode = ['updown', 'Change mode'], index = ['esc', 'Back to index'];
    const part = st.lens === 'dissect' && L.morphemes.length > 1 && ['sides', 'Select part'];
    if (group === 'words') return [['tab', 'Focus navigation'], ['updown', 'Select word'], part, ['enter', 'Open word'], ['esc', 'Cancel']];
    if (group === 'scroll') return [['tab', 'Focus navigation'], ['updown', 'Scroll'], index];
    if (st.lens === 'define') return [long() && ['tab', 'Focus scroll'], (L.example || L.collocations.length) && ['e', st.more ? 'Hide examples' : 'Show examples'], keep, mode, index];
    if (st.lens === 'pronounce') return [['space', st.playing ? 'Pause' : 'Play'], ['s', st.slow ? '1× speed' : '0.5× speed'], keep, index];
    return [reach() && ['tab', 'Focus words'], keep, part, mode, index];
  }
  let due = false, shown = '';
  function render() {
    if (due) return;
    due = true;
    queueMicrotask(() => {
      due = false;
      const html = entries().filter(Boolean).map(([k, label]) => `<span><kbd aria-label="${KEYS[k][1]}">${KEYS[k][0]}</kbd>${label}</span>`).join('');
      if (html !== shown) bar.innerHTML = shown = html;
      /* with nothing to offer, as on a first visit, there is no bar */
      bar.hidden = !html;
    });
  }
  const prev = A.onLens;
  A.onLens = l => { prev?.(l); if (l === 'dictionary') { restore(); group = ''; } mark(); render(); };
  F.on(render);
  word = L.word; mark(); render();
  return { key, cancel, land, painted, render };
})();
