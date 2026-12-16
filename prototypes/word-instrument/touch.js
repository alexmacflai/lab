/* The word is the control. A quick click goes to Pronounce. Resting on a piece in the middle of the word lights
   it, and a click then opens Dissect on it. Resting low on the stem shows a stem line, and a click opens Transform.
   From any other lens, a click on the word returns to Define. In Dissect, a click picks a piece; on the picked one, Define. */
{
  const A = window.App, L = window.LEX, S = window.Sound, $ = id => document.getElementById(id);
  const word = $('word'), stem = $('stem'), DWELL = 280, LOW = 0.66;
  const g = { cand: null, lit: null, timer: 0, press: null };
  window.Touch = g;

  const parts = () => [...word.querySelectorAll('[data-hp], [data-p]')];
  function stemBox() {
    const p = parts(); if (p.length < 2) return null;
    const a = p[0].getBoundingClientRect(), b = p[1].getBoundingClientRect();
    return { left: a.left, right: b.right };
  }
  /* what sits under the pointer: a piece, the stem, or nothing */
  function target(x, y) {
    const r = word.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
    const lens = A.st.lens, low = (y - r.top) / r.height > LOW;
    if (lens === 'define' && low) { const s = stemBox(); return s && x >= s.left && x <= s.right ? 'stem' : null; }
    if (lens !== 'define' && lens !== 'dissect') return null;
    const p = parts().find(el => { const b = el.getBoundingClientRect(); return x >= b.left && x <= b.right; });
    return p ? (p.dataset.hp || p.dataset.p) : null;
  }
  function light(t) {
    g.lit = t;
    parts().forEach(el => el.classList.toggle('lit', !!t && (el.dataset.hp || el.dataset.p) === t && A.st.lens === 'define'));
    const s = t === 'stem' && stemBox(), wr = $('wbox').getBoundingClientRect();
    if (s) { stem.style.left = (s.left - wr.left) + 'px'; stem.style.width = (s.right - s.left) + 'px'; stem.style.top = (word.offsetHeight + 2) + 'px'; }
    stem.classList.toggle('lit', !!s);
  }
  function aim(x, y) {
    const t = A.st.lens === 'define' ? target(x, y) : null;
    if (t === g.cand) return;
    g.cand = t; clearTimeout(g.timer);
    if (g.lit) light(null);
    if (t) g.timer = setTimeout(() => { light(t); S.tick(t === 'stem' ? 0.3 : 0.7); }, DWELL);
  }
  g.reset = () => { clearTimeout(g.timer); g.cand = null; light(null); };

  word.addEventListener('pointermove', e => {
    if (g.press?.drag) return;
    if (g.press && Math.hypot(e.clientX - g.press.x, e.clientY - g.press.y) > 10) {
      if (A.st.lens === 'define' && Math.abs(e.clientX - g.press.x) > Math.abs(e.clientY - g.press.y) * 1.5) { g.press.drag = true; g.reset(); window.Gesture.start(g.press.x, g.press.y, e); }
      return;
    }
    aim(e.clientX, e.clientY);
  });
  word.addEventListener('pointerdown', e => {
    if (e.button === 2) return;
    word.setPointerCapture(e.pointerId);
    g.press = { x: e.clientX, y: e.clientY };
    if (e.pointerType !== 'mouse') { g.cand = undefined; aim(e.clientX, e.clientY); }
  });
  word.addEventListener('pointerup', e => {
    const p = g.press; g.press = null;
    if (!p) return;
    if (p.drag) { window.Gesture.end(e); return; }
    click(e.clientX, e.clientY);
    if (e.pointerType !== 'mouse') g.reset();
  });
  word.addEventListener('pointercancel', () => { if (g.press?.drag) window.Gesture.cancel(); g.press = null; g.reset(); });
  word.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !g.press) g.reset(); });
  word.addEventListener('contextmenu', e => e.preventDefault());

  function click(x, y) {
    const lens = A.st.lens, lit = g.lit;
    if (lens === 'define') {
      g.reset();
      if (lit === 'stem') A.go('transform');
      else if (lit) { A.st.piece = lit; A.go('dissect'); }
      else A.go('pronounce');
      return;
    }
    if (lens === 'dissect') {
      const t = target(x, y);
      if (t && t !== A.st.piece) { A.st.piece = t; S.lock(0.5); A.paint(); return; }
    }
    A.go('define');
  }
}
