/* The word: letters that regroup with depth, caliper jaws on the parts layer, a hold menu on the sense layer. */
window.Bench = (() => {
  const L = window.LEX, S = window.Sound, Y = window.Layers, $ = id => document.getElementById(id);
  const word = $('word'), band = $('band'), menu = $('menu');
  const partOf = i => L.morphemes.find(m => i >= m.a && i <= m.b);
  const B = { d: 0, tool: null, settled: () => (Math.abs(B.d - Math.round(B.d)) < 0.08 ? Math.round(B.d) : -1) };

  word.insertAdjacentHTML('beforeend', [...L.word].map((c, i) => `<span data-i="${i}" style="--c:${Y.colour[partOf(i).id]}">${c}` +
    Y.list.map((y, l) => y.sub[i] ? `<sub data-l="${l}">${y.sub[i]}</sub>` : '').join('') + '</span>').join(''));
  const letters = [...word.querySelectorAll('span')], subs = [...word.querySelectorAll('sub')];

  B.hint = t => { $('hint').textContent = t; };
  B.apply = () => {
    const lo = Math.floor(B.d), hi = Math.min(Y.list.length - 1, lo + 1), t = B.d - lo, A = Y.list[lo], Z = Y.list[hi];
    letters.forEach((el, i) => {
      el.style.marginRight = ((A.gaps[i] || 0) * (1 - t) + (Z.gaps[i] || 0) * t) + 'em';
      el.style.opacity = (A.alpha(i) * (1 - t) + Z.alpha(i) * t).toFixed(3);
      el.style.setProperty('--k', (A.k * (1 - t) + Z.k * t).toFixed(3));
    });
    subs.forEach(s => { s.style.opacity = (Math.max(0, 1 - Math.abs(B.d - s.dataset.l)) ** 2).toFixed(3); });
  };
  B.focusPart = m => { letters.forEach((el, i) => el.classList.toggle('back', !!m && (i < m.a || i > m.b))); };

  /* caliper */
  const nearest = x => {
    let best = 0, bd = 1e9;
    letters.forEach((el, i) => { const r = el.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  let jaw = null;
  function showBand(a, b) {
    const w = word.getBoundingClientRect(), ra = letters[a].getBoundingClientRect(), rb = letters[b].getBoundingClientRect();
    band.hidden = false;
    band.style.left = (ra.left - w.left - 2) + 'px';
    band.style.width = (rb.right - ra.left + 4) + 'px';
  }
  function settle(a, b) {
    let best = L.morphemes[0], score = -1;
    L.morphemes.forEach(m => { const s = Math.max(0, Math.min(b, m.b) - Math.max(a, m.a) + 1) / (Math.max(b, m.b) - Math.min(a, m.a) + 1); if (s > score) { score = s; best = m; } });
    showBand(best.a, best.b); S.click();
    setTimeout(() => window.Dial.open(best), 120);
  }

  /* hold menu */
  let hold = null;
  function openMenu(x, y) {
    menu.style.left = Math.max(110, Math.min(innerWidth - 110, x)) + 'px';
    menu.style.top = Math.max(60, y - 24) + 'px';
    menu.hidden = false; S.click();
  }
  function arm(x, y) {
    const b = document.elementFromPoint(x, y)?.closest('#menu button');
    menu.querySelectorAll('button').forEach(el => { if (el === b && !el.classList.contains('arm')) S.tick(0.8); el.classList.toggle('arm', el === b); });
    return b;
  }
  const choose = k => { menu.hidden = true; menu.querySelectorAll('button').forEach(b => b.classList.remove('arm')); S.lock(k === 'syn' ? 0.7 : 0.2); window.Sonar.open(k); };
  menu.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b.dataset.k); });
  addEventListener('pointerdown', e => { if (!menu.hidden && !e.target.closest('#menu, #word')) menu.hidden = true; }, true);

  word.addEventListener('pointerdown', e => {
    if (e.button === 2) return;
    const layer = B.settled();
    word.setPointerCapture(e.pointerId);
    if (layer === 2) { const i = nearest(e.clientX); jaw = { a: i, b: i, from: i }; showBand(i, i); S.tick(0.8); }
    if (layer === 3) hold = { x: e.clientX, y: e.clientY, open: false, t: setTimeout(() => { hold.open = true; openMenu(hold.x, hold.y); }, 480) };
  });
  word.addEventListener('pointermove', e => {
    if (jaw) {
      const i = nearest(e.clientX), a = Math.min(jaw.from, i), b = Math.max(jaw.from, i);
      if (a !== jaw.a || b !== jaw.b) { jaw.a = a; jaw.b = b; showBand(a, b); S.tick(1 - (a + b) / 26); }
    }
    if (hold && hold.open) arm(e.clientX, e.clientY);
    else if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 12) clearTimeout(hold.t);
  });
  word.addEventListener('pointerup', e => {
    if (jaw) { const j = jaw; jaw = null; settle(j.a, j.b); }
    if (hold) { clearTimeout(hold.t); if (hold.open) { const b = arm(e.clientX, e.clientY); if (b) choose(b.dataset.k); } hold = null; }
  });
  word.addEventListener('pointercancel', () => { jaw = null; if (hold) clearTimeout(hold.t); hold = null; });
  word.addEventListener('contextmenu', e => { e.preventDefault(); if (B.settled() === 3) openMenu(e.clientX, e.clientY); });
  word.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const r = word.getBoundingClientRect();
    if (B.settled() === 2) window.Dial.open(L.morphemes[1]);
    if (B.settled() === 3) openMenu(r.left + r.width / 2, r.top);
  });
  B.clearBand = () => { band.hidden = true; };
  return B;
})();
