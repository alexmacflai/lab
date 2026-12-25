/* Part dial: words that share the chosen part, aligned on it and sorted alphabetically. */
window.Dial = (() => {
  const L = window.LEX, S = window.Sound, A = window.App, $ = id => document.getElementById(id);
  const dial = $('dial');
  const res = { intro: /^intro/, spect: /s?p(?:ect|ec|ic|is)/, ion: /ion$/ };
  const kinds = { intro: 'Same prefix', spect: 'Same root', ion: 'Same suffix' };
  const st = { part: null, rows: [], pos: 0, v: 0, target: 0, drag: null, tick: 0, raf: 0 };

  function open(part) {
    const m = L.morphemes.find(x => x.id === part), re = res[part];
    const list = [...L.families[part], [L.word, L.senses[0]]].sort((a, b) => a[0].localeCompare(b[0]));
    st.part = m;
    st.rows = list.map(([w, g]) => { const x = w.match(re); return { w, g, a: w.slice(0, x.index), p: x[0], z: w.slice(x.index + x[0].length) }; });
    st.pos = st.target = st.tick = st.rows.findIndex(r => r.w === L.word);
    dial.innerHTML = `<div id="hair"></div><div id="reel" style="--c:${A.colour[part]}">` +
      st.rows.map((r, i) => `<span class="a" data-i="${i}">${r.a}</span><span data-i="${i}"><em>${r.p}</em>${r.z}</span>`).join('') + '</div>';
    A.set('dial'); S.lock(0.5);
    prompt();
    cancelAnimationFrame(st.raf); st.raf = requestAnimationFrame(loop);
  }
  function close() { cancelAnimationFrame(st.raf); dial.innerHTML = ''; }

  const rowH = () => $('reel')?.firstElementChild.offsetHeight || 60;
  const clamp = v => Math.max(0, Math.min(st.rows.length - 1, v));
  function prompt() {
    const m = st.part;
    A.def(`<p class="k">${kinds[m.id]} · ${m.label}, ${m.gloss} · ${st.rows.length} words</p><p>Stop on a word and tap it to read its meaning.</p>`);
  }
  function read(i) {
    const r = st.rows[i], c = A.colour[st.part.id];
    A.def(`<h2>${r.a}<span style="color:${c}">${r.p}</span>${r.z}</h2><p class="k">${kinds[st.part.id]} · ${st.part.label}, ${st.part.gloss}</p><p>${r.g}</p>`);
    S.lock(0.6);
  }

  function loop() {
    if (!st.drag) {
      if (Math.abs(st.v) > 0.003) { st.pos = clamp(st.pos + st.v); st.v *= 0.92; st.target = Math.round(st.pos); }
      else { st.v = 0; st.pos += (st.target - st.pos) * 0.25; if (Math.abs(st.target - st.pos) < 0.002) st.pos = st.target; }
    }
    const reel = $('reel');
    if (reel) {
      reel.style.transform = `translateY(${(-(st.pos + 0.5) * rowH()).toFixed(1)}px)`;
      const n = Math.round(st.pos);
      if (n !== st.tick) { st.tick = n; S.tick(1 - n / st.rows.length); prompt(); }
      reel.querySelectorAll('span').forEach(s => s.classList.toggle('cur', +s.dataset.i === n));
    }
    st.raf = requestAnimationFrame(loop);
  }

  dial.addEventListener('pointerdown', e => {
    dial.setPointerCapture(e.pointerId);
    st.drag = { y: e.clientY, y0: e.clientY, t: performance.now(), target: e.target }; st.v = 0;
  });
  dial.addEventListener('pointermove', e => {
    if (!st.drag) return;
    const dy = e.clientY - st.drag.y, now = performance.now();
    st.pos = clamp(st.pos - dy / rowH());
    st.v = (-dy / rowH()) * 16 / Math.max(8, now - st.drag.t);
    st.drag.y = e.clientY; st.drag.t = now;
  });
  dial.addEventListener('pointerup', e => {
    const d = st.drag; st.drag = null; if (!d) return;
    if (Math.abs(e.clientY - d.y0) > 8) { st.target = Math.round(clamp(st.pos + st.v * 10)); return; }
    st.v = 0;
    const i = +(d.target.closest?.('[data-i]')?.dataset.i ?? NaN);
    if (Number.isNaN(i) || i === Math.round(st.pos)) read(Math.round(st.pos));
    else st.target = i;
  });
  dial.addEventListener('pointercancel', () => { st.drag = null; st.target = Math.round(st.pos); });
  dial.addEventListener('wheel', e => { e.preventDefault(); st.v = 0; st.pos = clamp(st.pos + e.deltaY / 120); st.target = Math.round(st.pos); }, { passive: false });
  addEventListener('keydown', e => {
    if (A.mode !== 'dial') return;
    const k = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (k) { e.preventDefault(); st.target = clamp(st.target + k); }
    if (e.key === 'Enter') read(st.target);
  });
  return { open, close };
})();
