/* The Earcons page: every sound of the dictionary, drawn and playable. Click one to hear it. The ones marked with
   two arrows repeat as the pointer is dragged across them, or as they are scrolled sideways.
   Each is shown two ways: as its mark, which is a drawing of the idea, and as its waveform, which is measured
   from the sound itself. While one plays, the part already heard is in the active colour. */
(() => {
  const S = window.Sound, W = 250, H = 96, STEP = 2, DRAG = 16, sharp = Math.max(2, Math.ceil(devicePixelRatio || 1));
  const css = getComputedStyle(document.documentElement), ink = n => css.getPropertyValue('--' + n).trim();
  const plain = ink('foreground-primary'), lit = ink('interaction-active');
  document.querySelectorAll('[data-ic]').forEach(el => { el.outerHTML = window.Icon(el.dataset.ic, el.dataset.ic === 'sides' ? 20 : 14); });

  /* the frame: a scale of pitch on the left and the line of time along the bottom */
  const axis = [...Array(11)].map((_, i) => `<path class="ax${i % 5 ? '' : ' maj'}" d="M0 ${i * 9.6 + 0.5}h${i % 5 ? 6 : 14}"/>`).join('');
  const cell = e => `<button type="button" class="ear" data-id="${e.id}"${e.rep ? ' data-rep' : ''}>
    <span class="plot"><svg class="fr" width="280" height="97" viewBox="0 0 280 97" aria-hidden="true">${axis}<path class="base" d="M30 96.5H280"/>
      <g class="mk" transform="translate(30)">${e.marks.map(m => m[0]).join('')}</g></svg><canvas width="${W * sharp}" height="${H * sharp}"></canvas></span>
    <span class="nm">${e.name}${e.rep ? window.Icon('sides', 24) : ''}</span><span class="ds">${e.text}</span></button>`;
  const box = document.getElementById('ears');
  box.innerHTML = window.Earcons.map(row => `<div class="pair">${row.map(cell).join('')}</div>`).join('');
  const all = Object.fromEntries(window.Earcons.flat().map(e => [e.id, { ...e, el: box.querySelector(`[data-id="${e.id}"]`), ms: Math.max(...e.marks.map(m => m[1])) + 160 }]));

  /* the waveform: the loudest moment of each slice of the sound, one thin bar per slice; silence is a dotted line */
  function wave(e, done = 0) {
    const g = e.el.querySelector('canvas').getContext('2d'), mid = H / 2;
    g.setTransform(sharp, 0, 0, sharp, 0, 0); g.clearRect(0, 0, W, H);
    for (let i = 0; i < W / STEP; i++) {
      const h = Math.round((e.bars ? e.bars[i] : 0) * 40 * (e.tall || 0));
      g.fillStyle = i * STEP < done * W ? lit : plain;
      if (h > 0) g.fillRect(i * STEP, mid - h, 1, h * 2 + 1); else g.fillRect(i * STEP, mid, 1, 1);
    }
  }
  /* each part of a sound is rendered on its own and laid in at its moment */
  async function measure(e) {
    const n = 48 * 1400, mix = new Float32Array(n);
    for (const [fn, arg, at] of e.play) {
      const d = await S.offline(s => s[fn](arg)), o = at * 48;
      for (let i = 0; i < d.length && i + o < n; i++) mix[i + o] += d[i];
    }
    /* from where it starts to where it has died away */
    let peak = 0, end = 0;
    mix.forEach(v => { peak = Math.max(peak, Math.abs(v)); });
    const from = mix.findIndex(v => Math.abs(v) > peak * 0.02);
    mix.forEach((v, i) => { if (Math.abs(v) > peak * 0.02) end = i; });
    const len = Math.round((end - from) * 1.12), per = len / (W / STEP);
    e.ms = len / 48; e.peak = peak;
    e.bars = [...Array(W / STEP)].map((_, i) => { let m = 0; for (let k = Math.floor(i * per); k < (i + 1) * per; k++) m = Math.max(m, Math.abs(mix[from + k] || 0)); return m / peak; });
  }
  /* How tall each is drawn follows how loud it is beside the loudest, which alone fills the frame. The quiet ones
     are raised, or they would be too small to read */
  async function measureAll() {
    const list = Object.values(all);
    for (const e of list) await measure(e).catch(() => {});
    const top = Math.max(...list.map(e => e.peak || 0));
    list.forEach(e => { e.tall = Math.pow((e.peak || 0) / top, 0.35); wave(e); });
  }
  if (S.offline && (window.OfflineAudioContext || window.webkitOfflineAudioContext)) measureAll();
  Object.values(all).forEach(e => wave(e));

  /* only one is shown playing at a time */
  let now = null;
  function settle() {
    if (!now) return;
    now.timers.forEach(clearTimeout); cancelAnimationFrame(now.frame);
    now.e.el.classList.remove('live'); now.e.el.querySelectorAll('.mk .on').forEach(m => m.classList.remove('on'));
    wave(now.e); now = null;
  }
  function play(e, arg) {
    settle();
    const t0 = performance.now(), marks = [...e.el.querySelector('.mk').children];
    now = { e, timers: e.play.map(([fn, a, at]) => setTimeout(() => S[fn](arg ?? a), at)) };
    e.el.classList.add('live');
    const run = now, frame = () => {
      if (now !== run) return;
      const t = performance.now() - t0;
      marks.forEach((m, i) => m.classList.toggle('on', t >= e.marks[i][1]));
      wave(e, Math.min(1, t / e.ms));
      if (t > Math.max(e.ms, 140) + 60) settle(); else run.frame = requestAnimationFrame(frame);
    };
    frame();
  }

  const of = el => all[el?.closest?.('.ear')?.dataset.id];
  /* a press plays it. One that repeats plays again for every stretch the pointer is dragged across it */
  let drag = null;
  box.addEventListener('pointerdown', ev => {
    const e = of(ev.target);
    if (!e || ev.button) return;
    play(e);
    if (e.rep) { drag = { e, x: ev.clientX, n: 0 }; e.el.setPointerCapture(ev.pointerId); }
  });
  const again = (e, n, x) => { const r = e.el.getBoundingClientRect(); play(e, e.rep(n, Math.min(1, Math.max(0, (x - r.left) / r.width)))); };
  box.addEventListener('pointermove', ev => {
    if (!drag || Math.abs(ev.clientX - drag.x) < DRAG) return;
    drag.x = ev.clientX; again(drag.e, ++drag.n, ev.clientX);
  });
  ['pointerup', 'pointercancel'].forEach(t => box.addEventListener(t, () => { drag = null; }));
  box.addEventListener('keydown', ev => { const e = of(ev.target); if (e && (ev.key === 'Enter' || ev.key === ' ') && !ev.repeat) { ev.preventDefault(); play(e); } });
  /* a sideways scroll over one that repeats plays it once per stretch, and does not move the page */
  let roll = 0, turns = 0;
  box.addEventListener('wheel', ev => {
    const e = of(ev.target);
    if (!e?.rep || Math.abs(ev.deltaX) <= Math.abs(ev.deltaY)) return;
    ev.preventDefault();
    roll += ev.deltaX;
    if (Math.abs(roll) < 30) return;
    roll = 0; again(e, ++turns, ev.clientX);
  }, { passive: false });

  /* the two ways of drawing them */
  document.querySelector('.segs').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    S.tick(0.5);
    document.body.dataset.view = b.dataset.view;
    document.querySelectorAll('.segs button').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
})();
