/* The words of the map and what can happen to them: pointed at, taken apart, linked. */
import { WORDS } from './words.js';
import { scatter, settle, freePlace } from './field.js';
import { pointer, parted, near, floating, floated } from './drift.js';
import * as sound from './sound.js';

/* the size of the letters: of the most common word, of the least, and of a word that is not on the map */
const LARGE = 40, SMALL = 23;
export const SIZE = 24, FACE = '"Instrument Sans", sans-serif';
/* the space opened at a cut and the size of the word at each step, as parts of the letter size and of the whole */
const OPEN = { word: 0, stem: 0.62, morphemes: 0.56, syllables: 0.46, letters: 0.34 };
const GROW = { word: 1, stem: 1.14, morphemes: 1.28, syllables: 1.42, letters: 1.58 };
/* how far to push for one step, the wait before the next, and the most lines of each kind */
export const PUSH = 80;
const REST = 130, MOST = 3;
/* the room between two linked words, for the line and its label */
const ROOM = { x: 128, y: 104 };

export const nodes = [];
/* words that are not on the map, shown for as long as a line leads to them */
export const ghosts = [];
export const state = { hover: null, view: null, wake() {}, still: false };
const byText = new Map(), pen = document.createElement('canvas').getContext('2d');

export function build() {
  WORDS.forEach((word, i) => {
    /* the more common a word, the larger: the list runs from the most common down */
    const size = Math.round(LARGE - (LARGE - SMALL) * (i / (WORDS.length - 1)) ** 0.55);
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
  scatter(nodes, nodes.map(n => n.related.filter(r => r.node).map(r => nodes.indexOf(r.node))), (a, b) => a.related.some(r => r.node === b) ? roomAt(state.view.z) : null);
  /* the words come up one after another, from the middle of the screen outwards */
  const now = performance.now();
  for (const n of nodes) { n.x = n.home.x; n.y = n.home.y; n.wait = now + 120 + Math.hypot(n.x - state.view.x, n.y - state.view.y) * 0.55; }
}

/* a word taken apart still fits across a narrow screen */
export function measure() {
  const widest = Math.max(200, state.view.w - 28) / state.view.z;
  for (const n of nodes) {
    pen.font = `500 ${n.size}px ${FACE}`;
    n.shapes = n.word.steps.map(s => shape(n.word.text, s, widest, n.size));
    n.hw = n.shapes[n.step].width / 2;
  }
}
/* where each letter stands at one step, from the middle of the word, at the size of that step */
function shape(text, step, widest, size) {
  const cuts = new Set(step.parts.map(p => p.a));
  let shift = 0;
  const x = [...text].map((_, i) => {
    if (i && cuts.has(i)) shift += OPEN[step.name] * size;
    return pen.measureText(text.slice(0, i + 1)).width - pen.measureText(text[i]).width + shift;
  });
  const whole = pen.measureText(text).width + shift, grow = Math.min(GROW[step.name], widest / whole), width = whole * grow;
  return { x: x.map(v => v * grow - width / 2), width, grow, w: [...text].map(c => pen.measureText(c).width * grow) };
}
/* the letters as they stand now, part of the way from one step to the next */
export function letters(n) {
  const last = n.shapes.length - 1, i = Math.max(0, Math.min(last - 1, Math.floor(n.at))), t = n.at - i, a = n.shapes[i], b = n.shapes[i + 1];
  const mix = (p, q) => p + (q - p) * t;
  return { x: a.x.map((v, k) => mix(v, b.x[k])), w: a.w.map((v, k) => mix(v, b.w[k])), grow: mix(a.grow, b.grow), width: mix(a.width, b.width) };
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
  arrange();
}

/* ---- the field around ---- */
/* labels keep their size on screen, so a map seen from further away needs more room for them */
const roomAt = z => ({ x: ROOM.x / Math.min(1, z), y: ROOM.y / Math.min(1, z) });
export function arrange() {
  const z = state.view?.z || 1;
  for (const n of nodes) {
    const s = n.shapes[n.step];
    n.hw = s.width / 2; n.hh = n.size * 0.5 * s.grow + (n.step ? 30 / z : 0);
    n.pinned = n === state.hover;
  }
  const n = state.hover;
  if (n && !n.links.some(k => !k.leaving)) link(n, z);
  const near = (a, b) => [a, b].some(n => n.links && lit(n)) && ((a.links || []).some(k => k.to === b && !k.leaving) || (b.links || []).some(k => k.to === a && !k.leaving));
  const room = roomAt(z);
  settle([...nodes, ...ghosts.filter(g => !g.leaving)], (a, b) => near(a, b) ? room : null);
  state.wake();
}
function link(n, z) {
  const on = n.related.filter(r => r.node), off = n.related.filter(r => !r.node), chosen = [];
  /* words already on the map come first */
  for (const r of [...on, ...off]) if (chosen.filter(c => c.kind === r.kind).length < MOST) chosen.push(r);
  pen.font = `500 ${SIZE}px ${FACE}`;
  const angles = [], bodies = [...nodes, ...ghosts.filter(g => !g.leaving)];
  for (const r of chosen) {
    let to = r.node;
    if (!to) {
      to = { text: r.text, hw: pen.measureText(r.text).width / 2, hh: SIZE * 0.5, yields: true, light: 0, vx: 0, vy: 0, goal: {} };
      to.home = freePlace(n, to.hw, to.hh, bodies, angles, state.view.seen(), roomAt(z));
      to.goal = { ...to.home }; to.x = to.home.x; to.y = to.home.y;
      ghosts.push(to); bodies.push(to);
    }
    angles.push(Math.atan2(to.goal.y - n.goal.y, to.goal.x - n.goal.x));
    n.links.push({ kind: r.kind, to, grown: 0 });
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
/* how bright a word is: all of it when read or linked, little while another is read, and otherwise more the nearer
   the pointer is */
function glow(n, now) {
  if (now < n.wait) return 0;
  if (state.hover) return lit(n) || linked(n) ? 1 : 0.2;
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
    spring(n, 'at', 'vat', n.step + (n.push / PUSH) * 0.28, 300, 27, 0.001, dt);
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
