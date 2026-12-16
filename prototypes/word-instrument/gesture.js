/* Drag sideways on the word to compare: right towards the same meaning, left towards the opposite.
   Each step on the line is one of three levels a side. Let go past a step to open Compare there. */
window.Gesture = (() => {
  const A = window.App, L = window.LEX, S = window.Sound, $ = id => document.getElementById(id);
  const el = $('gest'), ln = el.querySelector('.ln'), o = el.querySelector('.o'), steps = el.querySelector('.steps'), tip = el.querySelector('.tip');
  const STEP = 44, LEVELS = 3, STRAY = 40;
  const syn = L.synonyms.slice(0, 7).map(([w, c], i) => ({ w, at: c * LEVELS, id: 's' + i }));
  const ant = L.antonyms.slice(0, 6).map(([w, c], i) => ({ w, at: -c * LEVELS, id: 'a' + i }));
  const names = ['', 'loosely', 'closely', 'nearly'];
  let g = null;

  function nearest(pos) {
    const list = pos >= 0 ? syn : ant;
    return list.reduce((a, b) => (Math.abs(b.at - pos) < Math.abs(a.at - pos) ? b : a));
  }
  function start(x, y, e) {
    g = { x, y, level: 0, word: null };
    el.classList.add('on');
    o.style.left = x + 'px'; o.style.top = y + 'px';
    move(e);
  }
  function move(e) {
    if (!g) return;
    if (Math.abs(e.clientY - g.y) > STRAY) { cancel(); S.dull(); return; }
    const dx = e.clientX - g.x, pos = Math.max(-LEVELS - 0.4, Math.min(LEVELS + 0.4, dx / STEP));
    const level = Math.trunc(pos), side = dx >= 0 ? 'var(--syn)' : 'var(--ant)';
    ln.style.left = Math.min(g.x, e.clientX) + 'px'; ln.style.top = g.y + 'px'; ln.style.width = Math.abs(dx) + 'px'; ln.style.background = side;
    if (level !== g.level) { g.level = level; S.detent(0.5 + level / 6); }
    steps.innerHTML = [...Array(Math.abs(level))].map((_, i) => `<i style="left:${g.x + Math.sign(dx) * (i + 1) * STEP}px;top:${g.y}px;background:${side}"></i>`).join('');
    const near = Math.abs(pos) >= 0.3 ? nearest(pos) : null;
    if (near && near !== g.word) S.tick(0.8);
    g.word = near;
    tip.style.left = e.clientX + 'px'; tip.style.top = g.y + 'px';
    tip.style.display = near ? 'block' : 'none';
    if (near) tip.innerHTML = `<span style="color:${side}">${near.w}</span><small>${level ? `${names[Math.abs(level)]} ${dx > 0 ? 'the same' : 'the opposite'}` : ''}</small>`;
  }
  function end() {
    const done = g && g.level !== 0 && g.word;
    const hit = done && g.word.id;
    cancel();
    if (!hit) return;
    A.st.open = hit; A.st.hit = hit;
    A.go('compare');
    setTimeout(() => document.querySelector(`[data-row="${hit}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 260);
  }
  function cancel() { g = null; el.classList.remove('on'); steps.innerHTML = ''; }
  addEventListener('pointermove', e => { if (g) move(e); });
  return { start, end, cancel, move };
})();
