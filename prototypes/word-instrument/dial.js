/* The lens dial beside the word: the current lens with its neighbours faded.
   It follows the word's changes, and turns with a drag, a wheel or a trackpad, one detent at a time. */
/* On a phone the dial lies flat along the bottom of the screen, under the thumb, and leaves the word the whole
   width: its scale runs sideways past a needle in the middle, and the index shows it too, standing on Find. */
/* A drag may pass several lenses, but each one catches: it takes a pull of PULL to leave a lens, and for CATCH
   after arriving the dial does not move. A drag that has already turned the dial stops short of Find; the
   index is reached by a pull of its own. */
{
  const A = window.App, S = window.Sound, $ = id => document.getElementById(id);
  const O = A.order, names = ['Find', 'Compare', 'Define', 'Transform', 'Dissect', 'Pronounce'], MARKS = 5, PULL = 46, CATCH = 240, COL = 112;
  const dial = $('dial'), reel = $('dreel'), flat = matchMedia('(max-width: 560px)');
  /* each name and mark knows its place along the scale, --i, and the scale which lens it stands on, --n:
     style.css turns those into a place down the page, or across it on a phone */
  reel.innerHTML = O.map((l, i) => `<span data-l="${l}" style="--i:${i}">${names[i]}</span>`).join('') +
    [...Array((O.length + 3) * MARKS + 1)].map((_, i) => `<i${i % MARKS ? '' : ' class="M"'} style="--i:${i / MARKS - 2}"></i>`).join('');
  /* flat, the dial is not beside the word but a bar of its own, under the page and the index alike */
  const seat = () => { if (flat.matches) $('main').after(dial); else $('row').append(dial); };
  flat.addEventListener('change', seat); seat();
  const items = [...reel.querySelectorAll('span')];

  function show() {
    const n = O.indexOf(A.st.lens);
    reel.style.setProperty('--n', n);
    items.forEach((el, i) => { el.classList.toggle('on', i === n); el.classList.toggle('near', Math.abs(i - n) === 1); });
    dial.setAttribute('aria-valuetext', names[n]);
  }
  const prev = A.onLens;
  A.onLens = l => { prev?.(l); show(); };
  function step(d) {
    const n = Math.max(0, Math.min(O.length - 1, O.indexOf(A.st.lens) + d));
    /* from the index, a lens needs a word to open */
    if (O[n] === A.st.lens || (A.st.lens === 'dictionary' && !window.Dict.word)) { S.dull(); return; }
    /* the tape's small marks tick past the index line on the way to the next lens */
    for (let i = 0; i < MARKS; i++) setTimeout(() => S.tick(0.9 - n / 8), i * 38);
    A.go(O[n]);
  }

  A.turn = step;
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
  dial.addEventListener('pointerdown', e => { e.preventDefault(); dial.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, moved: false }; });
  dial.addEventListener('pointermove', e => {
    if (!drag) return;
    if (performance.now() < drag.held) { drag.x = e.clientX; drag.y = e.clientY; return; }
    /* flat, the scale follows the finger sideways: pulled to the left, it brings the next lens to the needle */
    const dy = flat.matches ? drag.x - e.clientX : drag.y - e.clientY;
    if (Math.abs(dy) < PULL) return;
    const to = O[O.indexOf(A.st.lens) + Math.sign(dy)];
    drag.x = e.clientX; drag.y = e.clientY;
    if (drag.moved && to === 'dictionary') return;
    drag.moved = true; drag.held = performance.now() + CATCH; step(Math.sign(dy));
  });
  dial.addEventListener('pointerup', e => {
    /* a tap on a name, flat, goes to that lens */
    if (drag && !drag.moved && flat.matches) { const r = dial.getBoundingClientRect(), d = Math.round((e.clientX - r.left - r.width / 2) / COL); if (d) step(d); }
    else if (drag && !drag.moved) { const r = dial.getBoundingClientRect(), y = e.clientY - r.top; const d = y < r.height / 3 ? -1 : y > r.height * 2 / 3 ? 1 : 0; if (d) step(d); }
    drag = null;
  });
  dial.addEventListener('pointercancel', () => { drag = null; });
  show();
}
