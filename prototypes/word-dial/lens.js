/* The word itself: focus, part highlighting, and the hold menu. */
window.App = (() => {
  const L = window.LEX, S = window.Sound, $ = id => document.getElementById(id);
  const word = $('word'), menu = $('menu'), stage = $('stage');
  const colour = { intro: 'var(--pre)', spect: 'var(--root)', ion: 'var(--suf)' };
  const partAt = i => L.morphemes.find(m => i >= m.a && i <= m.b);
  const app = { mode: 'rest', hot: null, colour };
  const hints = {
    rest: 'Tap the word to focus it.',
    focus: 'Hold the word, or right-click it, for synonyms and antonyms. Tap a coloured part to open its dial.',
    menu: 'Slide to a choice and let go, or tap one.',
    map: 'Drag outward, or use + and −, to move further from the word. Tap a word to read it.',
    dial: 'Drag the dial up or down. Tap the middle word to read it.'
  };

  word.innerHTML = [...L.word].map((c, i) => { const p = partAt(i); return `<span data-p="${p.id}" style="--c:${colour[p.id]}">${c}</span>`; }).join('');
  const letters = [...word.children];

  app.entry = () => `<h2>${L.word}</h2><p class="k">${L.pos} · ${L.ipa}</p>` + L.senses.map((s, i) => `<p>${i + 1}. ${s}</p>`).join('');
  app.def = html => { $('def').innerHTML = html; };

  app.set = mode => {
    app.mode = mode;
    document.body.className = mode === 'menu' ? 'focus' : mode === 'rest' ? '' : mode === 'focus' ? 'focus' : 'focus ' + mode;
    $('hint').textContent = hints[mode];
    $('back').hidden = mode === 'rest';
    menu.hidden = mode !== 'menu';
    if (mode === 'rest' || mode === 'focus') { app.def(app.entry()); hot(null); }
    if (mode !== 'focus') hot(null);
    if (mode === 'focus') legend();
  };

  function legend() {
    const box = word.getBoundingClientRect();
    $('legend').innerHTML = L.morphemes.map(m => {
      const a = letters[m.a].getBoundingClientRect(), b = letters[m.b].getBoundingClientRect();
      return `<div style="--c:${colour[m.id]};width:${b.right - a.left}px"><i></i><b>${m.label}</b></div>`;
    }).join('');
    $('legend').style.width = box.width + 'px';
  }

  function hot(id) {
    if (id === app.hot) return;
    app.hot = id;
    letters.forEach(el => el.classList.toggle('hot', el.dataset.p === id));
    if (id) S.tick(0.6);
  }
  const partUnder = (x, y) => document.elementFromPoint(x, y)?.closest('#word span')?.dataset.p || null;

  let press = null;
  function openMenu(x, y) {
    const r = stage.getBoundingClientRect();
    menu.style.left = Math.max(110, Math.min(r.width - 110, x - r.left)) + 'px';
    menu.style.top = Math.max(40, y - r.top - 70) + 'px';
    app.set('menu'); S.click();
  }
  function arm(x, y) {
    const b = document.elementFromPoint(x, y)?.closest('#menu button');
    menu.querySelectorAll('button').forEach(el => {
      el.style.setProperty('--c', el.dataset.k === 'synonyms' ? 'var(--syn)' : 'var(--ant)');
      const on = el === b;
      if (on && !el.classList.contains('arm')) S.tick(0.8);
      el.classList.toggle('arm', on);
    });
    return b;
  }

  word.addEventListener('pointerdown', e => {
    if (app.mode !== 'rest' && app.mode !== 'focus') return;
    if (e.button === 2) return;
    word.setPointerCapture(e.pointerId);
    press = { x: e.clientX, y: e.clientY, menu: false, part: app.mode === 'focus' ? partUnder(e.clientX, e.clientY) : null };
    if (press.part) hot(press.part);
    press.timer = setTimeout(() => { press.menu = true; hot(null); openMenu(press.x, press.y); }, 480);
  });
  word.addEventListener('pointermove', e => {
    if (!press) { if (app.mode === 'focus' && e.pointerType === 'mouse') hot(partUnder(e.clientX, e.clientY)); return; }
    if (press.menu) { arm(e.clientX, e.clientY); return; }
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) clearTimeout(press.timer);
  });
  word.addEventListener('pointerup', e => {
    if (!press) return;
    clearTimeout(press.timer);
    const p = press; press = null;
    if (p.menu) { const b = arm(e.clientX, e.clientY); if (b) choose(b.dataset.k); return; }
    if (app.mode === 'rest') { app.set('focus'); S.lock(0.3); return; }
    const part = partUnder(e.clientX, e.clientY);
    if (part) window.Dial.open(part);
  });
  word.addEventListener('pointercancel', () => { if (press) clearTimeout(press.timer); press = null; });
  word.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !press && app.mode === 'focus') hot(null); });
  word.addEventListener('contextmenu', e => { e.preventDefault(); if (app.mode === 'rest' || app.mode === 'focus') openMenu(e.clientX, e.clientY); });
  word.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (app.mode === 'rest') app.set('focus'); else openMenu(...centre()); }
  });
  const centre = () => { const r = word.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  menu.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b.dataset.k); });
  function choose(k) { menu.querySelectorAll('button').forEach(b => b.classList.remove('arm')); S.lock(k === 'synonyms' ? 0.7 : 0.2); window.WordMap.open(k); }

  const back = () => {
    if (app.mode === 'map') window.WordMap.close();
    if (app.mode === 'dial') window.Dial.close();
    app.set(app.mode === 'focus' ? 'rest' : 'focus');
    S.click();
  };
  $('back').addEventListener('click', back);
  addEventListener('keydown', e => { if (e.key === 'Escape' && app.mode !== 'rest') back(); });
  stage.addEventListener('pointerdown', e => { if (app.mode === 'menu' && !e.target.closest('#menu')) app.set('focus'); });
  $('snd').addEventListener('click', e => {
    S.on = !S.on;
    e.currentTarget.textContent = S.on ? 'Sound on' : 'Sound off';
    e.currentTarget.setAttribute('aria-pressed', S.on);
  });
  addEventListener('resize', () => { if (app.mode === 'focus') legend(); });
  document.fonts?.ready.then(() => { if (app.mode === 'focus') legend(); });
  setTimeout(() => app.set('rest'));
  return app;
})();
