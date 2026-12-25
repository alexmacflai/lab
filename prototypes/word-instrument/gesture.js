/* Drag on the word, in any lens. Sideways compares: left towards the same meaning, right towards the opposite,
   as on the Compare axis, a step for each group of words the side has, and the dashed line leans a little with the pointer. A side with no words says so. Push towards upright and the control
   turns into the levels: up zooms out, down zooms in, one step a lens. Let go past a step to go there. */
window.Gesture = (() => {
  const A = window.App, L = window.LEX, S = window.Sound, $ = id => document.getElementById(id);
  const el = $('gest'), ln = el.querySelector('.ln'), dash = el.querySelector('.dash'), o = el.querySelector('.o'), steps = el.querySelector('.steps'), tip = el.querySelector('.tip');
  /* in px: where the line leaves the marker; the first step and the ones after it, sideways and upright; the end mark of a
     side with no words */
  const NEAR = 11.5, FIRST = 48.5, STEP = 70, OUT = 46, RUNG = 40, END = 155, LEAN = 10 * Math.PI / 180, DEG = 180 / Math.PI;
  const names = ['loosely', 'closely', 'nearly'], lenses = { dictionary: 'Find', compare: 'Compare', define: 'Define', transform: 'Transform', dissect: 'Dissect', pronounce: 'Pronounce' };
  let g = null;

  /* The words of one side in their groups, from loosely to nearly, as the build scores them:
     a word reached through a broader meaning, a word near in meaning, a word for the same meaning. Groups without words are left out. In a group the words run from the furthest to the nearest. */
  function groups(list, id) {
    const all = names.map(name => ({ name, words: [] }));
    list.forEach(([w, c], i) => all[c < .6 ? 0 : c < .8 ? 1 : 2].words.unshift({ w, id: id + i }));
    return all.filter(x => x.words.length);
  }
  function start(x, y, e) {
    g = {
      x, y, mode: null, level: 0, word: null, at: A.order.indexOf(A.st.lens),
      syn: groups(L.synonyms.slice(0, L.shown.syn), 's'), ant: groups(L.antonyms.slice(0, L.shown.ant), 'a')
    };
    const v = document.getElementById('veil'); v.style.setProperty('--vx', x + 'px'); v.style.setProperty('--vy', y + 'px');
    el.classList.add('on'); document.body.classList.add('ctl');
    o.style.left = x + 'px'; o.style.top = y + 'px';
    move(e);
  }
  function move(e) {
    if (!g) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y, far = Math.hypot(dx, dy) > 24, ang = Math.atan2(Math.abs(dy), Math.abs(dx)) * DEG;
    const mode = !g.mode ? (ang < 45 ? 'h' : 'v') : far && g.mode === 'h' && ang > 52 ? 'v' : far && g.mode === 'v' && ang < 38 ? 'h' : g.mode;
    if (mode !== g.mode) { if (g.mode) S.tick(0.4); g.mode = mode; g.level = 0; g.word = null; document.body.classList.toggle('deep', mode === 'v'); }
    [ln, dash].forEach(l => { l.style.left = g.x + 'px'; l.style.top = g.y + 'px'; });
    el.classList.toggle('up', mode === 'v');
    (mode === 'h' ? across : along)(dx, dy);
  }
  /* the line from the marker: solid as far as the last step reached, dashed from there to the pointer */
  function draw(solid, all, turn, colour) {
    [[ln, NEAR, solid], [dash, Math.max(NEAR, solid), all]].forEach(([l, from, to]) => {
      l.style.width = Math.max(0, to - from) + 'px'; l.style.color = colour;
      l.style.transform = `rotate(${turn}rad) translate(${from}px,-50%)`;
    });
  }
  /* sideways: the meanings */
  function across(dx, dy) {
    const dir = dx >= 0 ? 1 : -1, lean = Math.max(-LEAN, Math.min(LEAN, Math.atan2(dy, Math.abs(dx) || 1))), run = Math.abs(dx);
    const side = dx < 0 ? 'var(--language-synonym)' : 'var(--language-antonym)', list = dx < 0 ? g.syn : g.ant, none = !list.length;
    const turn = dir > 0 ? lean : Math.PI - lean, at = k => [g.x + dir * k, g.y + Math.tan(lean) * k], long = k => k / Math.cos(lean);
    const mark = (k, colour, cls = '') => { const [x, y] = at(k); return `<i class="${cls}" style="left:${x}px;top:${y}px;background:${colour};transform:rotate(${dir * lean}rad)"></i>`; };
    o.style.color = side; el.classList.toggle('none', none);
    /* no words on this side: the line stops at an end mark, which says so, and letting go changes nothing */
    if (none) {
      const [tx, ty] = at(END), stop = run >= END;
      if (stop && !g.stop) S.dull();
      g.stop = stop; g.level = 0; g.word = null;
      draw(long(Math.min(run, END)), 0, turn, 'var(--instrument-minor-tick)');
      steps.innerHTML = mark(END, 'var(--foreground-hint)', 'end');
      tip.className = 'tip ' + (dir > 0 ? 'l' : 'r'); tip.style.left = tx + 'px'; tip.style.top = ty + 'px'; tip.style.display = 'block';
      tip.innerHTML = `<b>${dx < 0 ? 'No synonyms' : 'No antonyms'}</b>`;
      inside();
      return;
    }
    const pos = Math.min(list.length + 0.999, run < FIRST ? run / FIRST : 1 + (run - FIRST) / STEP), n = Math.trunc(pos), level = -dir * n;
    const reached = n ? FIRST + (n - 1) * STEP : 0;
    draw(long(reached), long(run), turn, side);
    if (level !== g.level) { g.level = level; S.detent(0.5 + level / 6); }
    steps.innerHTML = [...Array(n)].map((_, i) => mark(FIRST + i * STEP, i === n - 1 ? side : 'var(--foreground-primary)')).join('');
    /* on the way from one step to the next the pointer goes through the words of that step's group */
    const group = list[n - 1], near = group ? group.words[Math.floor((pos - n) * group.words.length)] : null;
    if (near && near !== g.word) S.tick(0.8);
    g.word = near;
    /* the word stands over the last step reached */
    const [tx, ty] = at(reached);
    tip.className = 'tip'; tip.style.left = tx + 'px'; tip.style.top = ty + 'px';
    tip.style.display = near ? 'block' : 'none';
    if (near) { tip.innerHTML = `<span style="color:${side}">${near.w}</span><small>${group.name} ${dx < 0 ? 'the same' : 'the opposite'}</small>`; inside(); }
  }
  /* what the control writes stays on the page: near an edge, as on a phone, it moves in from it */
  function inside() {
    const r = tip.getBoundingClientRect(), d = r.left < 8 ? 8 - r.left : r.right > innerWidth - 8 ? innerWidth - 8 - r.right : 0;
    if (d) tip.style.left = parseFloat(tip.style.left) + d + 'px';
  }
  /* upright: the levels, with a step for each lens above and below this one */
  function along(dx, dy) {
    const lo = -g.at, hi = A.order.length - 1 - g.at, far = Math.abs(dy), way = k => (k ? Math.sign(k) * (OUT + (Math.abs(k) - 1) * RUNG) : 0);
    const pos = Math.max(lo - 0.3, Math.min(hi + 0.3, Math.sign(dy) * (far < OUT ? far / OUT : 1 + (far - OUT) / RUNG))), level = Math.trunc(pos);
    const reached = Math.abs(way(level)), end = Math.abs(way(pos < 0 ? lo : hi));
    o.style.color = 'var(--interaction-active)'; el.classList.remove('none');
    draw(reached, Math.min(far, end + 12), pos >= 0 ? Math.PI / 2 : -Math.PI / 2, 'var(--interaction-active)');
    if (level !== g.level) { g.level = level; S.detent(0.9 - (g.at + level) / 6); }
    tip.style.display = 'none';
    steps.innerHTML = A.order.map((l, i) => {
      const k = i - g.at;
      return `<b class="${k === 0 ? 'cur' : k === level ? 'on' : ''}" style="left:${g.x}px;top:${g.y + way(k)}px"><span>${lenses[l]}</span></b>`;
    }).join('');
  }
  function end() {
    if (!g) return;
    const { mode, level, word, at } = g;
    cancel();
    if (!level) return;
    if (mode === 'v') { A.go(A.order[at + level]); return; }
    if (!word) return;
    A.go('compare');
    window.Keys.land(word.id);
  }
  function cancel() { g = null; el.classList.remove('on'); document.body.classList.remove('ctl', 'deep'); steps.innerHTML = ''; tip.style.display = 'none'; }
  addEventListener('pointermove', e => { if (g) move(e); });
  return { start, end, cancel, move };
})();
