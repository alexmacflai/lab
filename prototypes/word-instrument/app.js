{
  const L = window.LEX, S = window.Sound, X = window.Lenses, $ = id => document.getElementById(id);
  const order = ['compare', 'define', 'transform', 'dissect', 'pronounce'];
  const st = { lens: 'define', role: 1, piece: 'spect', open: null, now: -1, fam: {}, more: false, slow: false, playing: false, resume: 0, ph: -1 };

  function paint(fade) {
    if (!L.morphemes.some(x => x.id === st.piece)) st.piece = 'spect';
    const v = X[st.lens](st);
    st.roleFrom = st.famFrom = undefined;
    const apply = () => {
      $('word').innerHTML = v.word; $('sub').innerHTML = v.sub;
      $('head').classList.toggle('ipa', st.lens === 'pronounce'); $('head').classList.toggle('tf', st.lens === 'transform');
      $('main').dataset.lens = st.lens;
      $('lens').innerHTML = v.body;
      window.Mouth.rest();
      settle();
      $('word').classList.remove('out'); $('lens').classList.remove('out');
    };
    window.App?.onLens?.(st.lens);
    if (!fade) return apply();
    $('word').classList.add('out'); $('lens').classList.add('out');
    setTimeout(apply, 140);
  }
  /* after a paint: fit a long word beside the dial, line things up, and let the dials roll to their place */
  function settle() {
    const word = $('word'), head = $('head');
    head.style.setProperty('--k', 1);
    const room = $('wbox').clientWidth;
    if (word.offsetWidth > room) head.style.setProperty('--k', (room / word.offsetWidth).toFixed(3));
    alignIpa(); alignDial();
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('[data-to]').forEach(el => { el.style.transform = `translateY(${el.dataset.to}${el.dataset.unit || 'em'})`; })));
  }
  /* line the syllables' sounds up on one row, a fixed distance under the word's baseline */
  function alignIpa() {
    const base = $('word').querySelector('.base');
    if (!base) return;
    const y = base.getBoundingClientRect().bottom;
    $('word').querySelectorAll('.syl-w').forEach(s => { const top = y - s.getBoundingClientRect().top; s.querySelector('sub').style.top = (top + 26) + 'px'; s.querySelector('.sm').style.top = (top + 56) + 'px'; });
  }
  /* In the wheel of words every row is a whole word, so its letters keep their own spacing. Slide each row
     until the shared piece sits under its own column in the big word, where the piece that does not move
     is drawn once. The same pass gives each column room for its note and centres the meaning. */
  function alignDial() {
    const cols = [...$('word').querySelectorAll('.col')];
    cols.forEach(c => { c.style.minWidth = ''; c.style.minWidth = Math.ceil(Math.max(c.querySelector('.pc').getBoundingClientRect().width, c.querySelector('.note').getBoundingClientRect().width)) + 'px'; });
    const d = document.querySelector('.wdial'), col = $('word').querySelector('.col.on');
    if (!d || !col) return;
    const box = d.getBoundingClientRect(), x = col.getBoundingClientRect().left - box.left;
    d.querySelectorAll('.wr').forEach(r => { r.style.left = (x - r.querySelector('.a').getBoundingClientRect().width) + 'px'; });
    d.querySelector('.fix').style.left = x + 'px';
    const on = d.querySelector('.wr.on'), mean = d.querySelector('.fmean');
    if (!on) return;
    const w = on.getBoundingClientRect(), left = parseFloat(on.style.left), mw = mean.getBoundingClientRect().width;
    mean.style.left = Math.max(0, Math.min(box.width - mw, left + w.width / 2 - mw / 2)) + 'px';
  }
  addEventListener('resize', settle);
  document.fonts?.ready.then(settle);

  function go(lens) {
    if (lens === st.lens) return;
    hush(); window.Scrub?.end(); st.lens = lens; if (lens !== 'compare') { st.open = null; st.hit = null; }
    S.lock(order.indexOf(lens) / 4);
    $('main').scrollTo({ top: 0 });
    paint(true);
  }

  /* choosing a form makes it the word in every lens */
  function setRole(i) {
    i = Math.max(0, Math.min(L.roles.length - 1, i));
    if (i === st.role) { S.dull(); return; }
    hush(); st.roleFrom = st.role; st.role = i; st.now = -1; st.open = st.hit = null;
    L.set(L.roles[i].w);
    S.detent(1 - i / 4);
    paint();
  }
  function setFam(i) {
    const f = X.family(st);
    i = Math.max(0, Math.min(f.list.length - 1, i));
    if (i === f.idx) { S.dull(); return; }
    st.famFrom = f.idx; st.fam[f.key] = i;
    S.detent(1 - i / f.list.length);
    paint();
  }
  /* turn whichever dial of words the lens has, one place */
  function turn(d) {
    if (st.lens === 'transform') setRole(st.role + d);
    else if (st.lens === 'dissect') setFam(X.family(st).idx + d);
    else return false;
    return true;
  }
  const dialled = () => st.lens === 'transform' || st.lens === 'dissect';

  addEventListener('keydown', e => {
    if (e.target.closest('input, #dial')) return;
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], t = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) go(order[(order.indexOf(st.lens) + d + 5) % 5]);
    if (t && dialled()) { e.preventDefault(); turn(t); }
  });

  /* scrolling anywhere but the lens dial turns the dial of words, one place a push */
  let acc = 0, last = 0, lock = 0;
  $('main').addEventListener('wheel', e => {
    if (!dialled() || e.target.closest('#dial')) return;
    e.preventDefault();
    const now = performance.now();
    if (now < lock) { acc = 0; return; }
    if (now - last > 220) acc = 0;
    last = now;
    acc += e.deltaMode ? e.deltaY * 40 : e.deltaY;
    if (Math.abs(acc) >= 60) { turn(Math.sign(acc)); acc = 0; lock = now + 180; }
  }, { passive: false });

  /* and so does a finger dragged up or down under the word, or a mouse dragged on the dial of words */
  let drag = null, dragged = false;
  $('lens').addEventListener('pointerdown', e => {
    dragged = false;
    if (!dialled() || (e.pointerType === 'mouse' && !e.target.closest('.wdial'))) return;
    drag = { y: e.clientY, id: e.pointerId };
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = drag.y - e.clientY;
    if (Math.abs(dy) >= 30) { dragged = true; turn(Math.sign(dy)); drag.y = e.clientY; }
  });
  addEventListener('pointerup', () => { drag = null; });
  addEventListener('pointercancel', () => { drag = null; });

  const hovers = matchMedia('(hover: hover)').matches;
  $('main').addEventListener('click', e => {
    if (dragged) { dragged = false; return; }
    const row = e.target.closest('[data-row]'), role = e.target.closest('[data-role]'), fam = e.target.closest('[data-fam]');
    const say = e.target.closest('[data-say]');
    if (e.target.closest('[data-more]')) { st.more = !st.more; S.tick(0.5); paint(); }
    /* a pointer that can hover shows a row's meaning by hovering; a finger taps for it */
    if (row && !hovers) { st.open = st.open === row.dataset.row ? null : row.dataset.row; S.tick(0.6); paint(); }
    if (role) setRole(+role.dataset.role);
    if (fam) setFam(+fam.dataset.fam);
    if (say) speak();
    const speed = e.target.closest('[data-speed]'), mark = e.target.closest('.sm');
    if (speed) { if (lever.moved) lever.moved = false; else setSlow(!st.slow); }
    if (mark && !hovers) mark.classList.toggle('open');
  });
  /* the speed lever: click it to flip it, or drag it down to half speed and up to full speed */
  const lever = { y: null, moved: false };
  function setSlow(v) {
    if (v === st.slow) return;
    st.slow = v; S.shift(!v);
    const el = document.querySelector('[data-speed]');
    if (el) { el.classList.toggle('slow', v); el.setAttribute('aria-checked', v); }
  }
  $('lens').addEventListener('pointerdown', e => {
    const el = e.target.closest('[data-speed]');
    if (!el) return;
    lever.y = e.clientY; lever.moved = false;
    try { el.setPointerCapture(e.pointerId); } catch (x) { /* no capture, the drag still works inside the lever */ }
  });
  $('lens').addEventListener('pointermove', e => {
    if (lever.y == null || Math.abs(e.clientY - lever.y) < 10) return;
    lever.moved = true;
    setSlow(e.clientY > lever.y);
  });
  ['pointerup', 'pointercancel'].forEach(t => $('lens').addEventListener(t, () => { lever.y = null; }));
  let over = null;
  $('lens').addEventListener('pointerover', e => {
    const row = e.pointerType === 'mouse' && e.target.closest('.scale li');
    if (row !== over) { over = row; if (row) S.tick(0.6); }
  });

  /* Play speaks the word from where it stopped; while it speaks, the same button pauses it there */
  const word = () => { if (st.lens === 'pronounce') { $('word').innerHTML = X.pronounce(st).word; alignIpa(); } };
  const button = () => { const b = document.querySelector('[data-say]'); if (b) { b.textContent = st.playing ? 'Pause' : 'Play'; b.classList.toggle('on', st.playing); } };
  function speak() {
    if (st.playing) { window.Voice.stop(); st.playing = false; st.resume = Math.max(0, st.ph); button(); return; }
    const from = st.resume;
    st.playing = window.Voice.say(L.word, L.phones.length, from, st.slow, (n, ms) => {
      st.ph = n; window.Mouth.set(L.phones[n][0], true, ms);
      if (L.phones[n][1] !== st.now) { st.now = L.phones[n][1]; word(); }
    }, () => { st.playing = false; st.resume = 0; st.ph = -1; st.now = -1; window.Mouth.set(null); word(); button(); });
    button();
  }
  /* leaving the lens, or changing the word, ends whatever was being said */
  function hush() {
    if (!st.playing && !st.resume) return;
    window.Voice.stop(); st.playing = false; st.resume = 0; st.ph = -1; st.now = -1;
  }

  window.App = { st, order, go, paint, speak, setRole };
  paint();
}
