/* Motion between the levels. What is the same thing before and after a change is moved, never swapped: the letters
   of the word travel, separating and closing up as the lens asks, and the needle of the dial stays beside them.
   What belongs to one level only gives way: the old goes first and the new follows.
   Letters travel as copies in a layer above the page. The real word is in its place at once, with its letters
   hidden until the copies land on them, so everything that measures or listens to it goes on working. */
window.Motion = (() => {
  const EASE = 'cubic-bezier(.2,.8,.2,1)', TIME = 320, SPIN = 440, STRIP = 285;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const layer = document.createElement('div'), past = document.createElement('div');
  layer.id = 'flow'; past.id = 'past';
  [layer, past].forEach(el => { el.setAttribute('aria-hidden', 'true'); el.inert = true; document.body.append(el); });
  let flight = null;

  /* every letter of a drawn word: where it is, how big, in what colour, and which run of text it belongs to */
  function read(el) {
    if (flight && flight.to === el) return flight.now();
    const out = [], range = document.createRange();
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, n => n.parentElement.closest('.note,sub,.sm') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
    for (let n, run = 0; (n = walk.nextNode()); run++) {
      const cs = getComputedStyle(n.parentElement), size = parseFloat(cs.fontSize);
      for (let i = 0; i < n.length; i++) {
        range.setStart(n, i); range.setEnd(n, i + 1);
        const b = range.getBoundingClientRect();
        out.push({ c: n.data[i], x: b.left, y: b.top, size, color: cs.color, run });
      }
    }
    return out;
  }
  const spell = a => a.map(l => l.c).join('').toLowerCase();

  /* Carry the letters from where they were to where the word now has them. Letters that stay together in both
     places travel as one piece. The same letters must be there; if not, the word simply shows. */
  function fly(from, to) {
    land();
    const goal = read(to);
    if (calm.matches || !from.length || spell(from) !== spell(goal)) return false;
    const parts = [];
    goal.forEach((g, i) => {
      const f = from[i], last = parts[parts.length - 1];
      if (last && last.g.run === g.run && last.f.run === f.run) last.text += g.c; else parts.push({ g, f, at: i, text: g.c });
    });
    if (parts.every(({ g, f }) => Math.hypot(g.x - f.x, g.y - f.y) < 0.5 && g.size === f.size && g.color === f.color)) return false;
    parts.forEach(p => { p.el = document.createElement('span'); p.el.textContent = p.text; p.el.style.cssText = `font-size:${p.g.size}px;color:${p.g.color}`; });
    layer.replaceChildren(...parts.map(p => p.el));
    /* the letters' own box does not start at the corner of the copy's, so it is measured once and allowed for */
    const range = document.createRange();
    parts.forEach(p => { range.selectNodeContents(p.el); const b = range.getBoundingClientRect(); p.dx = b.left; p.dy = b.top; });
    parts.forEach(({ el, g, f, dx, dy }) => {
      el.style.left = g.x - dx + 'px'; el.style.top = g.y - dy + 'px'; el.style.transformOrigin = `${dx}px ${dy}px`;
      el.animate([{ transform: `translate(${f.x - g.x}px,${f.y - g.y}px) scale(${f.size / g.size})`, color: f.color }, { transform: 'none', color: g.color }], { duration: TIME, easing: EASE, fill: 'both' });
    });
    to.classList.add('flying');
    /* a change that comes before the letters land starts from where they are */
    const now = () => parts.flatMap(({ el, text, g, at }, run) => {
      const cs = getComputedStyle(el), m = new DOMMatrix(cs.transform);
      return [...text].map((c, i) => ({ c, x: g.x + m.e + (goal[at + i].x - g.x) * m.a, y: g.y + m.f, size: g.size * m.a, color: cs.color, run }));
    });
    flight = { to, now, timer: setTimeout(land, TIME) };
    return true;
  }
  function land() {
    if (!flight) return;
    clearTimeout(flight.timer); flight.to.classList.remove('flying'); flight = null;
    layer.replaceChildren();
  }

  /* Lift what a lens shows off the page, to fade where it stood while the page already shows the next one:
     the notes under the word, the line below it and the lens itself. */
  function lift(word, sub, lens, ipa) {
    past.replaceChildren();
    if (calm.matches) return;
    const head = document.getElementById('head').getBoundingClientRect().bottom;
    const keep = (el, cls, x, y, w, size) => {
      if (!el.childNodes.length) return;
      const b = document.createElement('div');
      b.className = cls; b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;${size}`;
      b.append(...el.childNodes); past.append(b);
      return b;
    };
    const wr = word.getBoundingClientRect(), sr = sub.getBoundingClientRect(), lr = lens.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(lens).paddingTop);
    /* text scrolled up behind the word stays behind it */
    const under = Math.max(0, head - lr.top - pad);
    keep(word, 'word flying' + (ipa ? ' ipa' : ''), wr.left, wr.top, wr.width + 1, 'font-size:' + getComputedStyle(word).fontSize);
    keep(sub, 'sub', sr.left, sr.top, sr.width, '');
    const body = keep(lens, 'gone', lr.left, lr.top + pad, lr.width, '');
    if (body && under) body.style.clipPath = `inset(${under}px -60px -100vh -60px)`;
    past.getAnimations().forEach(a => a.cancel());
    past.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'linear', fill: 'both' }).onfinish = () => past.replaceChildren();
  }
  /* the next lens follows the last one out */
  function rise(...els) {
    if (calm.matches) return;
    els.forEach(el => {
      el.getAnimations().filter(a => a.id === 'rise').forEach(a => a.cancel());
      el.animate([{ opacity: 0 }, { opacity: 1 }], { id: 'rise', duration: 200, delay: 100, easing: 'ease-out', fill: 'backwards' });
    });
  }

  /* The dial of the index and the dial of the lenses are one instrument changing its scale. The needle keeps its place
     beside the word and rides with it. The marks of one scale run off past it, as a tape spun by hand, and the
     marks of the other follow behind them, while the window closes to the lenses' height, or opens to the index's.
     in: from the index into a lens. The two scales are one strip, the index above. */
  function dials(into) {
    const big = document.querySelector('.ddial'), tape = document.querySelector('.dtape'), small = document.getElementById('dial'), reel = document.getElementById('dreel');
    const all = [big, tape, small, reel], mine = el => el.getAnimations().filter(a => a.id === 'dial');
    const mid = all.some(el => mine(el).length), was = all.map(el => { const cs = getComputedStyle(el); return { translate: cs.translate, clipPath: cs.clipPath }; });
    all.forEach(el => mine(el).forEach(a => a.cancel()));
    if (calm.matches) return;
    const a = big.getBoundingClientRect(), b = small.getBoundingClientRect();
    const dx = b.left - a.left, dy = b.top + b.height / 2 - a.top - a.height / 2, shut = `inset(${(a.height - b.height) / 2}px -20px)`, open = 'inset(0px -20px)';
    /* each part: where it stands in the index, and where it stands in a lens */
    const ends = [
      [{ translate: '0px 0px', clipPath: open }, { translate: `${dx}px ${dy}px`, clipPath: shut }],
      [{ translate: '0px 0px' }, { translate: `0px ${-STRIP}px` }],
      [{ translate: `${-dx}px ${-dy}px` }, { translate: '0px 0px' }],
      [{ translate: `0px ${STRIP}px` }, { translate: '0px 0px' }]
    ];
    all.forEach((el, i) => {
      const [index, lens] = ends[i], start = into ? index : lens, end = into ? lens : index, from = {};
      /* turned back halfway, it goes back from where it is */
      Object.keys(end).forEach(k => { from[k] = mid ? was[i][k] : start[k]; });
      el.animate([from, end], { id: 'dial', duration: i % 2 ? SPIN : TIME, easing: EASE, fill: 'both' }).onfinish = e => e.target.cancel();
    });
    /* the lenses' dial has a frame, the index's has none: it shows once the window has closed to it */
    small.animate({ opacity: into ? [0, 0, 1] : [1, 0, 0] }, { id: 'frame', pseudoElement: '::before', duration: TIME, fill: 'both' }).onfinish = e => e.target.cancel();
  }
  addEventListener('resize', land);
  return { read, fly, land, lift, rise, dials, get time() { return calm.matches ? 0 : TIME; } };
})();
