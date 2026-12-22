/* Favourites: the words someone has chosen to keep, and the heart that marks them.
   The list lives in the browser's own storage, so it is still there on the next visit. Where the page may
   not use that storage, the list lasts as long as the page stays open. */
window.Fav = (() => {
  const KEY = 'word-instrument:favourites', subs = [];
  let set = new Set();
  try { set = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { /* no storage here */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...set])); } catch (e) { /* kept for this visit only */ } };

  /* The heart is drawn in squares, in three sizes that share one centre. Each square carries the smallest
     size it belongs to: 1 is in every heart, 2 in the middle and large ones, 3 in the large one only. A heart
     changes size by its outer squares coming and going, and appears or leaves the same way. */
  const SHAPE = ['.33...33.', '3322.2233', '322121223', '321111123', '.3211123.', '..32123..', '...323...', '....3....'];
  function heart() {
    const box = document.createElement('div'), h = document.createElement('span');
    box.className = 'hbox'; h.className = 'hrt'; box.setAttribute('aria-hidden', 'true');
    SHAPE.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '.') return;
      const i = document.createElement('i');
      i.className = 'l' + c;
      /* squares nearer the centre move first */
      i.style.cssText = `grid-area:${y + 1}/${x + 1};--d:${Math.round(Math.hypot(x - 4, y - 3.2) * 22)}ms`;
      h.append(i);
    }));
    box.append(h);
    return box;
  }
  /* size 0 is no heart; hot is the colour of the word being read */
  function size(box, n, hot) {
    const h = box.firstChild, name = 'hrt' + (n ? ' s' + n : '') + (hot ? ' hot' : '');
    if (h.className !== name) h.className = name;
  }

  return {
    heart, size,
    has: w => set.has(w),
    toggle(w) {
      const on = !set.has(w);
      if (on) set.add(w); else set.delete(w);
      save();
      subs.forEach(f => f(w, on));
      return on;
    },
    all: () => [...set],
    on(f) { subs.push(f); },
    /* The shortcuts, kept in one place. Shift and Enter keeps or lets go of a word: no browser uses that pair,
       and in a line of text it types nothing. The star opens the favourites: no word has one in it. */
    keeps: e => e.key === 'Enter' && e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey,
    lists: e => e.key === '*' && !e.metaKey && !e.ctrlKey && !e.altKey
  };
})();
