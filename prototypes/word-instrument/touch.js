/* The word is the control. A quick click goes to Pronounce. Resting on a piece in the middle of the word lights
   it, and a click then opens Dissect on it. Resting low on the stem shows a stem line, and a click opens Transform.
   From any other lens, a click on the word returns to Define. In Dissect, a click picks a piece; on the picked one, Define. */
{
  const A = window.App, L = window.LEX, S = window.Sound, $ = id => document.getElementById(id);
  const word = $('word'), stem = $('stem'), DWELL = 280, HOLD = 700;
  const g = { cand: null, lit: null, timer: 0, press: null };
  window.Touch = g;

  const parts = () => [...word.querySelectorAll('[data-hp], [data-p]')];
  function stemBox() {
    const p = parts(); if (p.length < 2) return null;
    const a = p[0].getBoundingClientRect(), b = p[1].getBoundingClientRect();
    return { left: a.left, right: b.right };
  }
  /* the word's baseline and the top of its x-height, in viewport pixels */
  const ink = document.createElement('canvas').getContext('2d');
  function lines() {
    const probe = document.createElement('i');
    probe.style.cssText = 'display:inline-block;width:0;height:0';
    word.append(probe);
    const base = probe.getBoundingClientRect().top;
    probe.remove();
    const cs = getComputedStyle(word);
    ink.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return { base, x: base - ink.measureText('x').actualBoundingBoxAscent };
  }
  /* what sits under the pointer. In Define the word has three bands inside its text box:
     above the x-height is the sound (nothing to light), the x-height holds the pieces, and from the
     baseline down is the stem. */
  function target(x, y) {
    const r = word.getBoundingClientRect();
    /* the letters' own boxes are taller than the line, so the bands have no top or bottom edge of their own:
       wherever the pointer still touches the word, it is in the top or the bottom band */
    if (x < r.left || x > r.right) return null;
    const lens = A.st.lens;
    if (lens !== 'define' && lens !== 'dissect') return null;
    if (lens === 'define') {
      const l = lines();
      if (y < l.x) return null;
      if (y > l.base) return stemBox() ? 'stem' : null;
    }
    const all = parts(); if (!all.length) return null;
    const p = all.find(el => x <= el.getBoundingClientRect().right) || all[all.length - 1];
    return p.dataset.hp || p.dataset.p;
  }
  function light(t) {
    g.lit = t;
    parts().forEach(el => el.classList.toggle('lit', !!t && (el.dataset.hp || el.dataset.p) === t && A.st.lens === 'define'));
    const s = t === 'stem' && stemBox(), wr = $('wbox').getBoundingClientRect();
    if (s) { stem.style.left = (s.left - wr.left) + 'px'; stem.style.width = (s.right - s.left) + 'px'; stem.style.top = (lines().base - wr.top + parseFloat(getComputedStyle(word).fontSize) * 0.2 + 2) + 'px'; }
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
    if (g.press?.ring) { window.Radial.track(e.clientX, e.clientY); return; }
    if (g.press?.scrub) { window.Scrub.at(e.clientX); return; }
    if (g.press?.drag) return;
    if (g.press && Math.hypot(e.clientX - g.press.x, e.clientY - g.press.y) > 10) {
      /* in Pronounce, sideways scrubs through the sounds; up and down still changes level */
      if (A.st.lens === 'pronounce' && Math.abs(e.clientX - g.press.x) > Math.abs(e.clientY - g.press.y)) { clearTimeout(g.press.hold); g.press.scrub = true; g.reset(); window.Scrub.at(e.clientX); return; }
      /* a drag, in any lens: sideways compares, up and down changes level */
      clearTimeout(g.press.hold); g.press.drag = true; g.reset(); window.Gesture.start(g.press.x, g.press.y, e);
      return;
    }
    aim(e.clientX, e.clientY);
  });
  word.addEventListener('pointerdown', e => {
    if (e.button === 2) return;
    word.setPointerCapture(e.pointerId);
    const p = g.press = { x: e.clientX, y: e.clientY };
    if (e.pointerType !== 'mouse') {
      g.cand = undefined; aim(e.clientX, e.clientY);
      /* a finger has no right button: a long press opens the ring of forms instead */
      p.hold = setTimeout(() => { if (g.press === p && !p.drag) { p.ring = true; g.reset(); window.Radial.open(p.x, p.y); } }, HOLD);
    }
  });
  word.addEventListener('pointerup', e => {
    const p = g.press; g.press = null;
    if (!p) return;
    clearTimeout(p.hold);
    if (p.ring) { window.Radial.release(e.clientX, e.clientY, true); return; }
    if (p.scrub) { window.Scrub.end(); return; }
    if (p.drag) { window.Gesture.end(e); return; }
    if (window.Radial.on) return;
    click(e.clientX, e.clientY);
    if (e.pointerType !== 'mouse') g.reset();
  });
  word.addEventListener('pointercancel', () => { clearTimeout(g.press?.hold); if (g.press?.drag) window.Gesture.cancel(); if (g.press?.scrub) window.Scrub.end(); g.press = null; g.reset(); });
  word.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !g.press) g.reset(); });
  word.addEventListener('contextmenu', e => {
    e.preventDefault();
    if (g.press) { clearTimeout(g.press.hold); g.press.ring = true; }
    g.reset(); window.Radial.open(e.clientX, e.clientY);
  });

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
