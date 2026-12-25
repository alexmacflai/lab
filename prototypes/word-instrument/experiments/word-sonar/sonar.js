{
  const L = window.LEX, S = window.Sound, C = window.Contacts, $ = id => document.getElementById(id);
  const cv = $('scope'), cx = cv.getContext('2d'), HALF = 9;
  const st = { bearing: 120, range: 0.9, user: false, idleAt: 0, lock: null, beam: new Set(), key: '' };
  let size = 0, dpr = 1, fg = '#ecebe6', last = performance.now();

  $('entry').innerHTML = `<h2>${L.word}</h2><div class="pos">${L.pos} · ${L.ipa}</div>` +
    L.senses.map(s => `<p class="d">${s}</p>`).join('');

  const fit = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    size = cv.clientWidth;
    cv.width = cv.height = size * dpr;
  };
  const ro = new ResizeObserver(fit); ro.observe(cv);

  const diff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  const polar = (deg, r) => { const t = (deg - 90) * Math.PI / 180, R = size / 2 - 40; return [size / 2 + Math.cos(t) * r * R, size / 2 + Math.sin(t) * r * R]; };
  const inBeam = k => diff(k.angle, st.bearing) <= HALF && k.r <= st.range;
  const alpha = a => `rgba(236,235,230,${a.toFixed(3)})`;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!st.user && now > st.idleAt) st.bearing = (st.bearing + dt * 22) % 360;
    scan();
    C.list.forEach(k => { k.lit = inBeam(k) ? 1 : Math.max(0, k.lit - dt / 2.6); });
    draw();
    debug(dt);
    requestAnimationFrame(frame);
  }

  function scan() {
    const now = new Set(C.list.filter(inBeam));
    now.forEach(k => { if (!st.beam.has(k)) S.ping(1 - k.r); });
    st.beam = now;
    const key = [...now].map(k => k.w).join() + '|' + Math.floor(((st.bearing + 30) % 360) / 60) + '|' + (st.lock?.w || '');
    if (key !== st.key) { st.key = key; readout(); }
  }

  function draw() {
    if (size < 120) return;
    const c = cx, m = size / 2, R = m - 40;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, size, size);
    c.lineWidth = 1;
    [0.25, 0.5, 0.75, 1].forEach(r => { c.strokeStyle = alpha(r === 1 ? .35 : .12); c.beginPath(); c.arc(m, m, R * r, 0, 7); c.stroke(); });
    for (let d = 0; d < 360; d += 6) {
      const [x1, y1] = polar(d, 1), [x2, y2] = polar(d, d % 30 ? 1.025 : 1.05);
      c.strokeStyle = alpha(d % 60 === 30 ? .6 : .25); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    }
    c.font = `13px "Inter Tight", system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    C.sectors.forEach((s, i) => { const [x, y] = polar(i * 60, 1 + 22 / R); c.fillStyle = alpha(.55); c.fillText(s.short, x, y); });
    beam(c, m, R);
    contacts(c);
  }

  function beam(c, m, R) {
    const t = (st.bearing - 90) * Math.PI / 180, h = HALF * Math.PI / 180;
    c.fillStyle = alpha(.07); c.beginPath(); c.moveTo(m, m); c.arc(m, m, R * st.range, t - h, t + h); c.closePath(); c.fill();
    c.strokeStyle = alpha(.9); c.beginPath(); c.moveTo(m, m); c.lineTo(...polar(st.bearing, st.range)); c.stroke();
    const [ex, ey] = polar(st.bearing, st.range);
    c.beginPath(); c.arc(ex, ey, 4, 0, 7); c.stroke();
    c.fillStyle = fg; c.beginPath(); c.arc(m, m, 2.5, 0, 7); c.fill();
  }

  function contacts(c) {
    c.textAlign = 'left';
    const boxes = [];
    const order = [...C.list].sort((a, b) => (b === st.lock) - (a === st.lock) || b.lit - a.lit);
    order.forEach(k => {
      const [x, y] = polar(k.angle, k.r), locked = st.lock === k;
      c.fillStyle = alpha(0.22 + k.lit * 0.78);
      c.fillRect(x - 1.5, y - 1.5, 3, 3);
      if (locked) { c.strokeStyle = fg; c.strokeRect(x - 6, y - 6, 12, 12); }
      if (k.lit < 0.03 && !locked) return;
      c.font = `${locked ? 20 : 17}px "Instrument Serif", Georgia, serif`;
      const w = c.measureText(k.w).width, left = x + w + 10 > size ? x - w - 8 : x + 8;
      const box = [left - 2, y - 10, left + w + 2, y + 10];
      if (boxes.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) return;
      boxes.push(box);
      c.fillStyle = alpha(locked ? 1 : k.lit);
      c.fillText(k.w, left, y);
    });
  }

  function readout() {
    const sec = C.sectors[Math.floor(((st.bearing + 30) % 360) / 60)];
    const rows = [...st.beam].sort((a, b) => a.r - b.r);
    if (st.lock && !rows.includes(st.lock)) rows.unshift(st.lock);
    $('brg').textContent = `Bearing ${String(Math.round(st.bearing) % 360).padStart(3, '0')}°`;
    $('rng').textContent = `Range ${st.range.toFixed(2)}`;
    $('cnt').textContent = `${st.beam.size} in beam`;
    $('sector').textContent = `${sec.name} · ${sec.note}`;
    $('list').innerHTML = rows.length ? '<ul>' + rows.map(k =>
      `<li data-w="${k.w}" class="${k === st.lock ? 'lock' : ''}"><span class="w">${k.w}</span><span class="g">${k.g}</span><span class="n">${Math.round(k.c * 100)}%</span></li>`).join('') + '</ul>'
      : '<p class="empty">Nothing on this bearing. Turn, or reach further out.</p>';
  }

  window.SonarState = { st, inBeam, polar, readout, size: () => size };
  requestAnimationFrame(frame);
  function debug(dt) { const d = $('dbg'); if (d.style.display === 'block') d.textContent = `bearing ${st.bearing.toFixed(1)}\nrange ${st.range.toFixed(2)}\nfps ${(1 / dt).toFixed(0)}`; }
}
