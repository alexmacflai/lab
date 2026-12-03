import { r2, state, B, BP, BN, BNORM } from './solid.js';

const bAt = (i) => BP[(i % BN + BN) % BN];
/* Sparks. Each is a short kinked streak that leaves fast and slows to nothing: its place at any moment follows from
   where and how fast it started, so the streak is simply where it was a moment ago, joined to where it is now. It
   shortens as it slows and is gone at the end of its life. Same ink, one line weight; nothing fades. */
const sparkEl = document.getElementById('sparks');
export const SPARKS = [];
export function spark(now, x, y, ang, reach, fork) {
  const P = state.bolt, life = P.life * (.55 + Math.random() * .6);
  SPARKS.push({ t: now, x, y, ux: Math.cos(ang), uy: Math.sin(ang), far: P.fly * reach * (.35 + Math.random() * .65), life, kink: (Math.random() < .5 ? -1 : 1) * (.06 + Math.random() * .09), fork: fork !== false && Math.random() < .3 });
}
// From a random place on the bolt's outline as it stands now, outwards. Chosen by length along the outline, so the
// corners, where the drawing has many short pieces, get no more than their share.
const BCUM = []; BP.reduce((sum, q, i) => { const o = bAt(i + 1); return BCUM[i] = sum + Math.hypot(o[0] - q[0], o[1] - q[1]); }, 0);
export function edgeSpark(now, reach) {
  const P = state.bolt, c = Math.cos(B.a), sn = Math.sin(B.a), zn = (c >= 0 ? 1 : -1) * P.depth / 2, at = Math.random() * BCUM[BN - 1], i = Math.max(0, BCUM.findIndex((v) => v >= at)), q = BP[i], n = BNORM[i];
  spark(now, c * q[0] + sn * zn, q[1], Math.atan2(n[1], c * n[0] || n[0] * .01) + (Math.random() - .5) * 1.1, reach);
}
export function burst(now, count, reach) { for (let k = Math.round(count * state.bolt.sparks); k > 0; k--) edgeSpark(now, reach); }
/* Arcs. Two kinds, both jagged lines made by repeatedly knocking the middle of a straight run sideways, and both redrawn
   to a new shape every few hundredths of a second, which is what makes them writhe.
   crawl:  static on the bolt. It joins two places a short way apart on the outline, bowed outwards, and turns with
           the bolt.
   leader: lightning out of the bolt, or out of the place a reverse hit it. It shoots out to its length in a few
           hundredths of a second, with thinner branches, and stays where it was thrown. */
export const ARCS = [];
const seeded = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function jag(a, b, rnd, rough, n) {
  if (!n) return [a];
  const m = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * (rnd() - .5) * rough, (a[1] + b[1]) / 2 + (b[0] - a[0]) * (rnd() - .5) * rough];
  return [...jag(a, m, rnd, rough, n - 1), ...jag(m, b, rnd, rough, n - 1)];
}
const pathOf = (pts) => 'M' + pts.map((q) => `${r2(q[0])} ${r2(q[1])}`).join('L');
function leaderPath(x, y, ang, len, rnd, depth, out) {
  const end = [x + Math.cos(ang) * len, y + Math.sin(ang) * len], pts = [...jag([x, y], end, rnd, .55, depth > 1 ? 4 : 3), end];
  out[depth > 1 ? 2 : depth ? 0 : 1] += pathOf(pts);
  if (depth > 0) for (let k = depth > 1 ? 3 : 1; k > 0; k--) { const q = pts[1 + Math.floor(rnd() * (pts.length - 2))]; leaderPath(q[0], q[1], ang + (rnd() - .5) * 1.9, len * (.2 + rnd() * .3), rnd, depth - 1, out); }
}
export function crawlArc(now, life) {
  const at = Math.random() * BCUM[BN - 1], i = Math.max(0, BCUM.findIndex((v) => v >= at)), want = 14 + Math.random() * 46;
  let j = i, run = 0; while (run < want) { const a = bAt(j), b = bAt(j + 1); run += Math.hypot(b[0] - a[0], b[1] - a[1]); j++; }
  ARCS.push({ kind: 'crawl', t: now, life: life || 70 + Math.random() * 110, i, j: j % BN, bow: 5 + Math.random() * 11, seed: Math.random() * 1e9 | 0 });
}
export function leader(now, x, y, ang, len, depth) { ARCS.push({ kind: 'leader', t: now, life: 110 + Math.random() * 130, x, y, ang, len, depth, seed: Math.random() * 1e9 | 0 }); }
export function edgeLeader(now, len, depth) {
  const P = state.bolt, c = Math.cos(B.a), sn = Math.sin(B.a), zn = (c >= 0 ? 1 : -1) * P.depth / 2, at = Math.random() * BCUM[BN - 1], i = Math.max(0, BCUM.findIndex((v) => v >= at)), q = BP[i], n = BNORM[i];
  leader(now, c * q[0] + sn * zn, q[1], Math.atan2(n[1], c * n[0] || n[0] * .01) + (Math.random() - .5) * .9, len, depth);
}
export function drawSparks(now) {
  if (!SPARKS.length && !ARCS.length) { if (sparkEl.firstChild) sparkEl.innerHTML = ''; return; }
  const P = state.bolt, out = ['', '', '']; let d = '';
  for (let k = SPARKS.length - 1; k >= 0; k--) {
    const s = SPARKS[k], age = now - s.t;
    if (age >= s.life) { SPARKS.splice(k, 1); continue; }
    const tau = s.life / 4, at = (t) => s.far * (1 - Math.exp(-Math.max(0, t) / tau)), h = at(age), tl = at(age - 95 * (1 - age / s.life) - 15), off = (h - tl) * s.kink;
    const pt = (f, o) => { const m = tl + (h - tl) * f; return `${r2(s.x + s.ux * m - s.uy * o)} ${r2(s.y + s.uy * m + s.ux * o)}`; };
    d += `M${pt(0, 0)}L${pt(.36, off)}L${pt(.68, -off)}L${pt(1, 0)}`;
    // Some split in flight: two smaller ones leave from where it has got to, either side of its line.
    if (s.fork && age > s.life * .3) {
      s.fork = false; const base = Math.atan2(s.uy, s.ux);
      for (const turn of [-1, 1]) { spark(now, s.x + s.ux * h, s.y + s.uy * h, base + turn * (.35 + Math.random() * .5), 0, false); const kid = SPARKS[SPARKS.length - 1]; kid.far = (s.far - h) * (.7 + Math.random() * .9) + 6; kid.life = (s.life - age) * (.8 + Math.random() * .5); }
    }
  }
  const c = Math.cos(B.a), sn = Math.sin(B.a), zn = (c >= 0 ? 1 : -1) * P.depth / 2, on = (i) => [c * BP[i][0] + sn * zn, BP[i][1]];
  for (let k = ARCS.length - 1; k >= 0; k--) {
    const a = ARCS[k], age = now - a.t;
    if (age >= a.life) { ARCS.splice(k, 1); continue; }
    const rnd = seeded(a.seed + Math.floor(age / 40) * 7919);
    if (a.kind === 'leader') leaderPath(a.x, a.y, a.ang, a.len * Math.min(1, .25 + age / 45), rnd, a.depth, out);
    else {
      const p = on(a.i), q = on(a.j), ni = BNORM[a.i], nj = BNORM[a.j], nx = c * (ni[0] + nj[0]) / 2, ny = (ni[1] + nj[1]) / 2, nl = Math.hypot(nx, ny) || 1;
      const mid = [(p[0] + q[0]) / 2 + nx / nl * a.bow, (p[1] + q[1]) / 2 + ny / nl * a.bow];
      out[0] += pathOf([...jag(p, mid, rnd, .5, 2), ...jag(mid, q, rnd, .5, 2), q]);
    }
  }
  // Over the solid face they would be ink on ink, so there they are drawn in the ground colour instead, as cracks of
  // light across it: the same lines, drawn a second time inside the face's outline.
  const lines = (ink) => [[d + out[0], P.line / 2], [out[1], P.line / 3.2], [out[2], P.line * .75]].map(([path, w]) => `<path d="${path}" stroke="${ink}" stroke-width="${r2(w)}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
  sparkEl.innerHTML = `<clipPath id="fxFace"><path d="${pathOf(BP.map((q, i) => on(i)))}Z"/></clipPath>${lines('currentColor')}<g clip-path="url(#fxFace)">${lines('var(--ground)')}</g>`;
}
