/* Sonar field on the sense layer: bearing is the kind of relation, range is drift in meaning. */
window.Sonar = (() => {
  const L = window.LEX, S = window.Sound, B = window.Bench, F = L.families;
  const HALF = 10, sectors = [
    { name: 'Synonyms', at: 0, col: '#c2acff', rows: L.synonyms.slice(0, 8) },
    { name: 'Forms', at: 90, col: '#ecebe6', rows: F.stem.map(([w, g], i) => [w, 0.9 - i * 0.1, g]) },
    { name: 'Antonyms', at: 180, col: '#ff5f8d', rows: L.antonyms.slice(0, 8) },
    { name: 'Sound', at: 270, col: '#ecebe6', rows: F.sound.map(([w, g], i) => [w, 0.8 - i * 0.1, g]) }
  ];
  const contacts = sectors.flatMap(s => s.rows.map(([w, c, g], i, a) => ({ w, c, g, s, angle: (s.at - 34 + i * 68 / (a.length - 1) + 360) % 360, r: 0.16 + (1 - c) * 0.8, lit: 0 })));
  let st = null;
  const rgba = (hex, a) => `rgba(${[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join()},${a.toFixed(3)})`;
  const diff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

  function open(kind) {
    const el = document.createElement('div');
    el.className = 'tool';
    el.innerHTML = '<canvas aria-label="Field of related words. Drag to steer the beam."></canvas><div class="read" aria-live="polite"></div>';
    const home = kind === 'syn' ? 0 : 180;
    st = { el, cv: el.querySelector('canvas'), read: el.querySelector('.read'), home, bearing: home, range: 1, beam: new Set(), lock: null, idleAt: 0, user: false, raf: 0, last: performance.now(), detent: 0, t: 0 };
    B.mount(el, close);
    B.hint('Drag to steer the beam: the angle picks the kind of word, the distance how far it drifts. Tap a word to read it.');
    bind(); readout();
    st.raf = requestAnimationFrame(frame);
  }
  function close() { if (st) cancelAnimationFrame(st.raf); st = null; }

  function geo() {
    const cv = st.cv, w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
    return { w, h, dpr, cx: w / 2, cy: h / 2, R: Math.min(w / 2 - 44, h / 2 - 24) };
  }
  const polar = (g, deg, r) => { const t = (deg - 90) * Math.PI / 180; return [g.cx + Math.cos(t) * r * g.R, g.cy + Math.sin(t) * r * g.R]; };
  const inBeam = k => diff(k.angle, st.bearing) <= HALF && k.r <= st.range;

  function frame(now) {
    if (!st) return;
    const dt = Math.min(0.05, (now - st.last) / 1000); st.last = now;
    if (!st.user && now > st.idleAt) { st.t += dt; st.bearing = (st.home + Math.sin(st.t * 0.9) * 40 + 360) % 360; }
    const beam = new Set(contacts.filter(inBeam));
    beam.forEach(k => { if (!st.beam.has(k)) S.ping(1 - k.r); });
    if ([...beam].join() !== [...st.beam].join()) { st.beam = beam; readout(); }
    contacts.forEach(k => { k.lit = beam.has(k) ? 1 : Math.max(0, k.lit - dt / 2.4); });
    draw();
    st.raf = requestAnimationFrame(frame);
  }

  function draw() {
    const g = geo(), c = st.cv.getContext('2d');
    if (g.R < 40) return;
    c.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); c.clearRect(0, 0, g.w, g.h); c.lineWidth = 1;
    [0.33, 0.66, 1].forEach(r => { c.strokeStyle = rgba('#ecebe6', r === 1 ? 0.3 : 0.1); c.beginPath(); c.arc(g.cx, g.cy, g.R * r, 0, 7); c.stroke(); });
    c.font = '12px "Inter Tight", system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
    sectors.forEach(s => { const [x, y] = polar(g, s.at, 1 + 14 / g.R); c.fillStyle = rgba(s.col, 0.6); c.fillText(s.name, x, y); });
    const t = (st.bearing - 90) * Math.PI / 180, h = HALF * Math.PI / 180;
    c.fillStyle = rgba('#ecebe6', 0.07); c.beginPath(); c.moveTo(g.cx, g.cy); c.arc(g.cx, g.cy, g.R * st.range, t - h, t + h); c.closePath(); c.fill();
    c.strokeStyle = rgba('#ecebe6', 0.9); c.beginPath(); c.moveTo(g.cx, g.cy); c.lineTo(...polar(g, st.bearing, st.range)); c.stroke();
    c.fillStyle = '#ecebe6'; c.beginPath(); c.arc(g.cx, g.cy, 2.5, 0, 7); c.fill();
    const boxes = [];
    [...contacts].sort((a, b) => (b === st.lock) - (a === st.lock) || b.lit - a.lit).forEach(k => {
      const [x, y] = polar(g, k.angle, k.r), locked = k === st.lock;
      c.fillStyle = rgba(k.s.col, 0.25 + k.lit * 0.75); c.fillRect(x - 1.5, y - 1.5, 3, 3);
      if (locked) { c.strokeStyle = k.s.col; c.strokeRect(x - 6, y - 6, 12, 12); }
      if (k.lit < 0.03 && !locked) return;
      c.font = `${locked ? 19 : 16}px "Instrument Serif", Georgia, serif`; c.textAlign = 'left';
      const w = c.measureText(k.w).width, left = x + w + 10 > g.w ? x - w - 8 : x + 8, b = [left - 2, y - 9, left + w + 2, y + 9];
      if (boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return;
      boxes.push(b); c.fillStyle = rgba(k.s.col, locked ? 1 : k.lit); c.fillText(k.w, left, y);
    });
  }

  function readout() {
    const k = st.lock || [...st.beam].sort((a, b) => a.r - b.r)[0];
    const sec = sectors.reduce((a, s) => (diff(s.at, st.bearing) < diff(a.at, st.bearing) ? s : a));
    st.read.innerHTML = k
      ? `<p class="k">${k.s.name} · ${Math.round(k.c * 100)}% near · ${st.beam.size} in beam</p><h3 style="color:${k.s.col}">${k.w}</h3><p>${k.g}</p>`
      : `<p class="k">${sec.name} · nothing in the beam</p><p style="color:var(--mid)">Turn, or reach further out.</p>`;
  }

  function bind() {
    const cv = st.cv; let down = null;
    const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const aim = ([x, y]) => {
      const g = geo(), dx = x - g.cx, dy = y - g.cy;
      st.bearing = (Math.atan2(dy, dx) * 180 / Math.PI + 90 + 360) % 360;
      st.range = Math.max(0.2, Math.min(1, Math.hypot(dx, dy) / g.R));
      const d = Math.floor(st.bearing / 6) * 100 + Math.round(st.range * 10);
      if (d !== st.detent) { st.detent = d; S.tick(st.range); }
    };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); down = { p: at(e), moved: false }; st.user = true; });
    cv.addEventListener('pointermove', e => {
      if (!down) return; const p = at(e);
      if (!down.moved && Math.hypot(p[0] - down.p[0], p[1] - down.p[1]) < 6) return;
      down.moved = true; aim(p);
    });
    const up = e => {
      if (!down || !st) return;
      if (!down.moved) {
        const g = geo(), [x, y] = at(e);
        let best = null, bd = 26;
        contacts.forEach(k => { const [kx, ky] = polar(g, k.angle, k.r), d = Math.hypot(kx - x, ky - y); if (d < bd) { bd = d; best = k; } });
        if (best) { st.lock = best; st.bearing = best.angle; st.range = Math.max(st.range, best.r + 0.02); S.click(); } else st.lock = null;
        readout();
      }
      down = null; st.user = false; st.idleAt = performance.now() + 6000; st.home = st.bearing; st.t = 0;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
  return { open };
})();
