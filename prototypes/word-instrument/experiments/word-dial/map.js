/* Synonym or antonym map: three words per ring, further rings drift further in meaning. */
window.WordMap = (() => {
  const L = window.LEX, S = window.Sound, A = window.App, $ = id => document.getElementById(id);
  const stage = $('stage'), svg = $('lines'), nodes = $('nodes'), NS = 'http://www.w3.org/2000/svg';
  const st = { kind: null, level: 1, pick: null, drag: false, wheel: 0 };
  const names = ['closest', 'less close', 'furthest'];
  const tint = () => st.kind === 'synonyms' ? 'var(--syn)' : 'var(--ant)';
  const rows = () => (st.kind === 'synonyms' ? L.synonyms : L.antonyms).slice(0, 9);
  const geo = () => { const w = stage.clientWidth, h = stage.clientHeight; return { w, h, cx: w / 2, cy: h / 2 - 12, R: Math.min(w * 0.5, h * 0.44) }; };
  const ringR = (g, k) => g.R * (0.58 + 0.21 * (k - 1));

  function place(k, j, g) {
    const t = (-90 + (k - 1) * 38 + j * 120) * Math.PI / 180, r = ringR(g, k);
    const x = g.cx + Math.cos(t) * r, y = g.cy + Math.sin(t) * r;
    return [Math.max(70, Math.min(g.w - 70, x)), Math.max(26, Math.min(g.h - 64, y)), x, y];
  }

  function draw() {
    const g = geo(), c = tint();
    svg.innerHTML = '';
    for (let k = 1; k <= 3; k++) {
      const ring = document.createElementNS(NS, 'circle');
      Object.entries({ cx: g.cx, cy: g.cy, r: ringR(g, k), fill: 'none', stroke: k === st.level ? c : '#2a2a28', 'stroke-width': 1, 'stroke-dasharray': k === st.level ? '' : '2 5', opacity: k === st.level ? 0.45 : 1 }).forEach(([a, v]) => ring.setAttribute(a, v));
      svg.append(ring);
    }
    nodes.innerHTML = rows().map(([w, near], i) => {
      const k = Math.floor(i / 3) + 1, [x, y] = place(k, i % 3, g);
      if (k > st.level) return '';
      return `<button type="button" class="node ${k < st.level ? 'old' : ''} ${st.pick === w ? 'on' : ''}" data-i="${i}" style="left:${x}px;top:${y}px;--c:${c}">${w}<small>${Math.round(near * 100)}%</small></button>`;
    }).join('');
    rows().forEach((_, i) => {
      const k = Math.floor(i / 3) + 1; if (k > st.level) return;
      const [x, y] = place(k, i % 3, g), ln = document.createElementNS(NS, 'line');
      Object.entries({ x1: g.cx, y1: g.cy, x2: x, y2: y, stroke: c, 'stroke-width': 1, opacity: k === st.level ? 0.7 : 0.18 }).forEach(([a, v]) => ln.setAttribute(a, v));
      svg.append(ln);
    });
    $('lvl').textContent = `Ring ${st.level} of 3 · ${names[st.level - 1]}`;
  }

  function level(n) {
    n = Math.max(1, Math.min(3, n));
    if (n === st.level) return;
    st.level = n; S.step(1 - (n - 1) / 2); draw();
  }

  function open(kind) {
    Object.assign(st, { kind, level: 1, pick: null });
    A.set('map'); $('far').hidden = false;
    A.def(`<p class="k">${kind === 'synonyms' ? 'Synonyms' : 'Antonyms'} of ${L.word}, nearest first. Tap one to read it.</p>`);
    draw();
  }
  function close() { svg.innerHTML = ''; nodes.innerHTML = ''; $('far').hidden = true; }

  nodes.addEventListener('click', e => {
    const b = e.target.closest('.node'); if (!b) return;
    const [w, near, g] = rows()[+b.dataset.i];
    st.pick = w; S.click(); draw();
    A.def(`<h2 style="color:${tint()}">${w}</h2><p class="k">${st.kind === 'synonyms' ? 'Synonym' : 'Antonym'} · ${Math.round(near * 100)}% as ${st.kind === 'synonyms' ? 'close' : 'opposite'}</p><p>${g}</p>`);
  });
  const byDistance = e => {
    const g = geo(), r = stage.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - g.cx, e.clientY - r.top - g.cy) / g.R;
    level(d < 0.56 ? 1 : d < 0.85 ? 2 : 3);
  };
  stage.addEventListener('pointerdown', e => {
    if (A.mode !== 'map' || e.target.closest('.node, #far')) return;
    st.drag = true; stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => { if (st.drag) byDistance(e); });
  stage.addEventListener('pointerup', () => { st.drag = false; });
  stage.addEventListener('pointercancel', () => { st.drag = false; });
  stage.addEventListener('wheel', e => {
    if (A.mode !== 'map') return;
    e.preventDefault(); st.wheel += e.deltaY;
    if (Math.abs(st.wheel) > 90) { level(st.level + Math.sign(st.wheel)); st.wheel = 0; }
  }, { passive: false });
  $('further').addEventListener('click', () => level(st.level + 1));
  $('closer').addEventListener('click', () => level(st.level - 1));
  addEventListener('resize', () => { if (A.mode === 'map') draw(); });
  return { open, close };
})();
