/* About: who made this, and why. It opens from a quiet word in the corner of the index and covers the index whole;
   the same word, now Close, or Escape, goes back to it. While it is open nothing under it can be reached. */
window.About = (() => {
  const A = window.App, S = window.Sound, $ = id => document.getElementById(id);
  const page = $('about'), button = $('abouts'), under = [$('main'), $('dict')], touch = !window.Fav.hovers;
  let on = false;
  function set(v) {
    if (v === on) return;
    on = v;
    page.hidden = !v; button.textContent = v ? 'Close' : 'About'; button.classList.toggle('on', v);
    under.forEach(el => { el.inert = v; });
    if (v) { page.firstElementChild.scrollTop = 0; page.firstElementChild.focus({ preventScroll: true }); }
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
  }, { capture: true });
  /* the browser's Back or Forward goes to a word: About gives way to it */
  const prev = A.onLens;
  A.onLens = l => { set(false); prev?.(l); };
  return { get on() { return on; } };
})();
