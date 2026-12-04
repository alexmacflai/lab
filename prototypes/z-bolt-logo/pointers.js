import { mode } from './modes.js';

/* The pointers. With a mouse, the page hides the system pointer and draws its own, so that it can change with what it
   is over and be animated, which the slap needs. Five drawings, one shown at a time, each placed so that its hotspot
   is on the mouse:
   arrow:  everywhere else.
   point:  over a button.
   open:   over the bolt.
   closed: while the bolt is held to charge it.
   slap:   when the bolt is hit, by a flick or by a click that slaps or reverses it. After a flick it stays for as long
           as the hand is still travelling fast.
   A finger on a touch screen has no pointer, and none is drawn. */

/* The drawings, on a 32 by 32 grid: one closed outline each, and the lines that part the fingers. They are ink, with
   those lines and an edge in the ground colour, so that they read on the page and on the bolt alike. */
const rad = (d) => d * Math.PI / 180, f2 = (n) => Math.round(n * 100) / 100, p = (q) => `${f2(q[0])} ${f2(q[1])}`;
// A free finger: tapered, leaning by `a` degrees from upright, with a tip a little longer than a half circle.
// (x, y) is the middle of its base.
function fing({ x, y, len, a = 0, w0, w1, k = .56 }) {
  const s = Math.sin(rad(a)), c = Math.cos(rad(a)), u = [s, -c], n = [c, s], h = w1 * k, L = len - h;
  const P = (du, dn) => [x + u[0] * du + n[0] * dn, y + u[1] * du + n[1] * dn];
  return { u, BL: P(0, -w0 / 2), BR: P(0, w0 / 2), TL: P(L, -w1 / 2), TR: P(L, w1 / 2), TOP: P(len, 0), c1: P(L + h * .62, -w1 / 2), c2: P(len, -w1 * .29), c3: P(len, w1 * .29), c4: P(L + h * .62, w1 / 2) };
}
const up = (f) => `L${p(f.TL)}C${p(f.c1)} ${p(f.c2)} ${p(f.TOP)}C${p(f.c3)} ${p(f.c4)} ${p(f.TR)}`;
const web = (f, g, d = .9) => `L${p(f.BR)}C${p([f.BR[0] - f.u[0] * d, f.BR[1] - f.u[1] * d])} ${p([g.BL[0] - g.u[0] * d, g.BL[1] - g.u[1] * d])} ${p(g.BL)}`;
// Fingers held together: upright, sharing their edges at `xs`, with tops at `tops`. Gives the run of tips from the
// left edge of the first to the right edge of the last, and the lines that part them, drawn down to `to`.
function tight(xs, tops, to, k = .56) {
  let d = '', lines = '';
  tops.forEach((t, i) => {
    const x0 = xs[i], x1 = xs[i + 1], w = x1 - x0, h = w * k, xm = (x0 + x1) / 2;
    d += `L${f2(x0)} ${f2(t + h)}C${f2(x0)} ${f2(t + h * .38)} ${f2(x0 + w * .21)} ${f2(t)} ${f2(xm)} ${f2(t)}C${f2(x1 - w * .21)} ${f2(t)} ${f2(x1)} ${f2(t + h * .38)} ${f2(x1)} ${f2(t + h)}`;
    if (i < tops.length - 1) { const w2 = xs[i + 2] - x1; lines += `M${f2(x1)} ${f2(Math.max(t + h, tops[i + 1] + w2 * k))}V${f2(to)}`; }
  });
  return { d, lines };
}
function open() {
  const T = fing({ x: 8.8, y: 23.4, len: 9, a: -42, w0: 5, w1: 3.9 });
  const I = fing({ x: 10.9, y: 16.6, len: 10.6, a: -9, w0: 4.2, w1: 3.6 }), M = fing({ x: 15.3, y: 15.6, len: 12.6, a: -2, w0: 4.2, w1: 3.6 });
  const R = fing({ x: 19.6, y: 16.1, len: 11.4, a: 5, w0: 4.1, w1: 3.5 }), K = fing({ x: 23.6, y: 17.6, len: 8.6, a: 14, w0: 3.7, w1: 3.1 });
  const d = `M12 29.6C10.4 28.6 8.28 26.56 ${p(T.BL)}${up(T)}L8 19.2C8.9 20.1 9.35 20 9.1 18.6L${p(I.BL)}${up(I)}${web(I, M)}${up(M)}${web(M, R)}${up(R)}${web(R, K)}${up(K)}L${p(K.BR)}C25 19.6 26 22.6 25 25.2C24.3 27 23 28.2 22.4 29.6Q17.2 30.6 12 29.6Z`;
  return { d, lines: 'M13.1 17.1L13.3 19.1M17.5 16.7L17.5 18.8M21.7 17.7L21.5 19.7' };
}
// A hand with its fingers together and its thumb out: the pointing hand and the slapping hand.
function flat(tops, thumb, crotch) {
  const T = fing(thumb), run = tight([8.2, 12.9, 17.6, 22.3, 27], tops, 18.6);
  const d = `M12.4 29.6C10.6 28.6 ${p([T.BL[0] - T.u[0] * 2.2, T.BL[1] - T.u[1] * 2.2])} ${p(T.BL)}${up(T)}${crotch}${run.d}L27 21.5C27 25 25.4 27.6 22.6 29.6Q17.5 30.6 12.4 29.6Z`;
  return { d, lines: run.lines };
}
function closed() {
  const run = tight([8.6, 13.1, 17.6, 22.1, 26.6], [11.6, 10.8, 11.2, 12.6], 17.6), T = fing({ x: 8.4, y: 22.5, len: 5.6, a: -20, w0: 4.6, w1: 4 });
  const d = `M12.2 27.8C9.6 27.2 7.3 26.2 ${p(T.BL)}L${p(T.TL)}C${p(T.c1)} ${p(T.c2)} ${p(T.TOP)}C7.4 17 8.2 17.2 8.6 17.6${run.d}L26.6 20.5C26.6 24.4 24.8 26.6 22.2 27.8Q17.2 28.8 12.2 27.8Z`;
  return { d, lines: run.lines + 'M8.6 17.6C9.3 18.2 9.4 18.9 9.6 19.8L10.4 22.2' };
}
// `hot` is the point that does the clicking. `pivot` is where the slap turns about: the wrist.
const HANDS = {
  arrow:  { hot: [4, 2], soft: 1.6, d: 'M4.8 3.6V22.4L9.5 18.3L12.9 26.3L15.4 25.2L12.1 17.4H18.4Z' },
  point:  { hot: [10, 3], ...flat([2.6, 12.2, 12.7, 14.1], { x: 8.6, y: 24, len: 8.2, a: -35, w0: 4.8, w1: 3.8 }, 'L7.7 19.17C8.1 19.7 8.2 19.4 8.2 18.4') },
  open:   { hot: [16, 20], ...open() },
  closed: { hot: [16, 20], ...closed() },
  slap:   { hot: [16, 20], pivot: [17, 29], ...flat([5.6, 3, 4.2, 8], { x: 8.6, y: 24, len: 8.4, a: -38, w0: 4.8, w1: 3.8 }, 'L7.6 19.3C8.1 19.8 8.2 19.4 8.2 18.4') },
};

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, hit = document.getElementById('boltHit');
const pointer = document.createElement('div'), EL = {};
pointer.id = 'pointer'; pointer.setAttribute('aria-hidden', 'true'); document.body.append(pointer);
for (const [key, g] of Object.entries(HANDS)) {
  const [hx, hy] = g.hot, [px, py] = g.pivot || g.hot, soft = g.soft || .6, el = EL[key] = document.createElement('span');
  el.className = 'hand'; el.hidden = key !== 'arrow'; el.style.left = -hx + 'px'; el.style.top = -hy + 'px';
  el.innerHTML = `<span style="transform-origin:${hx}px ${hy}px"><svg viewBox="0 0 32 32" width="32" height="32" style="transform-origin:${px}px ${py}px"><path class="edge" d="${g.d}" stroke-width="${soft + 3}"/><path class="body" d="${g.d}" stroke-width="${soft}"/>${g.lines ? `<path class="slit" d="${g.lines}" stroke-width="1.1"/>` : ''}</svg></span>`;
  pointer.append(el);
}
let shown = 'arrow', slapping = false, slapAt = 0, slapTimer = 0, over = false, grab = false, overBtn = false;
const trail = [];
function speed(now) { const a = trail[0], b = trail[trail.length - 1]; return !a || a === b || now - b.t > 60 ? 0 : Math.abs((b.x - a.x) / (b.t - a.t)) * 1000; }
function show() {
  const key = slapping ? 'slap' : grab ? 'closed' : over ? 'open' : overBtn ? 'point' : 'arrow';
  if (key === shown) return;
  EL[shown].hidden = true; EL[key].hidden = false; shown = key;
  if (!calm && key !== 'slap') EL[key].querySelector('svg').animate([{ transform: 'scale(.82)' }, { transform: 'scale(1)' }], { duration: 140, easing: 'cubic-bezier(.2, 1.6, .4, 1)' });
}
/* The slap, drawn for a hit towards the right and mirrored for the left. The hand turns about its wrist. The fingers
   trail for three frames, whip through to the hit and stop dead there for a moment; then one recoil, and it comes
   upright. The hit is quick and the recovery is not, so that the hand can be seen. With reduced motion the hand
   changes and does not move. */
export function slapHand(dir) {
  const el = EL.slap, svg = el.querySelector('svg'), at = (r, sx, sy) => `rotate(${r}deg) scale(${sx}, ${sy})`;
  slapping = true; slapAt = performance.now(); show();
  el.firstChild.style.transform = dir < 0 ? 'scaleX(-1)' : '';
  svg.getAnimations().forEach((a) => a.cancel());
  if (!calm) svg.animate([
    { transform: at(-26, 1.08, .96), easing: 'cubic-bezier(.6, 0, 1, .7)' },
    { transform: at(32, .82, 1.1), offset: .1 },
    { transform: at(32, .82, 1.1), offset: .24, easing: 'cubic-bezier(.3, .7, .4, 1)' },
    { transform: at(-7, 1.03, .98), offset: .54, easing: 'ease-in-out' },
    { transform: at(2, 1, 1), offset: .8, easing: 'ease-out' },
    { transform: at(0, 1, 1) }], { duration: 480 });
  clearTimeout(slapTimer); slapTimer = setTimeout(endSlap, 480);
}
function endSlap() {
  const now = performance.now();
  if (now - slapAt < 1000 && speed(now) > 700) { slapTimer = setTimeout(endSlap, 50); return; }
  slapping = false; show();
}
document.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') { pointer.classList.remove('on'); return; }
  root.classList.add('own-pointer'); pointer.classList.add('on');
  pointer.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  const now = performance.now();
  trail.push({ x: e.clientX, t: now }); while (trail.length > 1 && now - trail[0].t > 100) trail.shift();
  overBtn = !!e.target.closest?.('button, a');
  show();
});
root.addEventListener('pointerleave', () => pointer.classList.remove('on'));
hit.addEventListener('pointerenter', (e) => { over = e.pointerType !== 'touch'; show(); });
hit.addEventListener('pointerleave', () => { over = false; show(); });
hit.addEventListener('pointerdown', (e) => { if (e.button === 0 && e.pointerType !== 'touch' && mode === 'charge') { grab = true; show(); } });
document.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') pointer.classList.add('down'); });
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => { pointer.classList.remove('down'); grab = false; show(); });
