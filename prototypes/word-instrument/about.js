/* About and help: how to use it, why it was made, what came before and after it, and what it is built from, one section at a time.
   It opens from a quiet line in the corner of the index and covers the index whole; the same line, now Back, or Escape, returns to it.
   While it is open nothing under it can be reached. */
window.About = (() => {
  const A = window.App, S = window.Sound, I = window.Icon, $ = id => document.getElementById(id);
  const page = $('about'), button = $('abouts'), under = [$('main'), $('dict')], touch = !window.Fav.hovers;
  const scroller = page.firstElementChild, segs = [...page.querySelectorAll('.segs button')], pans = [...page.querySelectorAll('.pan')];
  let on = false, at = 0;
  /* the marks beside the controls, and the arrow after every link that leaves the page */
  page.querySelectorAll('[data-ic]').forEach(el => { el.innerHTML = el.dataset.ic.split(' ').map(n => I(n, 14)).join(''); });
  page.querySelectorAll('a').forEach(a => a.insertAdjacentHTML('beforeend', I('up-right', a.closest('.out') ? 14 : 12)));
  const heart = window.Fav.heart();
  window.Fav.size(heart, 3, true); page.querySelector('.hrt-ic').append(heart);
  const label = () => { button.innerHTML = on ? I('left', 12) + 'Back' : '<i>?</i>About &amp; help'; };
  /* one section at a time; the arrows stop at the first and the last */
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
    page.hidden = !v; button.classList.toggle('on', v); label();
    under.forEach(el => { el.inert = v; });
    if (v) { scroller.scrollTop = 0; scroller.focus({ preventScroll: true }); }
    window.Keys.render();
  }
  function close() {
    set(false); S.tick(0.35);
    if (!touch) $('dq').focus({ preventScroll: true });
  }
  button.addEventListener('click', () => { if (on) close(); else { set(true); S.tick(0.5); } });
  addEventListener('keydown', e => {
    if (!on) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); part(at + (e.key === 'ArrowRight' ? 1 : -1)); }
  }, { capture: true });
  const prev = A.onLens;
  A.onLens = l => { set(false); prev?.(l); };
  label();
  return { get on() { return on; } };
})();
