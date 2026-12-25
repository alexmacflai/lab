/* Where the words stand: a scattered field in which related words are near each other, and what gives way when one
   of them grows. Everything here is in the map's own units: 1 is one pixel when the map is not zoomed. */
const COLUMNS = 10, ROWS = 10, CELL_X = 236, CELL_Y = 128, GAP_X = 44, GAP_Y = 42;
/* The field has no edge: it repeats after this far, each way. Two bodies are as far apart as their nearest copies. */
export const period = { x: COLUMNS * CELL_X, y: ROWS * CELL_Y };
const wrap = (d, p) => d - Math.round(d / p) * p;
export const wrapX = d => wrap(d, period.x), wrapY = d => wrap(d, period.y);

/* the same scatter on every visit */
function seeded(a) {
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* Give every body a home. Bodies start on a loose grid, trade places until related ones are close, and are then
   shaken off the grid. `apart` is as for settle. */
export function scatter(bodies, related, apart) {
  const rnd = seeded(104), n = bodies.length;
  const spot = bodies.map((_, i) => {
    const r = Math.floor(i / COLUMNS), c = i % COLUMNS;
    return { x: (c - (COLUMNS - 1) / 2 + (r % 2 ? 0.25 : -0.25)) * CELL_X, y: (r - (ROWS - 1) / 2) * CELL_Y };
  });
  const at = bodies.map((_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [at[i], at[j]] = [at[j], at[i]]; }
  const stretch = (i, s) => related[i].reduce((sum, j) => sum + Math.hypot(wrapX(spot[s].x - spot[at[j]].x), wrapY(spot[s].y - spot[at[j]].y) * 1.4), 0);
  for (let k = 0; k < 24000; k++) {
    const i = Math.floor(rnd() * n), j = Math.floor(rnd() * n);
    if (i === j) continue;
    const before = stretch(i, at[i]) + stretch(j, at[j]);
    [at[i], at[j]] = [at[j], at[i]];
    if (stretch(i, at[i]) + stretch(j, at[j]) > before) [at[i], at[j]] = [at[j], at[i]];
  }
  bodies.forEach((b, i) => {
    b.home = { x: spot[at[i]].x + (rnd() - 0.5) * 130, y: spot[at[i]].y + (rnd() - 0.5) * 84 };
    b.goal = { ...b.home };
  });
  settle(bodies, apart);
  bodies.forEach(b => { b.home = { ...b.goal }; });
}

/* Find each body's place: its home, or its anchor when it is being read, unless something in the way is larger than
   the room there. A pinned body never gives way. `apart(a, b)` may ask for more room between two bodies. */
export function settle(bodies, apart) {
  for (const b of bodies) { const h = b.anchor || b.home; b.goal.x = h.x; b.goal.y = h.y; }
  for (let round = 0; round < 60; round++) {
    let moved = false;
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) moved = part(bodies[i], bodies[j], apart) || moved;
    if (!moved) break;
  }
}
function part(a, b, apart) {
  const dx = wrapX(b.goal.x - a.goal.x), dy = wrapY(b.goal.y - a.goal.y), extra = apart?.(a, b);
  const ox = a.hw + b.hw + (extra?.x ?? GAP_X) - Math.abs(dx), oy = a.hh + b.hh + (extra?.y ?? GAP_Y) - Math.abs(dy);
  if (ox <= 0.5 || oy <= 0.5 || (a.pinned && b.pinned)) return false;
  /* give way along the shorter way out, all of it when the other cannot move or is a word of the map */
  const share = a.pinned || (b.yields && !a.yields) ? 0 : b.pinned || (a.yields && !b.yields) ? 1 : 0.5, sideways = ox < oy, d = sideways ? ox : oy, s = (sideways ? dx : dy) < 0 ? -1 : 1, k = sideways ? 'x' : 'y';
  a.goal[k] -= s * d * share;
  b.goal[k] += s * d * (1 - share);
  return true;
}

/* whether a line between two points passes over a body, tried at a few points along it */
function crosses(b, x0, y0, x1, y1) {
  for (let t = 0.1; t < 0.95; t += 0.1) if (Math.abs(wrapX(x0 + (x1 - x0) * t - b.goal.x)) < b.hw + 4 && Math.abs(wrapY(y0 + (y1 - y0) * t - b.goal.y)) < b.hh) return true;
  return false;
}

/* A free place near a body for a word that is not on the map. `taken` are the directions already used by its other
   lines; `view` is the middle of what the screen shows and half its size. */
export function freePlace(from, hw, hh, bodies, taken, view, room) {
  let best = null, least = Infinity;
  for (const r of [120, 160, 200, 245, 295, 350]) for (let k = 0; k < 28; k++) {
    const angle = (k / 28) * Math.PI * 2, x = from.goal.x + Math.cos(angle) * r * 1.2, y = from.goal.y + Math.sin(angle) * r;
    let cost = r * 0.5;
    const over = (b, gx, gy) => Math.max(0, Math.min(b.hw + hw + gx - Math.abs(wrapX(x - b.goal.x)), b.hh + hh + gy - Math.abs(wrapY(y - b.goal.y))));
    if (over(from, room.x, room.y) > 0) continue;
    for (const b of bodies) if (b !== from) cost += over(b, 22, 16) * 12;
    for (const b of bodies) if (b !== from && crosses(b, from.goal.x, from.goal.y, x, y)) cost += 160;
    for (const t of taken) cost += Math.max(0, 0.75 - Math.abs(Math.atan2(Math.sin(angle - t), Math.cos(angle - t)))) * 420;
    cost += (Math.max(0, Math.abs(wrapX(x - view.x)) + hw - view.hw) + Math.max(0, Math.abs(wrapY(y - view.y)) + hh - view.hh)) * 6;
    if (cost < least) { least = cost; best = { x, y }; }
  }
  return best;
}
