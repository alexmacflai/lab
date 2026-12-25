/* The words of the map and what can happen to them: pointed at, taken apart, linked. */
import { WORDS } from './words.js';
import { scatter, settle, freePlace, wrapX, wrapY } from './field.js';
import { shape, between, width } from './type.js';
import { pointer, parted, near, floating, floated } from './drift.js';
import * as sound from './sound.js';

/* the size of the letters: of the most common word, of the least common, and of a word that is not on the map */
const LARGE = 112, SMALL = 18;
export const SIZE = 20;
/* how far to push for one step, the wait before the next, and the most lines of each kind */
export const PUSH = 80;
const REST = 130, MOST = 3;
/* the room between two linked words, for the line and its label */
const ROOM = { x: 128, y: 104 };

export const nodes = [];
/* words that are not on the map, shown for as long as a line leads to them */
export const ghosts = [];
export const state = { hover: null, view: null, wake() {}, still: false, show: false };
const byText = new Map();

export function build() {
  WORDS.forEach((word, i) => {
    /* The more common a word, the larger, and steeply so: a few are huge and most are small. The list runs from
       the most common down. On a narrow screen the huge ones are smaller, to fit across it. */
    const large = Math.min(LARGE, Math.max(56, state.view.w / state.view.z * 0.16));
    const size = Math.round(SMALL + (large - SMALL) * Math.exp(-i / 9));
    const n = { word, size, x: 0, y: 0, vx: 0, vy: 0, step: 0, at: 0, vat: 0, push: 0, pushed: 0, restUntil: 0, light: 0, notes: 0, letter: null, links: [], hh: size * 0.5, goal: {} };
    floating(n, i);
    nodes.push(n); byText.set(word.text, n);
  });
  measure();
  /* being similar or opposite goes both ways */
  for (const n of nodes) n.related = [];
  for (const kind of ['similar', 'opposite']) for (const n of nodes) for (const t of n.word[kind]) {
    const m = byText.get(t);
    for (const [a, b] of m ? [[n, m], [m, n]] : [[n, null]]) {
      if (!a.related.some(r => r.text === (b ? b.word.text : t))) a.related.push({ kind, text: b ? b.word.text : t, node: b });
    }
  }
  scatter(nodes, nodes.map(n => n.related.filter(r => r.node).map(r => r.node)), (a, b) => a.related.some(r => r.node === b) ? roomAt(state.view.z) : null);
  /* the words come up one after another, from the middle of the screen outwards */
  const now = performance.now();
  for (const n of nodes) { n.x = n.home.x; n.y = n.home.y; n.wait = now + 120 + Math.hypot(n.x - state.view.x, n.y - state.view.y) * 0.55; }
}

/* a word taken apart still fits across a narrow screen */
export function measure() {
  const widest = Math.max(200, state.view.w - 28) / state.view.z;
  for (const n of nodes) {
    n.shapes = n.word.steps.map(s => shape(n.word.text, s, n.size, widest));
    n.hw = n.shapes[n.step].width / 2;
  }
}
/* the letters as they stand now, part of the way from one step to the next */
export function letters(n) {
  const last = n.shapes.length - 1, i = Math.max(0, Math.min(last - 1, Math.floor(n.at)));
  return between(n.shapes[i], n.shapes[i + 1], n.at - i, n.letter ?? n.word.text.length / 2);
}

export const lit = n => n === state.hover;
export const linked = n => !!state.hover && state.hover.links.some(k => k.to === n);

/* ---- pointing ---- */
/* the word the pointer is on, or none. The one before it closes. */
export function point(n) {
  if (n === state.hover) return;
  const was = state.hover;
  state.hover = n;
  if (was) close(was);
  if (n) { n.anchor = { x: n.x, y: n.y }; sound.tick(); }
  arrange();
}
function close(n) {
  if (n.step) sound.step(0, false);
  n.anchor = null; n.step = 0; n.push = 0;
  for (const k of n.links) { k.leaving = true; if (!k.to.word) k.to.leaving = true; }
}
/* the letter under the pointer */
export function pick(n, letter) {
  const was = partAt(n);
  n.letter = letter;
  if (was && partAt(n) !== was && n.notes > 0.3) sound.tick();
  state.wake();
}
/* the part under the pointer, as the word is cut now. A whole word has none. */
export function partAt(n) {
  if (!n.step || n.letter === null) return null;
  return n.word.steps[n.step].parts.find(p => n.letter >= p.a && n.letter < p.b);
}
/* what there is to say about a part: the sound of a syllable, the meaning of a morpheme, nothing of a letter or
   of a stem made of several morphemes */
export function noteOf(n, part) {
  const name = n.word.steps[n.step].name;
  if (name === 'syllables') return part.note;
  if (name === 'letters') return '';
  return n.word.morphemes.find(m => m.a === part.a && m.b === part.b)?.note || '';
}

/* ---- taking apart ---- */
/* push a word towards its next step, or back. It gives a little, then goes over. */
export function push(n, amount) {
  const now = performance.now(), last = n.shapes.length - 1;
  n.pushed = now;
  state.wake();
  if (now < n.restUntil) return;
  n.push += amount;
  const way = Math.sign(n.push);
  if ((way > 0 && n.step === last) || (way < 0 && n.step === 0)) { n.push = way * Math.min(Math.abs(n.push), PUSH * 0.4); return; }
  if (Math.abs(n.push) >= PUSH) go(n, way);
}
function go(n, way) {
  n.step += way; n.push = 0; n.restUntil = performance.now() + REST;
  sound.step(n.step / (n.shapes.length - 1), way > 0);
  stay(n);
  arrange();
}
/* A word grows a great deal as it is taken apart. It grows around the letter under the pointer, so that the pointer
   stays on it, and is moved no further than it takes to keep the whole of it on screen. */
function stay(n) {
  const s = n.shapes[n.step], v = state.view.seen(), z = state.view.z, k = n.letter;
  const within = (d, room) => Math.min(Math.max(0, room), Math.max(-Math.max(0, room), d));
  let dx = wrapX(n.anchor.x - v.x);
  if (pointer.on && k !== null) dx = wrapX(pointer.x - v.x) - (s.x[k] + s.w[k] / 2);
  dx = within(dx, v.hw - s.width / 2);
  const dy = within(wrapY(n.anchor.y - v.y), v.hh - n.size * s.grow / 2 - 84 / z);
  n.anchor = { x: n.x + wrapX(v.x + dx - n.x), y: n.y + wrapY(v.y + dy - n.y) };
}

/* ---- the field around ---- */
/* labels keep their size on screen, so a map seen from further away needs more room for them */
const roomAt = z => ({ x: ROOM.x / Math.min(1, z), y: ROOM.y / Math.min(1, z) });
export function arrange() {
  const z = state.view?.z || 1;
  for (const n of nodes) {
    const s = n.shapes[n.step];
    n.hw = s.width / 2; n.hh = n.size * 0.5 * s.grow + (n.step ? 64 / z : 0);
    n.pinned = n === state.hover;
  }
  const n = state.hover;
  if (n) {
    if (!n.links.some(k => !k.leaving)) link(n);
    n.goal = { ...n.anchor };
    offMap(n, z);
  }
  const joined = (a, b) => [a, b].some(n => n.links && lit(n)) && ((a.links || []).some(k => k.to === b && !k.leaving) || (b.links || []).some(k => k.to === a && !k.leaving));
  const room = roomAt(z);
  settle([...nodes, ...ghosts.filter(g => !g.leaving)], (a, b) => joined(a, b) ? room : null);
  state.wake();
}
function link(n) {
  const on = n.related.filter(r => r.node), off = n.related.filter(r => !r.node), chosen = [];
  /* words already on the map come first */
  for (const r of [...on, ...off]) if (chosen.filter(c => c.kind === r.kind).length < MOST) chosen.push(r);
  for (const r of chosen) {
    let to = r.node;
    if (!to) {
      to = { text: r.text, hw: width(r.text, SIZE) / 2, hh: SIZE * 0.5, yields: true, light: 0, vx: 0, vy: 0, goal: {} };
      ghosts.push(to);
    }
    n.links.push({ kind: r.kind, to, grown: 0 });
  }
}
/* Related words that are not on the map are given a free place around the word, clear of its other lines. They
   are placed again whenever the word changes size, and appear where they are first put. */
function offMap(n, z) {
  const live = n.links.filter(k => !k.leaving), bodies = [...nodes], angles = [];
  for (const k of live) if (k.to.word) angles.push(Math.atan2(wrapY(k.to.goal.y - n.goal.y), wrapX(k.to.goal.x - n.goal.x)));
  for (const { to } of live) if (!to.word) {
    to.home = freePlace(n, to.hw, to.hh, bodies, angles, state.view.seen(), roomAt(z));
    to.goal = { ...to.home };
    if (to.x === undefined) { to.x = to.home.x; to.y = to.home.y; }
    angles.push(Math.atan2(to.home.y - n.goal.y, to.home.x - n.goal.x));
    bodies.push(to);
  }
}

/* ---- motion ---- */
let busy = false;
function spring(o, k, v, goal, stiff, damp, small, dt) {
  if (state.still) { busy ||= o[k] !== goal; o[k] = goal; o[v] = 0; return; }
  o[v] += ((goal - o[k]) * stiff - o[v] * damp) * dt;
  o[k] += o[v] * dt;
  if (Math.abs(goal - o[k]) < small && Math.abs(o[v]) < small * 10) { o[k] = goal; o[v] = 0; } else busy = true;
}
function fade(o, k, goal, rate, dt) {
  if (o[k] === goal) return;
  o[k] = state.still || Math.abs(goal - o[k]) < 0.004 ? goal : o[k] + (goal - o[k]) * (1 - Math.exp(-rate * dt));
  busy = true;
}
/* where a word wants to be: its place, and unless it is being read, afloat around it and out of the pointer's way */
function place(n, now) {
  if (lit(n) || state.still) return [n.goal.x, n.goal.y];
  const [fx, fy] = floated(n, now), [px, py] = parted(n.goal.x, n.goal.y, 15);
  return [n.goal.x + fx + px, n.goal.y + fy + py];
}
/* how bright a word is: all of it when read or linked, little while another is read and next to nothing while that
   one is taken apart, and otherwise more the nearer the pointer is */
function glow(n, now) {
  if (now < n.wait) return 0;
  if (state.hover) return lit(n) || linked(n) ? 1 : state.hover.step ? 0.07 : 0.22;
  return 0.6 + 0.4 * near(n.x, n.y);
}
/* one step of time for everything that moves; says whether anything still does */
export function move(dt) {
  const now = performance.now();
  busy = !state.still;
  fade(pointer, 'here', pointer.on ? 1 : 0, 6, dt);
  fade(pointer, 'gain', pointer.on && !state.hover ? 1 : 0, 7, dt);
  for (const n of nodes) {
    /* let go of part of the way, it goes over if it was about half way there, and otherwise falls back */
    if (n.push && now - n.pushed > 140) { if (Math.abs(n.push) > PUSH * 0.45) go(n, Math.sign(n.push)); else n.push = 0; }
    if (n.push) busy = true;
    const [x, y] = place(n, now);
    spring(n, 'x', 'vx', x, 210, 25, 0.05, dt);
    spring(n, 'y', 'vy', y, 210, 25, 0.05, dt);
    /* a word comes apart with some weight */
    spring(n, 'at', 'vat', n.step + (n.push / PUSH) * 0.22, 150, 23, 0.001, dt);
    fade(n, 'light', glow(n, now), state.hover ? 10 : 5, dt);
    fade(n, 'notes', lit(n) ? 1 : 0, lit(n) ? 16 : 22, dt);
    for (const k of n.links) fade(k, 'grown', k.leaving ? 0 : 1, k.leaving ? 22 : 9, dt);
    n.links = n.links.filter(k => !k.leaving || k.grown > 0);
  }
  for (const g of ghosts) {
    spring(g, 'x', 'vx', g.goal.x, 210, 25, 0.05, dt);
    spring(g, 'y', 'vy', g.goal.y, 210, 25, 0.05, dt);
    fade(g, 'light', g.leaving ? 0 : 1, g.leaving ? 22 : 7, dt);
  }
  for (let i = ghosts.length - 1; i >= 0; i--) if (ghosts[i].leaving && ghosts[i].light === 0) ghosts.splice(i, 1);
  return busy;
}
