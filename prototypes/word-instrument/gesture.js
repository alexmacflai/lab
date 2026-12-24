/* Drag on the word, in any lens. Sideways compares: left towards the same meaning, right towards the opposite,
   as on the Compare axis, three levels a side, and the dashed line leans a little with the pointer. Push towards upright and the control
   turns into the levels: up zooms out, down zooms in, one step a lens. Let go past a step to go there. */
window.Gesture = (() => {
  const A = window.App, L = window.LEX, S = window.Sound, $ = id => document.getElementById(id);
  const el = $('gest'), ln = el.querySelector('.ln'), o = el.querySelector('.o'), steps = el.querySelector('.steps'), tip = el.querySelector('.tip');
  const FIRST = 45, STEP = 70, RUNG = 40, LEVELS = 3, LEAN = 10 * Math.PI / 180, DEG = 180 / Math.PI;
  const names = ['', 'loosely', 'closely', 'nearly'], lenses = { dictionary: 'Find', compare: 'Compare', define: 'Define', transform: 'Transform', dissect: 'Dissect', pronounce: 'Pronounce' };
  let g = null;

  function nearest(pos) {
    const list = pos >= 0 ? g.syn : g.ant;
    if (!list.length) return null;
    return list.reduce((a, b) => (Math.abs(b.at - pos) < Math.abs(a.at - pos) ? b : a));
  }
  function start(x, y, e) {
    g = {
      x, y, mode: null, level: 0, word: null, at: A.order.indexOf(A.st.lens),
      syn: L.synonyms.slice(0, L.shown.syn).map(([w, c], i) => ({ w, at: c * LEVELS, id: 's' + i })),
      ant: L.antonyms.slice(0, L.shown.ant).map(([w, c], i) => ({ w, at: -c * LEVELS, id: 'a' + i }))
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
    ln.style.left = g.x + 'px'; ln.style.top = g.y + 'px';
    (mode === 'h' ? across : along)(dx, dy);
  }
  /* sideways: the meanings */
  function across(dx, dy) {
    const dir = dx >= 0 ? 1 : -1, lean = Math.max(-LEAN, Math.min(LEAN, Math.atan2(dy, Math.abs(dx) || 1)));
    const pos = Math.max(-LEVELS - 0.4, Math.min(LEVELS + 0.4, -dir * (Math.abs(dx) < FIRST ? Math.abs(dx) / FIRST : 1 + (Math.abs(dx) - FIRST) / STEP))), level = Math.trunc(pos), side = dx < 0 ? 'var(--language-synonym)' : 'var(--language-antonym)';
    const turn = dir > 0 ? lean : Math.PI - lean, at = k => [g.x + dir * k, g.y + Math.tan(lean) * k];
    ln.style.width = (Math.abs(dx) / Math.cos(lean)) + 'px'; ln.style.transform = `rotate(${turn}rad)`; ln.style.color = side;
    if (level !== g.level) { g.level = level; S.detent(0.5 + level / 6); }
    steps.innerHTML = [...Array(Math.abs(level))].map((_, i) => { const [x, y] = at(FIRST + i * STEP); return `<i style="left:${x}px;top:${y}px;background:${side};transform:rotate(${dir * lean}rad)"></i>`; }).join('');
    const near = Math.abs(pos) >= 0.3 ? nearest(pos) : null;
    if (near && near !== g.word) S.tick(0.8);
    g.word = near;
    const [tx, ty] = at(Math.abs(dx));
    tip.style.left = tx + 'px'; tip.style.top = ty + 'px';
    tip.style.display = near ? 'block' : 'none';
    if (near) tip.innerHTML = `<span style="color:${side}">${near.w}</span><small>${level ? `${names[Math.abs(level)]} ${dx < 0 ? 'the same' : 'the opposite'}` : ''}</small>`;
  }
  /* upright: the levels, with a step for each lens above and below this one */
  function along(dx, dy) {
    const lo = -g.at, hi = A.order.length - 1 - g.at, pos = Math.max(lo - 0.3, Math.min(hi + 0.3, dy / RUNG)), level = Math.trunc(pos);
    ln.style.width = Math.abs(pos * RUNG) + 'px'; ln.style.transform = `rotate(${pos >= 0 ? 90 : -90}deg)`; ln.style.color = 'var(--foreground-primary)';
    if (level !== g.level) { g.level = level; S.detent(0.9 - (g.at + level) / 6); }
    tip.style.display = 'none';
    steps.innerHTML = A.order.map((l, i) => {
      const k = i - g.at;
      return `<b class="${k === 0 ? 'cur' : k === level ? 'on' : ''}" style="left:${g.x}px;top:${g.y + k * RUNG}px">${lenses[l]}</b>`;
    }).join('');
  }
  function end() {
    if (!g) return;
    const { mode, level, word, at } = g;
    cancel();
    if (!level) return;
    if (mode === 'v') { A.go(A.order[at + level]); return; }
    if (!word) return;
    A.st.open = word.id; A.st.hit = word.id;
    if (A.st.lens === 'compare') A.paint(); else A.go('compare');
    setTimeout(() => document.querySelector(`[data-row="${word.id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 260);
  }
  function cancel() { g = null; el.classList.remove('on'); document.body.classList.remove('ctl', 'deep'); steps.innerHTML = ''; tip.style.display = 'none'; }
  addEventListener('pointermove', e => { if (g) move(e); });
  return { start, end, cancel, move };
})();
