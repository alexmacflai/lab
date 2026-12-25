/* About: why this was made, who by, how to use it and what it is built from, one part at a time. It opens from a quiet word in the corner of the index and covers the index whole;
   the same word, now Close, or Escape, goes back to it. While it is open nothing under it can be reached. */
window.About = (() => {
  const A = window.App, S = window.Sound, $ = id => document.getElementById(id);
  const page = $('about'), button = $('abouts'), under = [$('main'), $('dict')], touch = !window.Fav.hovers;
  const scroller = page.firstElementChild, segs = [...page.querySelectorAll('.segs button')], pans = [...page.querySelectorAll('.pan')];
  let on = false, at = 0;
  /* one part at a time; the arrows stop at the first and the last */
  function part(i) {
    if (i < 0 || i >= segs.length) { S.dull(); return; }
    if (i === at) return;
    at = i; S.detent(1 - i / segs.length);
    segs.forEach((b, k) => b.setAttribute('aria-selected', k === i));
    pans.forEach((p, k) => { p.hidden = k !== i; });
    scroller.scrollTop = 0;
  }
  segs.forEach((b, i) => b.addEventListener('click', () => part(i)));
  function set(v) {
    if (v === on) return;
    on = v;
    page.hidden = !v; button.textContent = v ? 'Close' : 'About'; button.classList.toggle('on', v);
    under.forEach(el => { el.inert = v; });
    if (v) { scroller.scrollTop = 0; scroller.focus({ preventScroll: true }); }
    window.Keys.render();
  }
  function close() {
    set(false); S.tick(0.35);
    /* back to the line, ready to type; under a finger that would bring up its keyboard */
    if (!touch) $('dq').focus({ preventScroll: true });
  }
  button.addEventListener('click', () => { if (on) close(); else { set(true); S.tick(0.5); } });
  /* the keys belong to the page's links while it is open, and to nothing under it */
  addEventListener('keydown', e => {
    if (!on) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); part(at + (e.key === 'ArrowRight' ? 1 : -1)); }
  }, { capture: true });
  /* the browser's Back or Forward goes to a word: About gives way to it */
  const prev = A.onLens;
  A.onLens = l => { set(false); prev?.(l); };
  return { get on() { return on; } };
})();
