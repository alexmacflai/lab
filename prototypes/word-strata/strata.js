{
  const L = window.LEX, S = window.Sound, Y = window.Layers, $ = id => document.getElementById(id);
  const N = L.word.length, MAX = Y.length - 1, UNIT = 64, stage = $('stage');
  const st = { d: 0, v: 0, target: 0, drag: null, lastTick: 0, lastLayer: 0 };

  $('word').innerHTML = [...L.word].map((c, i) => `<span>${c}${Y.map((y, l) => y.sub[i] ? `<sub data-l="${l}">${y.sub[i]}</sub>` : '').join('')}</span>`).join('');
  $('panes').innerHTML = Y.map(y => `<section class="pane">${y.html}</section>`).join('');
  $('tape').innerHTML = [...Array(MAX * 10 + 1)].map((_, i) => {
    const y = i * UNIT / 10, major = i % 10 === 0;
    return `<i class="${major ? 'major' : ''}" style="top:${y}px;width:${major ? 22 : i % 5 ? 8 : 14}px"></i>` + (major ? `<em style="top:${y}px">${Y[i / 10].name}</em>` : '');
  }).join('');
  const letters = [...$('word').children], panes = [...$('panes').children], subs = [...document.querySelectorAll('#word sub')];

  const weight = l => Math.max(0, 1 - Math.abs(st.d - l));
  function render() {
    const lo = Math.floor(st.d), hi = Math.min(MAX, lo + 1), t = st.d - lo;
    letters.forEach((el, i) => {
      const g = (Y[lo].gaps[i] || 0) * (1 - t) + (Y[hi].gaps[i] || 0) * t;
      const a = Y[lo].alpha(i) * (1 - t) + Y[hi].alpha(i) * t;
      el.style.marginRight = g + 'em';
      el.style.opacity = a.toFixed(3);
    });
    subs.forEach(s => { s.style.opacity = (weight(+s.dataset.l) ** 2).toFixed(3); });
    panes.forEach((p, l) => {
      const w = Math.max(0, 1 - Math.abs(st.d - l) * 1.7);
      p.style.opacity = w.toFixed(3);
      p.style.transform = `translateY(${((l - st.d) * 36).toFixed(1)}px)`;
      p.style.visibility = w > 0 ? 'visible' : 'hidden';
    });
    $('tape').style.transform = `translateY(${(-st.d * UNIT).toFixed(1)}px)`;
    $('depth').textContent = st.d.toFixed(2);
    const near = Math.round(st.d);
    stage.setAttribute('aria-valuenow', near);
    stage.setAttribute('aria-valuetext', Y[near].name);
  }

  function sounds() {
    const tick = Math.round(st.d * 10);
    if (tick !== st.lastTick) {
      st.lastTick = tick;
      if (tick % 10 === 0) S.lock(1 - tick / 10 / MAX); else S.tick(1 - st.d / MAX);
    }
  }

  function loop() {
    if (!st.drag) {
      st.d += st.v; st.v *= 0.9;
      if (Math.abs(st.v) < 0.004) { st.v = 0; st.d += (st.target - st.d) * 0.22; if (Math.abs(st.target - st.d) < 0.001) st.d = st.target; }
      else st.target = Math.round(Math.max(0, Math.min(MAX, st.d + st.v * 8)));
    }
    if (st.d < 0) { st.d = 0; st.v = 0; } if (st.d > MAX) { st.d = MAX; st.v = 0; }
    sounds(); render(); debug();
    requestAnimationFrame(loop);
  }

  stage.addEventListener('pointerdown', e => {
    stage.setPointerCapture(e.pointerId);
    st.drag = { y: e.clientY, t: performance.now() }; st.v = 0;
  });
  stage.addEventListener('pointermove', e => {
    if (!st.drag) return;
    const dy = e.clientY - st.drag.y, now = performance.now();
    const dd = -dy / (e.target.closest('#gauge') ? UNIT : UNIT * 1.6);
    st.d = Math.max(0, Math.min(MAX, st.d + dd));
    st.v = dd * 16 / Math.max(8, now - st.drag.t);
    st.drag = { y: e.clientY, t: now };
  });
  const end = () => { if (!st.drag) return; st.drag = null; st.target = Math.round(Math.max(0, Math.min(MAX, st.d + st.v * 8))); };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  let wheelT = 0;
  stage.addEventListener('wheel', e => {
    e.preventDefault();
    st.d = Math.max(0, Math.min(MAX, st.d + e.deltaY / 260)); st.v = 0;
    clearTimeout(wheelT); wheelT = setTimeout(() => { st.target = Math.round(st.d); }, 140);
    st.target = st.d;
  }, { passive: false });
  stage.addEventListener('keydown', e => {
    const k = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (k) { e.preventDefault(); st.target = Math.max(0, Math.min(MAX, Math.round(st.target) + k)); }
    if (e.key === 'Home') st.target = 0; if (e.key === 'End') st.target = MAX;
  });
  addEventListener('keydown', e => { if (e.key === 'd' || e.key === 'D') { const d = $('dbg'); d.style.display = d.style.display === 'block' ? 'none' : 'block'; } });
  function debug() { const d = $('dbg'); if (d.style.display === 'block') d.textContent = `depth ${st.d.toFixed(3)}\nvelocity ${st.v.toFixed(4)}\ntarget ${st.target}`; }
  $('snd').addEventListener('click', e => {
    S.on = !S.on;
    e.currentTarget.textContent = S.on ? 'Sound on' : 'Sound off';
    e.currentTarget.setAttribute('aria-pressed', S.on);
  });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) panes.forEach(p => { p.style.transition = 'none'; });
  render(); requestAnimationFrame(loop);
}
