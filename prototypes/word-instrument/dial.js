/* The lens dial beside the word: the current lens with its neighbours faded.
   It follows the word's changes, and turns with a drag, a wheel or a trackpad, one detent at a time. */
/* A drag may pass several lenses, but each one catches: it takes a pull of PULL to leave a lens, and for CATCH
   after arriving the dial does not move. A drag that has already turned the dial stops short of Find; the
   index is reached by a pull of its own. */
{
  const A = window.App, S = window.Sound, $ = id => document.getElementById(id);
  const O = A.order, names = ['Find', 'Compare', 'Define', 'Transform', 'Dissect', 'Pronounce'], ROW = 29, PULL = 46, CATCH = 240;
  const dial = $('dial'), reel = $('dreel');
  reel.innerHTML = O.map((l, i) => `<span data-l="${l}" style="top:${i * ROW}px">${names[i]}</span>`).join('') +
    [...Array((O.length + 3) * 4 + 1)].map((_, i) => `<i style="top:${(i - 8) * ROW / 4}px"></i>`).join('');
  const items = [...reel.querySelectorAll('span')];

  function show() {
    const n = O.indexOf(A.st.lens);
    reel.style.transform = `translateY(${-n * ROW}px)`;
    items.forEach((el, i) => { el.classList.toggle('on', i === n); el.classList.toggle('near', Math.abs(i - n) === 1); });
    dial.setAttribute('aria-valuetext', names[n]);
  }
  const prev = A.onLens;
  A.onLens = l => { prev?.(l); show(); };
  function step(d) {
    const n = Math.max(0, Math.min(O.length - 1, O.indexOf(A.st.lens) + d));
    if (O[n] === A.st.lens) { S.dull(); return; }
    /* the tape's small marks tick past the index line on the way to the next lens */
    for (let i = 0; i < 4; i++) setTimeout(() => S.tick(0.9 - n / 8), i * 38);
    A.go(O[n]);
  }

  let acc = 0, last = 0, lock = 0;
  dial.addEventListener('wheel', e => {
    e.preventDefault();
    const now = performance.now();
    if (now < lock) { window.Wheel.push(e); acc = 0; return; }
    if (now - last > 220) acc = 0;
    last = now;
    /* what the trackpad sends after the fingers have left it does not turn the dial, and the scroll that
       reaches Find ends there: the index below starts with a new scroll */
    acc += window.Wheel.push(e);
    if (Math.abs(acc) >= 60) { step(Math.sign(acc)); acc = 0; lock = now + 280; if (A.st.lens === 'dictionary') window.Wheel.hold(); }
  }, { passive: false });

  let drag = null;
  dial.addEventListener('pointerdown', e => { e.preventDefault(); dial.setPointerCapture(e.pointerId); drag = { y: e.clientY, moved: false }; });
  dial.addEventListener('pointermove', e => {
    if (!drag) return;
    if (performance.now() < drag.held) { drag.y = e.clientY; return; }
    const dy = drag.y - e.clientY;
    if (Math.abs(dy) < PULL) return;
    const to = O[O.indexOf(A.st.lens) + Math.sign(dy)];
    drag.y = e.clientY;
    if (drag.moved && to === 'dictionary') return;
    drag.moved = true; drag.held = performance.now() + CATCH; step(Math.sign(dy));
  });
  dial.addEventListener('pointerup', e => {
    if (drag && !drag.moved) { const r = dial.getBoundingClientRect(), y = e.clientY - r.top; const d = y < r.height / 3 ? -1 : y > r.height * 2 / 3 ? 1 : 0; if (d) step(d); }
    drag = null;
  });
  dial.addEventListener('pointercancel', () => { drag = null; });
  dial.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
  show();
}
