/* The depth tape: the global axis through the layers, with momentum and detents. */
{
  const S = window.Sound, Y = window.Layers.list, B = window.Bench, $ = id => document.getElementById(id);
  const MAX = Y.length - 1, UNIT = 72, panesEl = $('panes'), gauge = $('gauge');
  const st = { v: 0, target: 0, drag: null, tick: 0, hint: -1 };

  panesEl.innerHTML = Y.map(y => `<section class="pane">${y.html}</section>`).join('');
  const panes = [...panesEl.children];
  $('tape').innerHTML = [...Array(MAX * 10 + 1)].map((_, i) => {
    const y = i * UNIT / 10, major = i % 10 === 0;
    return `<i class="${major ? 'major' : ''}" style="top:${y}px;width:${major ? 20 : i % 5 ? 7 : 13}px"></i>` + (major ? `<em style="top:${y}px">${Y[i / 10].name}</em>` : '');
  }).join('');

  B.mount = (el, close) => {
    B.unmount();
    const layer = Math.round(B.d);
    panes[layer].append(el);
    B.tool = { el, close, layer };
    $('back').hidden = false;
  };
  B.unmount = () => {
    if (!B.tool) return;
    B.tool.close?.(); B.tool.el.remove(); B.tool = null;
    $('back').hidden = true; B.focusPart(null); B.clearBand(); st.hint = -1;
  };
  $('back').addEventListener('click', () => { B.unmount(); S.click(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && B.tool) { B.unmount(); S.click(); } });

  function render() {
    panes.forEach((p, l) => {
      const w = Math.max(0, 1 - Math.abs(B.d - l) * 1.7);
      p.style.opacity = w.toFixed(3);
      p.style.transform = `translateY(${((l - B.d) * 30).toFixed(1)}px)`;
      p.style.visibility = w > 0 ? 'visible' : 'hidden';
      p.style.pointerEvents = w > 0.9 ? 'auto' : 'none';
    });
    $('tape').style.transform = `translateY(${(-B.d * UNIT).toFixed(1)}px)`;
    B.apply();
    const n = Math.round(B.d);
    gauge.setAttribute('aria-valuenow', n); gauge.setAttribute('aria-valuetext', Y[n].name);
    if (B.tool && Math.abs(B.d - B.tool.layer) > 0.4) B.unmount();
    if (n !== st.hint && !B.tool) { st.hint = n; B.hint(Y[n].hint); }
  }
  function sounds() {
    const t = Math.round(B.d * 10);
    if (t === st.tick) return;
    st.tick = t;
    if (t % 10 === 0) S.lock(1 - t / 10 / MAX); else S.tick(1 - B.d / MAX);
  }
  function loop() {
    if (!st.drag) {
      if (Math.abs(st.v) > 0.004) { B.d += st.v; st.v *= 0.9; st.target = Math.round(Math.max(0, Math.min(MAX, B.d + st.v * 5))); }
      else { st.v = 0; B.d += (st.target - B.d) * 0.22; if (Math.abs(st.target - B.d) < 0.001) B.d = st.target; }
    }
    if (B.d < 0) { B.d = 0; st.v = 0; } if (B.d > MAX) { B.d = MAX; st.v = 0; }
    sounds(); render(); debug();
    requestAnimationFrame(loop);
  }

  const start = (e, el, scale) => { el.setPointerCapture(e.pointerId); st.drag = { y: e.clientY, t: performance.now(), scale }; st.v = 0; };
  function move(e) {
    if (!st.drag) return;
    const dy = e.clientY - st.drag.y, now = performance.now(), dd = -dy / st.drag.scale;
    B.d = Math.max(0, Math.min(MAX, B.d + dd));
    st.v = dd * 16 / Math.max(8, now - st.drag.t);
    st.drag.y = e.clientY; st.drag.t = now;
  }
  const end = () => { if (!st.drag) return; st.drag = null; st.target = Math.round(Math.max(0, Math.min(MAX, B.d + st.v * 5))); };
  gauge.addEventListener('pointerdown', e => start(e, gauge, UNIT));
  panesEl.addEventListener('pointerdown', e => { if (!e.target.closest('.tool')) start(e, panesEl, UNIT * 1.8); });
  [gauge, panesEl].forEach(el => { el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); });
  let wheelT = 0;
  addEventListener('wheel', e => {
    if (e.target.closest('.tool')) return;
    e.preventDefault();
    B.d = Math.max(0, Math.min(MAX, B.d + e.deltaY / 260)); st.v = 0; st.target = B.d;
    clearTimeout(wheelT); wheelT = setTimeout(() => { st.target = Math.round(B.d); }, 140);
  }, { passive: false });
  gauge.addEventListener('keydown', e => {
    const k = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (k) { e.preventDefault(); st.target = Math.max(0, Math.min(MAX, Math.round(st.target) + k)); }
  });
  addEventListener('keydown', e => { if (e.key === 'd' || e.key === 'D') { const d = $('dbg'); d.style.display = d.style.display === 'block' ? 'none' : 'block'; } });
  function debug() { const d = $('dbg'); if (d.style.display === 'block') d.textContent = `depth ${B.d.toFixed(3)}\nvelocity ${st.v.toFixed(4)}\ntool ${B.tool ? 'open' : 'none'}`; }
  B.goto = n => { st.target = n; };
  $('snd').addEventListener('click', e => {
    S.on = !S.on;
    e.currentTarget.textContent = S.on ? 'Mute' : 'Unmute';
    e.currentTarget.setAttribute('aria-pressed', !S.on);
  });
  render(); requestAnimationFrame(loop);
}
