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
     Nothing about it fades or glides. Squares switch on and off one after another, as on an old display.
     Each square knows its turn in every size it belongs to (--n1, --n2, --n3): the turns run in a snake, from
     the tip at the bottom along each row and back along the one above, up to the two lobes. */
  const SHAPE = ['.33...33.', '3322.2233', '322121223', '321111123', '.3211123.', '..32123..', '...323...', '....3....'];
  const TURN = {};
  [1, 2, 3].forEach(n => {
    let t = 0, flip = false;
    for (let y = 7; y >= 0; y--) {
      const xs = [...SHAPE[y]].map((c, x) => c !== '.' && +c <= n ? x : -1).filter(x => x >= 0);
      if (!xs.length) continue;
      (flip ? xs.reverse() : xs).forEach(x => { (TURN[x + ',' + y] ||= {})[n] = t++; });
      flip = !flip;
    }
  });
  function heart() {
    const box = document.createElement('div'), h = document.createElement('span');
    box.className = 'hbox'; h.className = 'hrt'; box.setAttribute('aria-hidden', 'true');
    SHAPE.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '.') return;
      const i = document.createElement('i'), t = TURN[x + ',' + y];
      i.className = 'l' + c; i.dataset.x = x; i.dataset.y = y;
      i.style.cssText = `grid-area:${y + 1}/${x + 1};--l:${c};--n1:${t[1] ?? 0};--n2:${t[2] ?? 0};--n3:${t[3] ?? 0}`;
      h.append(i);
    }));
    box.append(h);
    return box;
  }
  /* Show a heart. n is its size, 0 for none. hot is the colour of the word being read; faint is the heart
     on offer for a word that is not kept. how is the way it gets there:
     step  at once
     size  a ring of squares at a time, quickly, as when a heart changes size or colour while the index moves
     keep  square by square along the snake: filling from the tip when a word is kept, emptying from the
           lobes when it is let go, each square losing its colour as it goes
     grow  small, then middle, then large, as when the index and the favourites change places */
  function size(box, n, hot, how = 'step', faint = false) {
    const h = box.firstChild;
    /* the size it last had says which snake to follow while it empties */
    if (n) box.dataset.z = n;
    const name = 'hrt m-' + how + ' z' + (box.dataset.z || 3) + (n ? ' s' + n : '') + (n && !faint ? ' full' : '') + (hot && !faint ? ' hot' : '') + (faint ? ' faint' : '');
    if (h.className !== name) h.className = name;
  }
  /* While the heart is held down it lights in a circle that widens from the square under the pointer:
     at is that square, r how far the circle has reached. With no square, every light goes out. */
  function charge(box, at, r) {
    box.querySelectorAll('i').forEach(i => i.classList.toggle('c', !!at && Math.hypot(i.dataset.x - at.x, i.dataset.y - at.y) <= r));
  }
  /* the square of the heart, as it is drawn now, nearest to a point of the page, and how far the furthest is from it */
  function nearest(box, px, py) {
    const lit = [...box.querySelectorAll('i')].filter(i => getComputedStyle(i).opacity !== '0');
    let best = null, d = Infinity;
    lit.forEach(i => { const b = i.getBoundingClientRect(), k = Math.hypot(b.left + b.width / 2 - px, b.top + b.height / 2 - py); if (k < d) { d = k; best = i; } });
    if (!best) return null;
    const at = { x: +best.dataset.x, y: +best.dataset.y };
    at.far = Math.max(...lit.map(i => Math.hypot(i.dataset.x - at.x, i.dataset.y - at.y)));
    return at;
  }

  /* A press on a heart. Let go at once and it is a click. Keep it down and the heart fills from under the
     pointer outwards, in eight steps that come faster and faster, each with a dot of sound that climbs; when it is full, the press has become a hold. */
  const HOLD = 700, WAIT = 160;
  function press(box, e, click, hold) {
    if (e.button) return;
    e.preventDefault();
    try { box.setPointerCapture(e.pointerId); } catch (x) { /* no capture: the press still works over the heart */ }
    let n = 0, timer = 0, done = false;
    const at = nearest(box, e.clientX, e.clientY);
    const stop = () => { clearTimeout(timer); charge(box); box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', stop); };
    const up = () => { stop(); if (!done) click(); };
    const step = () => {
      n++; charge(box, at, at ? at.far * n / 8 : 0);
      if (n < 8) { S.charge(n / 8); timer = setTimeout(step, (HOLD - WAIT) * (9 - n) / 35); }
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
      if (on) S.favourite(); else S.unfavourite();
      subs.forEach(f => f(w, on));
      return on;
    },
    all: () => [...set],
    on(f) { subs.push(f); },
    /* a pointer that can rest over a word; a finger cannot, so the heart on offer is always there for it */
    hovers: matchMedia('(hover: hover)').matches,
    /* The shortcuts, kept in one place. Shift and Enter keeps or lets go of a word: no browser uses that pair,
       and in a line of text it types nothing. Shift and Space swaps the whole index and the favourites: the
       line takes no space from it, since no entry is typed with one that way. */
    keeps: e => e.key === 'Enter' && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey,
    lists: e => (e.key === ' ' || e.code === 'Space') && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey
  };
})();
