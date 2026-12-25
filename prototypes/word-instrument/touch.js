/* The word is the control. A quick click goes to Pronounce. Resting on a piece in the middle of the word lights
   it, and a click then opens Dissect on it. Resting on the top shows where its syllables part. Resting low on the stem shows a stem line, and a click opens Transform.
   From any other lens, a click on the word returns to Define. In Dissect, a click picks a piece; on the picked one, Define. */
{
  const A = window.App, L = window.LEX, S = window.Sound, $ = id => document.getElementById(id);
  const word = $('word'), DWELL = 280, HOLD = 700, SLIP = 16;
  const g = { cand: null, lit: null, timer: 0, press: null };
  window.Touch = g;

  const parts = () => [...word.querySelectorAll('[data-hp], [data-p]')];
  function stemBox() {
    const p = [...word.querySelectorAll('.st')]; if (!p.length) return null;
    return { left: p[0].getBoundingClientRect().left, right: p[p.length - 1].getBoundingClientRect().right };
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
     above the x-height is the sound, the x-height holds the pieces, and from the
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
      if (y < l.x) return L.syllables.length > 1 ? 'sound' : null;
      if (y > l.base) return stemBox() ? 'stem' : null;
    }
    const all = parts(); if (!all.length) return null;
    const p = all.find(el => x <= el.getBoundingClientRect().right) || all[all.length - 1];
    return p.dataset.hp || p.dataset.p;
  }
  /* where each syllable after the first begins, measured from the word's left edge */
  function cuts() {
    const texts = [], walk = document.createTreeWalker(word, NodeFilter.SHOW_TEXT), left = word.getBoundingClientRect().left;
    for (let n, at = 0; (n = walk.nextNode()); at += n.length) texts.push([n, at]);
    return L.syllables.slice(1).map(({ a }) => {
      const [n, at] = texts.find(([n, at]) => a < at + n.length), r = document.createRange();
      r.setStart(n, a - at); r.setEnd(n, a - at + 1);
      return r.getBoundingClientRect().left - left;
    });
  }
  /* hovering a piece shows it in its own colour; hovering the stem underlines it and shows what is left
     over, the ending, in the colour of transformation; hovering the top draws a line between each two syllables */
  function light(t) {
    g.lit = t;
    parts().forEach(el => el.classList.toggle('lit', !!t && (el.dataset.hp || el.dataset.p) === t && A.st.lens === 'define'));
    word.classList.toggle('stemlit', t === 'stem');
    word.querySelectorAll('.cut').forEach(el => el.remove());
    if (t === 'sound') cuts().forEach(x => { const i = document.createElement('i'); i.className = 'cut'; i.style.left = x + 'px'; word.append(i); });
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
    /* the finger that opened the ring is not on its middle: it aims only once it has moved */
    if (g.press?.ring) { if (g.press.aimed || Math.hypot(e.clientX - g.press.x, e.clientY - g.press.y) > SLIP) { g.press.aimed = true; window.Radial.track(e.clientX, e.clientY); } return; }
    if (g.press?.drag) return;
    /* the stress marks under the word are their own small controls */
    if (!g.press && e.target.closest('.sm')) { window.Scrub.end(); return; }
    if (g.press && Math.hypot(e.clientX - g.press.x, e.clientY - g.press.y) > 10) {
      /* a drag, in any lens: sideways compares, up and down changes level */
      clearTimeout(g.press.hold); g.press.drag = true; g.reset(); window.Scrub.end(); window.Gesture.start(g.press.x, g.press.y, e);
      return;
    }
    /* in Pronounce, a pointer moving over the word scrubs through its sounds, until a control opens */
    if (A.st.lens === 'pronounce' && e.pointerType === 'mouse' && !g.press && !window.Radial.on) { window.Scrub.at(e.clientX); return; }
    aim(e.clientX, e.clientY);
  });
  word.addEventListener('pointerdown', e => {
    if (e.button === 2 || e.target.closest('.sm')) return;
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
    if (p.ring) { if (p.aimed) window.Radial.release(e.clientX, e.clientY, true); else window.Radial.hold(); return; }
    if (p.drag) { window.Gesture.end(e); return; }
    if (window.Radial.on) return;
    click(e.clientX, e.clientY, e.pointerType !== 'mouse');
    if (e.pointerType !== 'mouse') g.reset();
  });
  word.addEventListener('pointercancel', () => { clearTimeout(g.press?.hold); if (g.press?.drag) window.Gesture.cancel(); g.press = null; g.reset(); });
  word.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !g.press) g.reset(); window.Scrub.end(); });
  word.addEventListener('contextmenu', e => {
    e.preventDefault();
    if (g.press) { clearTimeout(g.press.hold); g.press.ring = true; }
    g.reset(); window.Scrub.end(); window.Radial.open(e.clientX, e.clientY);
  });

  function click(x, y, finger) {
    const lens = A.st.lens, lit = g.lit;
    /* a finger cannot run along the word to hear it, as a pointer does: a tap on a syllable says that syllable */
    if (lens === 'pronounce' && finger) {
      const syl = [...word.querySelectorAll('.syl-w')], s = syl.findIndex(el => x < el.getBoundingClientRect().right);
      if (syl.length) { A.hear(s < 0 ? syl.length - 1 : s); return; }
    }
    if (lens === 'define') {
      g.reset();
      if (lit === 'stem') A.go('transform');
      else if (lit && lit !== 'sound') { A.st.piece = lit; A.go('dissect'); }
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
