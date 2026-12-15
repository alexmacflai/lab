{
  const S = window.Sound, C = window.Contacts, $ = id => document.getElementById(id);
  const { st, polar, readout, size } = window.SonarState;
  const cv = $('scope');
  let down = null, detent = 0;

  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function aim(x, y) {
    const m = size() / 2, dx = x - m, dy = y - m;
    st.bearing = (Math.atan2(dy, dx) * 180 / Math.PI + 90 + 360) % 360;
    st.range = Math.max(0.2, Math.min(1, Math.hypot(dx, dy) / (m - 40)));
    const d = Math.floor(st.bearing / 6) + Math.round(st.range * 10) * 100;
    if (d !== detent) { detent = d; S.tick(st.range); }
  }
  function nearest(x, y) {
    let best = null, bd = 24;
    C.list.forEach(k => { const [kx, ky] = polar(k.angle, k.r), d = Math.hypot(kx - x, ky - y); if (d < bd) { bd = d; best = k; } });
    return best;
  }
  const hold = () => { st.user = false; st.idleAt = performance.now() + 5000; };

  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    down = { p: at(e), moved: false };
    st.user = true;
  });
  cv.addEventListener('pointermove', e => {
    if (!down) return;
    const p = at(e);
    if (!down.moved && Math.hypot(p[0] - down.p[0], p[1] - down.p[1]) < 6) return;
    down.moved = true;
    aim(...p);
  });
  const up = e => {
    if (!down) return;
    if (!down.moved) {
      const k = nearest(...at(e));
      if (k) { st.lock = k; st.bearing = k.angle; st.range = Math.max(st.range, k.r + 0.02); S.click(); }
      else { st.lock = null; aim(...at(e)); }
    }
    down = null; hold(); st.key = ''; 
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);

  cv.addEventListener('keydown', e => {
    const turn = { ArrowLeft: -6, ArrowRight: 6 }[e.key], reach = { ArrowUp: 0.1, ArrowDown: -0.1 }[e.key];
    if (!turn && !reach) return;
    e.preventDefault();
    if (turn) st.bearing = (st.bearing + turn + 360) % 360;
    if (reach) st.range = Math.max(0.2, Math.min(1, st.range + reach));
    S.tick(st.range); st.user = true; hold();
  });

  $('list').addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    const k = C.list.find(k => k.w === li.dataset.w && Math.abs(k.angle - st.bearing) < 40) || C.list.find(k => k.w === li.dataset.w);
    st.lock = k; st.bearing = k.angle; S.click(); hold(); st.key = '';
  });
  addEventListener('keydown', e => { if (e.key === 'd' || e.key === 'D') { const d = $('dbg'); d.style.display = d.style.display === 'block' ? 'none' : 'block'; } });
  $('snd').addEventListener('click', e => {
    S.on = !S.on;
    e.currentTarget.textContent = S.on ? 'Sound on' : 'Sound off';
    e.currentTarget.setAttribute('aria-pressed', S.on);
  });
  readout();
}
