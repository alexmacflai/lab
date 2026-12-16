/* Part dial: words that share the measured part, aligned on it, sorted alphabetically. */
window.Dial = (() => {
  const L = window.LEX, S = window.Sound, B = window.Bench, Y = window.Layers;
  const res = { intro: /^intro/, spect: /s?p(?:ect|ec|ic|is)/, ion: /ion$/ };
  const kinds = { intro: 'Same prefix', spect: 'Same root', ion: 'Same suffix' };
  let st = null;

  function open(m) {
    const list = [...L.families[m.id], [L.word, L.senses[0]]].sort((a, b) => a[0].localeCompare(b[0]));
    const rows = list.map(([w, g]) => { const x = w.match(res[m.id]); return { w, g, a: w.slice(0, x.index), p: x[0], z: w.slice(x.index + x[0].length) }; });
    const el = document.createElement('div');
    el.className = 'tool';
    el.innerHTML = `<div class="reelbox"><div class="hair"></div><div class="reel" style="--c:${Y.colour[m.id]}">` +
      rows.map((r, i) => `<span data-i="${i}">${r.a}</span><span data-i="${i}"><em>${r.p}</em>${r.z}</span>`).join('') + '</div></div><div class="read" aria-live="polite"></div>';
    const start = rows.findIndex(r => r.w === L.word);
    st = { m, rows, el, reel: el.querySelector('.reel'), box: el.querySelector('.reelbox'), read: el.querySelector('.read'), pos: start, v: 0, target: start, tick: start, drag: null, raf: 0 };
    B.mount(el, close);
    B.focusPart(m);
    B.hint('Drag the dial. Tap the middle word to read it.');
    prompt(); bind(); S.lock(0.5);
    st.raf = requestAnimationFrame(loop);
  }
  function close() { if (st) cancelAnimationFrame(st.raf); st = null; }

  const rowH = () => st.reel.firstElementChild.offsetHeight || 50;
  const clamp = v => Math.max(0, Math.min(st.rows.length - 1, v));
  function prompt() {
    st.read.innerHTML = `<p class="k">${kinds[st.m.id]} · ${st.m.label}, ${st.m.gloss} · ${st.rows.length} words</p><p style="color:var(--mid)">Tap the middle word to read it.</p>`;
  }
  function read(i) {
    const r = st.rows[i];
    st.read.innerHTML = `<h3>${r.a}<span style="color:${Y.colour[st.m.id]}">${r.p}</span>${r.z}</h3><p>${r.g}</p>`;
    S.lock(0.6);
  }
  function loop() {
    if (!st) return;
    if (!st.drag) {
      if (Math.abs(st.v) > 0.003) { st.pos = clamp(st.pos + st.v); st.v *= 0.92; st.target = Math.round(st.pos); }
      else { st.v = 0; st.pos += (st.target - st.pos) * 0.25; if (Math.abs(st.target - st.pos) < 0.002) st.pos = st.target; }
    }
    st.reel.style.transform = `translateY(${(-(st.pos + 0.5) * rowH()).toFixed(1)}px)`;
    const n = Math.round(st.pos);
    if (n !== st.tick) { st.tick = n; S.detent(1 - n / st.rows.length); prompt(); st.reel.querySelectorAll('span').forEach(s => s.classList.toggle('cur', +s.dataset.i === n)); }
    st.raf = requestAnimationFrame(loop);
  }
  function bind() {
    const box = st.box;
    st.reel.querySelectorAll(`[data-i="${st.tick}"]`).forEach(s => s.classList.add('cur'));
    box.addEventListener('pointerdown', e => { box.setPointerCapture(e.pointerId); st.drag = { y: e.clientY, y0: e.clientY, t: performance.now(), el: e.target }; st.v = 0; });
    box.addEventListener('pointermove', e => {
      if (!st?.drag) return;
      const dy = e.clientY - st.drag.y, now = performance.now();
      st.pos = clamp(st.pos - dy / rowH());
      st.v = (-dy / rowH()) * 16 / Math.max(8, now - st.drag.t);
      st.drag.y = e.clientY; st.drag.t = now;
    });
    box.addEventListener('pointerup', e => {
      const d = st?.drag; if (!d) return; st.drag = null;
      if (Math.abs(e.clientY - d.y0) > 8) { st.target = Math.round(clamp(st.pos + st.v * 10)); return; }
      st.v = 0;
      const i = +(d.el.closest?.('[data-i]')?.dataset.i ?? NaN), n = Math.round(st.pos);
      if (Number.isNaN(i) || i === n) read(n); else st.target = i;
    });
    box.addEventListener('pointercancel', () => { if (st) { st.drag = null; st.target = Math.round(st.pos); } });
    box.addEventListener('wheel', e => { e.preventDefault(); st.v = 0; st.pos = clamp(st.pos + e.deltaY / 120); st.target = Math.round(st.pos); }, { passive: false });
  }
  addEventListener('keydown', e => {
    if (!st) return;
    const k = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (k && !e.target.closest('#gauge')) { e.preventDefault(); st.target = clamp(st.target + k); }
    if (e.key === 'Enter' && e.target !== document.getElementById('word')) read(st.target);
  });
  return { open };
})();
