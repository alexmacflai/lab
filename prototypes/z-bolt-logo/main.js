import { state, B, TURN, boltSvg } from './solid.js';
import { SPARKS, ARCS, spark, edgeSpark, burst, crawlArc, leader, edgeLeader, drawSparks } from './sparks.js';
import { mode, flash, box } from './modes.js';
import { slapHand } from './pointers.js';

/* The spin. `a` is the angle, `w` its speed. While the pointer is on the bolt, the speed eases to the hover speed, in
   the direction the pointer came in from, or the way it is already going. A flick of the pointer across the bolt is a
   slap: it sets the bolt spinning that way, harder the faster the flick, and the extra speed fades back to hover speed.
   Sparks fly from where it was hit, and with a mouse the pointer becomes a slapping hand.
   When the pointer is off the bolt, it is never stopped and restarted: from the speed it has, one curve carries it on
   in the same direction to a front-facing stop, far enough ahead that the braking suits the speed. */
const hit = document.getElementById('boltHit'), boltEl = document.getElementById('boltSvg');
function release(now) {
  const P = state.bolt, sp = Math.abs(B.w), dir = Math.sign(B.w) || B.dir, front = Math.round(B.a / TURN) * TURN;
  let T = front;
  if (sp > .8 || Math.abs(B.a - front) > 1) { const least = sp * (P.brake + sp * P.coast) / P.soft; T = dir > 0 ? Math.ceil((B.a + least) / TURN - 1e-9) * TURN : Math.floor((B.a - least) / TURN + 1e-9) * TURN; }
  const R = T - B.a, natural = sp > .01 ? P.soft * Math.abs(R) / sp : Infinity;
  const dur = Math.max(.3, Math.min(natural, Math.max(P.longest, (P.brake + sp * P.coast) * 1.5)));
  B.settle = { t0: now, a0: B.a, R, m0: B.w * dur, dur };
}
function step(now) {
  const P = state.bolt, dt = Math.max(0, Math.min(.25, (now - B.then) / 1000)); B.then = now;
  if (B.settle) {
    const S = B.settle, u = Math.min(1, (now - S.t0) / 1000 / S.dur), q = 3 * S.R - 2 * S.m0, c3 = S.m0 - 2 * S.R;
    B.a = S.a0 + S.m0 * u + q * u * u + c3 * u * u * u; B.w = (S.m0 + 2 * q * u + 3 * c3 * u * u) / S.dur;
    if (u >= 1) { B.a = 0; B.w = 0; B.settle = null; }
  } else if (B.held >= 0) {
    // Held down: it winds up from hover speed towards the fastest spin over the charge time.
    const level = Math.min(1, (now - B.held) / 1000 / P.charge), want = B.dir * (P.speed + (P.top - P.speed) * level) * TURN;
    B.w += (want - B.w) * (1 - Math.exp(-dt / .12)); B.a += B.w * dt;
    // Sparks come off the edge as it charges: few and short at first, many and longer by the time it is full.
    B.emit += P.sparks * (4 + 50 * level * level) * dt;
    while (B.emit >= 1) { B.emit--; edgeSpark(now, .25 + .45 * level); }
    // Static builds with it: arcs along the edge from the start, and short stabs outwards once it is half full.
    B.emitArc += P.arcs * (5 + 34 * level) * dt;
    while (B.emitArc >= 1) { B.emitArc--; if (level > .45 && Math.random() < .3) edgeLeader(now, 12 + 34 * level * Math.random(), 1); else crawlArc(now); }
  } else if (B.hover) {
    const want = B.dir * P.speed * TURN, over = Math.abs(B.w) > Math.abs(want) && Math.sign(B.w) === B.dir;
    B.w += (want - B.w) * (1 - Math.exp(-dt / (over ? P.drag : P.pickup))); B.a += B.w * dt;
  }
  const key = B.a + P.depth * 7 + P.line * 17;
  if (key !== B.drawn) { boltEl.innerHTML = boltSvg(B.a); B.drawn = key; }
  // Static left over from a strike: arcs on the edge, thinning out until it is gone.
  if (now < B.staticFrom + B.staticFor) {
    const left = 1 - (now - B.staticFrom) / B.staticFor;
    B.emitArc += P.arcs * 30 * left * left * dt;
    while (B.emitArc >= 1) { B.emitArc--; crawlArc(now); }
  }
  drawSparks(now);
}
hit.addEventListener('pointerenter', (e) => {
  const r = hit.getBoundingClientRect();
  if (Math.abs(B.w) > .5) B.dir = Math.sign(B.w); else B.dir = e.clientX < r.left + r.width / 2 ? 1 : -1;
  B.hover = true; B.settle = null;
});
hit.addEventListener('pointerleave', () => { B.hover = false; if (!B.settle && B.held < 0) release(performance.now()); });
// Where a pointer is on the bolt's drawing.
function spot(e) { const r = boltEl.getBoundingClientRect(); return [-110 + (e.clientX - r.left) / r.width * 220, -110 + (e.clientY - r.top) / r.height * 220]; }
// Sparks from where the bolt was hit, thrown the way `dir`.
function hitSparks(e, dir, count, reach) {
  const now = performance.now(), [sx, sy] = spot(e);
  for (let k = Math.round(count * state.bolt.sparks); k > 0; k--) spark(now, sx, sy, (dir > 0 ? 0 : Math.PI) + (Math.random() - .5) * 2.2, reach);
}
hit.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  e.preventDefault(); B.settle = null;
  const P = state.bolt, was = Math.sign(B.w) || B.dir || 1;
  B.dir = was;
  if (mode === 'charge') { B.held = performance.now(); return; }
  if (mode === 'slap') {
    // The way it is already going, as a flick that way would: sparks fly on ahead of the hand.
    B.w = was * Math.min(P.top * TURN, Math.max(P.click * TURN, Math.abs(B.w) + P.click * TURN * .5));
    hitSparks(e, was, 10, .8);
  } else {
    // Thrown the other way at the speed it had: sparks fly the way that part of the bolt was moving.
    B.w = -B.w; B.dir = -was; flash(P.spark); hitSparks(e, was, 18, 1);
    // A crack where it was hit: short lightning in every direction from that place, and a little static on the edge.
    const now = performance.now(), [sx, sy] = spot(e);
    for (let n = Math.round(6 * P.arcs), k = 0; k < n; k++) leader(now, sx, sy, (k + Math.random()) / n * TURN, k % 3 ? 22 + Math.random() * 30 : 50 + Math.random() * 40, k % 3 ? 1 : 2);
    B.staticFrom = now; B.staticFor = P.static * .35;
  }
  slapHand(B.dir);
  if (!B.hover) release(performance.now());
});
window.addEventListener('pointerup', () => {
  if (B.held < 0) return;
  const P = state.bolt, now = performance.now(), quick = now - B.held < 200, dir = Math.sign(B.w) || B.dir, level = Math.min(1, (now - B.held) / 1000 / P.charge);
  B.held = -1; B.emit = 0; B.emitArc = 0; B.dir = dir;
  if (quick) {
    // A click alone is no strike: a few sparks, a little static and a little more speed.
    burst(now, 10, .6); B.staticFrom = now; B.staticFor = P.static * .2;
    B.w = dir * Math.max(Math.abs(B.w), P.tap * TURN);
  } else {
    const power = .35 + .65 * level;
    burst(now, 14 + 40 * level, .6 + .6 * level);
    // Lightning out of the bolt, more of it and further the fuller the charge, then static left on the edge.
    for (let k = Math.round(P.arcs * (2 + 9 * power)); k > 0; k--) edgeLeader(now, P.reach * power * (.45 + Math.random() * .55), power > .5 ? 2 : 1);
    B.staticFrom = now; B.staticFor = P.static * power;
    // Charged past halfway, it flickers twice, as lightning does, and the page then changes between light and dark.
    if (power > .7) flash(P.flash, () => setTimeout(() => flash(P.flash * .5, () => document.documentElement.classList.toggle('dark')), 55)); else flash(P.flash);
  }
  if (!B.hover) release(performance.now());
});
window.addEventListener('pointercancel', () => { if (B.held >= 0) { B.held = -1; if (!B.hover) release(performance.now()); } });
// A slap: the pointer's path crosses the bolt, mostly sideways, having travelled far enough at speed in the last tenth
// of a second. Ordinary movement on to or across the bolt is slower than that and only hovers.
document.addEventListener('pointermove', (e) => {
  const P = state.bolt, now = e.timeStamp, cur = { x: e.clientX, y: e.clientY, t: now }, prev = B.trail[B.trail.length - 1];
  B.trail.push(cur); while (B.trail.length > 1 && now - B.trail[0].t > 100) B.trail.shift();
  if (!prev || now - B.slapAt < 250) return;
  const r = hit.getBoundingClientRect(), old = B.trail[0], span = (now - old.t) / 1000;
  const crosses = Math.min(prev.x, cur.x) <= r.right && Math.max(prev.x, cur.x) >= r.left && Math.max(prev.y, cur.y) >= r.top && Math.min(prev.y, cur.y) <= r.bottom;
  if (!crosses || span < .012) return;
  const dx = cur.x - old.x, dy = cur.y - old.y, vx = dx / span;
  // A finger covers less ground than a mouse, and less quickly: a swipe counts at a lower speed and distance.
  const ease = e.pointerType === 'touch' ? .35 : 1;
  if (Math.abs(vx) < P.slap * ease || Math.abs(dx) < P.travel * (ease < 1 ? .6 : 1) || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
  const dir = Math.sign(vx), kick = P.kick * TURN * Math.min(2.5, Math.abs(vx) / (P.slap * ease));
  // A swipe that began on the bolt is a slap, not the start of a charge.
  B.held = -1; B.emit = 0; B.emitArc = 0;
  B.w = dir * Math.min(P.top * TURN, Math.sign(B.w) === dir ? Math.max(kick, Math.abs(B.w) + kick * .5) : kick);
  B.dir = dir; B.slapAt = now; B.settle = null;
  hitSparks(e, dir, 10, .8); slapHand(dir);
  if (!B.hover) release(performance.now());
});
box.addEventListener('contextmenu', (e) => e.preventDefault());

// The debug view: D shows or hides the live values.
const debug = document.getElementById('debug');
document.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey && !e.altKey) debug.hidden = !debug.hidden; });
function showDebug() {
  if (debug.hidden) return;
  const turns = B.a / TURN;
  debug.textContent = `mode ${mode}\nangle ${(turns - Math.floor(turns)).toFixed(2)} turn\nspeed ${(B.w / TURN).toFixed(2)} turns/s\n${B.held >= 0 ? 'charging' : B.settle ? 'winding down' : B.hover ? 'hovered' : 'at rest'}\nsparks ${SPARKS.length}\narcs ${ARCS.length}`;
}
requestAnimationFrame(function frame(now) { step(now); showDebug(); requestAnimationFrame(frame); });
