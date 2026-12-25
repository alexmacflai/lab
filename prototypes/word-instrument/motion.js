/* Motion between the levels. What is the same thing before and after a change is moved, never swapped: the letters
   of the word travel, separating and closing up as the lens asks, and the needle of the dial stays beside them.
   What belongs to one level only gives way: the old goes first and the new follows.
   Letters travel as copies in a layer above the page. The real word is in its place at once, with its letters
   hidden until the copies land on them, so everything that measures or listens to it goes on working. */
window.Motion = (() => {
  const EASE = 'cubic-bezier(.2,.8,.2,1)', TIME = 320;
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
    /* Compare's names of its sides have stayed in place while the rows scrolled: they are left where they stood */
    const axis = lens.querySelector('.axis'), held = axis ? axis.getBoundingClientRect().top - lr.top - pad : 0;
    keep(word, 'word flying' + (ipa ? ' ipa' : ''), wr.left, wr.top, wr.width + 1, `font-size:${getComputedStyle(word).fontSize};--k:${getComputedStyle(word).getPropertyValue('--k')}`);
    keep(sub, 'sub', sr.left, sr.top, sr.width, '');
    const body = keep(lens, 'gone', lr.left, lr.top + pad, lr.width, '');
    if (axis) { axis.style.position = 'relative'; axis.style.top = held + 'px'; }
    if (body && under) body.style.clipPath = `inset(${under}px -60px -100vh -60px)`;
    past.getAnimations().forEach(a => a.cancel());
    past.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'linear', fill: 'both' }).onfinish = () => past.replaceChildren();
  }
  /* the next lens follows the last one out */
  function rise(...els) {
    if (calm.matches) return;
    els.forEach(el => {
      el.getAnimations().filter(a => a.id === 'rise').forEach(a => a.cancel());
      /* a piece of Dissect is letters, which stay, over a line, which comes in */
      el.animate([{ opacity: 0 }, { opacity: 1 }], { id: 'rise', duration: 200, delay: 100, easing: 'ease-out', fill: 'backwards', pseudoElement: el.classList.contains('col') ? '::after' : undefined });
    });
  }

  /* The dial of the index and the dial of the lenses share one needle, which keeps its place beside the word and
     travels with it. Around it the window of one scale closes down to the needle while the window of the other
     opens out from it, in the time the word takes. Nothing slides: the marks stay where the needle reads them.
     into: from the index into a lens. */
  function dials(into) {
    const big = document.querySelector('.ddial'), small = document.getElementById('dial'), all = [big, small];
    const mine = el => el.getAnimations().filter(a => a.id === 'dial');
    const mid = all.some(el => mine(el).length), was = all.map(el => { const cs = getComputedStyle(el); return { translate: cs.translate, clipPath: cs.clipPath }; });
    all.forEach(el => mine(el).forEach(a => a.cancel()));
    if (calm.matches) return;
    /* On a phone the lenses' dial is a bar along the bottom that never leaves: only the index's own scale opens
       and closes, where it stands. */
    if (matchMedia('(max-width: 560px)').matches) {
      const r = big.getBoundingClientRect(), shut = `inset(${r.height / 2 - 1}px ${Math.max(0, r.width - 32)}px ${r.height / 2 - 1}px 0px)`, ends = [{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: shut }];
      big.animate([mid ? { clipPath: was[0].clipPath } : ends[into ? 0 : 1], ends[into ? 1 : 0]], { id: 'dial', duration: TIME, easing: EASE, fill: 'both' });
      return;
    }
    /* the lenses' scale is already on its lens when its window opens */
    const reel = document.getElementById('dreel');
    if (into) { reel.style.transition = 'none'; void reel.offsetWidth; reel.style.transition = ''; }
    const a = big.getBoundingClientRect(), b = small.getBoundingClientRect();
    const dx = b.left - a.left, dy = b.top + b.height / 2 - a.top - a.height / 2, open = 'inset(0px 0px 0px 0px)';
    /* closed, a window shows the needle and nothing else */
    const shut = r => `inset(${r.height / 2 - 1}px ${Math.max(0, r.width - 32)}px ${r.height / 2 - 1}px 0px)`;
    /* each dial: how it stands in the index, and how it stands in a lens */
    const ends = [
      [{ translate: '0px 0px', clipPath: open }, { translate: `${dx}px ${dy}px`, clipPath: shut(a) }],
      [{ translate: `${-dx}px ${-dy}px`, clipPath: shut(b) }, { translate: '0px 0px', clipPath: open }]
    ];
    all.forEach((el, i) => {
      const [index, lens] = ends[i], start = into ? index : lens, end = into ? lens : index;
      /* turned back halfway, it goes back from where it is */
      el.animate([mid ? was[i] : start, end], { id: 'dial', duration: TIME, easing: EASE, fill: 'both' });
    });
  }
  /* The dials hold where they arrived until the trip is over and only one of them is on the page: let go any
     sooner, the one being left would show whole for an instant. */
  function rest() {
    [document.querySelector('.ddial'), document.getElementById('dial')].forEach(el => el.getAnimations().filter(a => a.id === 'dial').forEach(a => a.cancel()));
  }
  addEventListener('resize', land);
  return { read, fly, land, lift, rise, dials, rest, get time() { return calm.matches ? 0 : TIME; } };
})();
