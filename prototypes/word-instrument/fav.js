/* Favourites: the words someone has chosen to keep, and the heart that marks them.
   The list lives in the browser's own storage, so it is still there on the next visit. Where the page may
   not use that storage, the list lasts as long as the page stays open. */
window.Fav = (() => {
  const KEY = 'word-instrument:favourites', subs = [], S = window.Sound;
  let set = new Set();
  try { set = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { /* no storage here */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...set])); } catch (e) { /* kept for this visit only */ } };

  /* The heart is drawn in squares, in three sizes that share one centre. Each square carries the smallest
     size it belongs to: 1 is in every heart, 2 in the middle and large ones, 3 in the large one only.
     Nothing about it fades or glides. Squares switch on and off, a row or a ring at a time, as on an old display. */
  const SHAPE = ['.33...33.', '3322.2233', '322121223', '321111123', '.3211123.', '..32123..', '...323...', '....3....'];
  function heart() {
    const box = document.createElement('div'), h = document.createElement('span');
    box.className = 'hbox'; h.className = 'hrt'; box.setAttribute('aria-hidden', 'true');
    SHAPE.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '.') return;
      const i = document.createElement('i');
      i.className = 'l' + c; i.dataset.y = y;
      i.style.cssText = `grid-area:${y + 1}/${x + 1};--l:${c};--y:${y}`;
      h.append(i);
    }));
    box.append(h);
    return box;
  }
  /* Show a heart. n is its size, 0 for none. hot is the colour of the word being read; faint is the heart
     on offer for a word that is not kept. how is the way it gets there:
     step  at once, as when a heart changes size while the index moves
     keep  row by row: filling from the bottom when a word is kept, draining from the top when it is let go
     grow  small, then middle, then large, as when the index and the favourites change places */
  function size(box, n, hot, how = 'step', faint = false) {
    const h = box.firstChild, name = 'hrt m-' + how + (n ? ' s' + n : '') + (n && !faint ? ' full' : '') + (hot && !faint ? ' hot' : '') + (faint ? ' faint' : '');
    if (h.className !== name) h.className = name;
  }
  /* rows lit from the bottom while the heart is held down: n of 8 */
  function charge(box, n) { box.querySelectorAll('i').forEach(i => i.classList.toggle('c', +i.dataset.y >= 8 - n)); }

  /* A press on a heart. Let go at once and it is a click. Keep it down and the heart fills, row by row, each
     row with a tick that climbs; when it is full, the press has become a hold. */
  const HOLD = 700, WAIT = 160;
  function press(box, e, click, hold) {
    if (e.button) return;
    e.preventDefault();
    try { box.setPointerCapture(e.pointerId); } catch (x) { /* no capture: the press still works over the heart */ }
    let n = 0, timer = 0, done = false;
    const stop = () => { clearTimeout(timer); charge(box, 0); box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', stop); };
    const up = () => { stop(); if (!done) click(); };
    const step = () => {
      n++; charge(box, n);
      if (n < 8) { S.tick(0.2 + n * 0.1); timer = setTimeout(step, (HOLD - WAIT) / 8); }
      else { done = true; stop(); hold(); }
    };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', stop);
    timer = setTimeout(step, WAIT);
  }

  return {
    heart, size, press,
    has: w => set.has(w),
    /* keeping a word sounds glad, letting it go sounds sorry */
    toggle(w) {
      const on = !set.has(w);
      if (on) set.add(w); else set.delete(w);
      save();
      if (on) S.keep(); else S.drop();
      subs.forEach(f => f(w, on));
      return on;
    },
    all: () => [...set],
    on(f) { subs.push(f); },
    /* a pointer that can rest over a word; a finger cannot, so the heart on offer is always there for it */
    hovers: matchMedia('(hover: hover)').matches,
    /* The shortcuts, kept in one place. Shift and Enter keeps or lets go of a word: no browser uses that pair,
       and in a line of text it types nothing. The star opens the favourites: no word has one in it. */
    keeps: e => e.key === 'Enter' && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey,
    lists: e => e.key === '*' && !e.metaKey && !e.ctrlKey && !e.altKey
  };
})();
