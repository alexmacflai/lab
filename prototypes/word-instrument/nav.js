/* Three ways to move between the lenses, to compare on a phone. A: the word is the control.
   B: a depth tape on the right edge. C: a tuner strip under the word. */
{
  const A = window.App, S = window.Sound, $ = id => document.getElementById(id);
  const names = { define: 'Define', compare: 'Compare', transform: 'Transform', dissect: 'Dissect', pronounce: 'Pronounce' };
  const O = A.order, STEP_B = 56, STEP_C = 112;
  let opt = ['a', 'b', 'c'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'a';
  const idx = () => O.indexOf(A.st.lens);

  function setOpt(o) {
    opt = o;
    document.body.classList.remove('nav-a', 'nav-b', 'nav-c');
    document.body.classList.add('nav-' + o);
    document.querySelectorAll('#opt button').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === o));
    try { history.replaceState(null, '', '#' + o); } catch (e) { location.hash = o; }
    show();
  }
  $('opt').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.o !== opt) { setOpt(b.dataset.o); S.click(); } });
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (['a', 'b', 'c'].includes(h) && h !== opt) setOpt(h); });

  /* the indicators follow the lens */
  $('reel').innerHTML = O.map((l, i) => `<i style="top:${i * STEP_B}px;width:${14}px"></i><em data-l="${l}" style="top:${i * STEP_B}px">${names[l]}</em>`).join('') +
    [...Array((O.length - 1) * 4)].map((_, i) => i % 4 ? `<i style="top:${i * STEP_B / 4}px;width:6px"></i>` : '').join('');
  $('strip').innerHTML = O.map((l, i) => `<span data-l="${l}" style="left:${i * STEP_C}px">${names[l]}</span>`).join('') +
    [...Array((O.length - 1) * 8 + 1)].map((_, i) => `<i style="left:${i * STEP_C / 8}px;height:${i % 8 ? 5 : 9}px"></i>`).join('');
  let pos = 0;
  function show(live) {
    if (!live) pos = idx();
    $('cap').textContent = names[A.st.lens];
    $('reel').style.transform = `translateY(${-pos * STEP_B}px)`;
    $('strip').style.transform = `translateX(${-pos * STEP_C}px)`;
    document.querySelectorAll('#reel em, #strip span').forEach(el => el.classList.toggle('on', el.dataset.l === A.st.lens));
  }
  A.onLens = () => show();

  /* A: tap the word to step on, tap a piece to dissect it, hold to hear it */
  let press = null;
  const word = $('word');
  word.addEventListener('pointerdown', e => {
    if (opt !== 'a') return;
    press = { t: setTimeout(() => { press.held = true; word.classList.remove('holding'); A.go('pronounce'); setTimeout(() => A.speak(false), 300); }, 520) };
    word.classList.add('holding');
  });
  const cancel = () => { if (press) clearTimeout(press.t); word.classList.remove('holding'); };
  word.addEventListener('pointerleave', () => { cancel(); press = null; });
  word.addEventListener('pointercancel', () => { cancel(); press = null; });
  word.addEventListener('contextmenu', e => { if (opt === 'a') e.preventDefault(); });
  word.addEventListener('click', e => {
    if (opt !== 'a') return;
    const p = press; cancel(); press = null;
    if (p?.held) { e.preventDefault(); return; }
    const hp = e.target.closest('[data-hp]'), piece = e.target.closest('[data-p]');
    if (hp && matchMedia('(hover: hover)').matches) { e.preventDefault(); A.st.piece = hp.dataset.hp; A.go('dissect'); return; }
    if (piece && piece.dataset.p !== A.st.piece) return;
    e.preventDefault();
    A.go(O[(idx() + 1) % O.length]);
  });
  $('cap').addEventListener('click', () => A.go(O[(idx() + 1) % O.length]));

  /* B and C: drag a scale through the lenses, with a detent at each one */
  function scale(el, axis, step) {
    let d = null;
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); d = { p: e[axis], start: pos, moved: false }; });
    el.addEventListener('pointermove', e => {
      if (!d) return;
      const delta = (e[axis] - d.p) / step;
      if (Math.abs(e[axis] - d.p) > 4) d.moved = true;
      const prev = Math.round(pos);
      pos = Math.max(0, Math.min(O.length - 1, d.start - delta));
      if (Math.round(pos) !== prev) S.tick(1 - pos / 4);
      else if (Math.floor(pos * 4) !== Math.floor((d.last ?? pos) * 4)) S.tick(0.9);
      d.last = pos;
      el.firstElementChild.style.transition = 'none';
      show(true);
    });
    const up = e => {
      if (!d) return;
      el.firstElementChild.style.transition = '';
      const tapped = !d.moved && e.target.closest('[data-l]');
      d = null;
      const lens = tapped ? tapped.dataset.l : O[Math.round(pos)];
      if (lens === A.st.lens) { show(); S.click(); } else A.go(lens);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); const n = Math.max(0, Math.min(4, idx() + Math.sign(e.deltaY || e.deltaX))); if (O[n] !== A.st.lens) A.go(O[n]); }, { passive: false });
  }
  scale($('tape'), 'clientY', STEP_B);
  scale($('tuner'), 'clientX', STEP_C);
  setOpt(opt);
}
