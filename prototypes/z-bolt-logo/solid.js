// The bolt as a solid: its outline, its settings and how it is drawn at any angle.
export const r2 = (n) => Math.round(n * 100) / 100;
const BOLT_D = 'M120.6,65.89c-.28-.51-.84-.82-1.43-.77l-48.49,3.69c4.37-7.57,18.82-32.19,41.45-66.48.31-.47.33-1.07.06-1.55s-.81-.8-1.35-.77c-32.7.84-56.25,1.9-70.25,2.64-26.16,1.39-26.21,1.6-26.51,2.9L3.65,43.32c-.13.47-.02.98.29,1.36s.79.58,1.29.53c.19-.02,18.02-1.63,35.61-2.61C23.17,68.32.4,112.3.17,112.75c-.25.48-.22,1.05.07,1.5.29.45.79.71,1.33.69l35.56-1.65-19.08,67.36c-.18.65.09,1.35.67,1.7.24.14.5.21.77.21.38,0,.76-.14,1.04-.42.52-.51,52.86-51.36,99.96-114.62.35-.47.39-1.1.11-1.62Z', BW = 120.79, BH = 182.55;
function parse(d) {
  const out = []; let x = 0, y = 0, px = 0, py = 0, sx = 0, sy = 0;
  for (const [, cmd, args] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const n = (args.match(/-?\d*\.?\d+/g) || []).map(Number), rel = cmd === cmd.toLowerCase(), k = cmd.toLowerCase();
    if (k === 'z') { out.push(['Z']); x = px = sx; y = py = sy; continue; }
    const step = { m: 2, l: 2, c: 6, s: 4 }[k];
    for (let i = 0; i < n.length; i += step) {
      const a = n.slice(i, i + step).map((v, j) => (rel ? v + (j % 2 ? y : x) : v));
      if (k === 'm') { [x, y] = a; sx = px = x; sy = py = y; out.push(['M', x, y]); }
      else if (k === 'l') { out.push(['L', ...a]); [x, y] = a; px = x; py = y; }
      else { const c1 = k === 'c' ? a.slice(0, 2) : [2 * x - px, 2 * y - py], rest = k === 'c' ? a.slice(2) : a; out.push(['C', ...c1, ...rest]); [px, py, x, y] = rest; }
    }
  }
  return out;
}
function flatten(segs, n = 8) {
  const pts = []; let x = 0, y = 0;
  for (const [k, ...a] of segs) {
    if (k === 'Z') continue;
    if (k === 'C') for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; pts.push([u * u * u * x + 3 * u * u * t * a[0] + 3 * u * t * t * a[2] + t * t * t * a[4], u * u * u * y + 3 * u * u * t * a[1] + 3 * u * t * t * a[3] + t * t * t * a[5]]); }
    else pts.push([a[0], a[1]]);
    [x, y] = a.slice(-2);
  }
  return pts;
}

export const state = { bolt: { depth: 40, line: 4, speed: .9, pickup: .35, slap: 2500, travel: 60, kick: 3, top: 7, drag: 1.2, brake: .5, coast: .06, soft: 2.4, longest: 2.4, flash: 90, charge: 1.5, click: 3, spark: 40, back: 2.2, sparks: 1, fly: 90, life: 450, arcs: 1, reach: 160, static: 700 } };
/* The bolt as a solid, turned about its upright axis by `th` and drawn as it is, with nothing adjusted by angle.
   Alex's path is the front and the back face. The faces are ink; the sides are ground-coloured. Every edge of the solid
   carries one line of one weight: the outline of both faces, and each edge that joins them, at a real corner of the
   drawing or where a rounded side turns out of sight. Because the faces carry the line too, the side lines never reach
   past them, and nothing appears or disappears as the bolt passes face-on: a side is zero wide there and opens from
   behind the face's own outline.
   Depth: each side that faces the viewer is one strip with its lines on top, and strips are drawn far to near, so a
   nearer strip covers the strips and lines behind it; then the near face, which is in front of everything. Which of
   two strips is nearer is decided where they share a height: there the one further towards the viewer's side of the
   bolt is in front. (Sorting strips by their average position got this wrong for strips that run on round a corner.)
   The far face is wholly behind the strips and the near face and is not drawn. */
export const BP = flatten(parse(BOLT_D), 16).map(([x, y]) => [x - BW / 2, y - BH / 2]).filter((q, i, a) => { const o = a[(i + a.length - 1) % a.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > .02; });
export const BN = BP.length, bAt = (i) => BP[(i % BN + BN) % BN];
const bWind = Math.sign(BP.reduce((sum, q, i) => sum + q[0] * bAt(i + 1)[1] - bAt(i + 1)[0] * q[1], 0));
export const BNORM = BP.map((q, i) => { const o = bAt(i + 1), dx = o[0] - q[0], dy = o[1] - q[1], l = Math.hypot(dx, dy); return [bWind * dy / l, -bWind * dx / l]; });
// A real corner: the outline turns by more than 35 degrees within a short stretch, as it does not on its long curves.
const BSHARP = BP.map((q, i) => { const a = BNORM[(i + BN - 1) % BN], b = BNORM[i]; return a[0] * b[0] + a[1] * b[1] < Math.cos(.6); });
export function boltSvg(th) {
  const P = state.bolt, c = Math.cos(th), sn = Math.sin(th), zn = (c >= 0 ? 1 : -1) * P.depth / 2, dx = -2 * sn * zn;
  const x = (q) => c * q[0] + sn * zn, line = (pts, off) => pts.map((q) => `${r2(x(q) + off)} ${r2(q[1])}`).join('L');
  const seen = BNORM.map((n) => -sn * n[0] > 1e-9), runs = [], start = seen.findIndex((v, i) => v && !seen[(i + BN - 1) % BN]);
  if (start >= 0) for (let k = 0, run = null; k < BN; k++) {
    const i = (start + k) % BN;
    if (!seen[i]) { run = null; continue; }
    if (!run) runs.push(run = { pts: [BP[i]], creases: '' });
    else if (BSHARP[i]) run.creases += `M${r2(x(BP[i]))} ${r2(BP[i][1])}h${r2(dx)}`;
    run.pts.push(bAt(i + 1));
  }
  // Each strip runs steadily up or down the drawing. Where two share a height, compare how far towards the viewer each
  // is at that height; draw a strip only after every strip that is behind it somewhere.
  const span = (r) => { const a = r.pts[0][1], b = r.pts[r.pts.length - 1][1]; return [Math.min(a, b), Math.max(a, b)]; };
  const xAt = (r, y) => { for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return r.pts[0][0]; };
  const behind = (m, n) => { const [a0, a1] = span(m), [b0, b1] = span(n), lo = Math.max(a0, b0), hi = Math.min(a1, b1); if (hi - lo < 1e-6) return false; const y = (lo + hi) / 2; return -sn * xAt(m, y) < -sn * xAt(n, y); };
  const ordered = [], left = [...runs];
  while (left.length) { let k = left.findIndex((r) => !left.some((o) => o !== r && behind(o, r))); if (k < 0) k = 0; ordered.push(left.splice(k, 1)[0]); }
  runs.length = 0; runs.push(...ordered);
  const sides = runs.map((r) => `<path class="side" d="M${line(r.pts, 0)}L${line([...r.pts].reverse(), dx)}Z${r.creases}"/>`).join('');
  return `<g stroke="currentColor" stroke-width="${P.line}" stroke-linejoin="round" stroke-linecap="round"><style>.side{fill:var(--ground)}</style>${sides}<path d="M${line(BP, 0)}Z"/></g>`;
}


export const TURN = Math.PI * 2;
// The spin's live state, shared by the spin and the sparks: `a` is the angle, `w` its speed.
export const B = { a: 0, w: 0, held: -1, emit: 0, emitArc: 0, staticFrom: 0, staticFor: 0, hover: false, dir: 1, settle: null, then: 0, slapAt: -1e9, drawn: NaN, trail: [] };
