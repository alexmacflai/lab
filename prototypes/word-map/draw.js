/* Paints the map. Words live on the map and grow with its zoom; captions and lines keep one size on screen. */
import { nodes, ghosts, letters, lit, partAt, noteOf, state, SIZE } from './nodes.js';
import { wrapX, wrapY } from './field.js';
import { face, CAPTION } from './type.js';
import { view } from './view.js';

/* the light colour, and the accent, which is only ever on the part of a word the pointer is on */
const LIGHT = '244,244,242', ACCENT = '255,106,43';
const tint = t => { const a = ACCENT.split(','); return LIGHT.split(',').map((v, i) => Math.round(+v + (a[i] - v) * t)).join(); };
const light = a => `rgba(${LIGHT},${a})`;
/* captions under a word: the gap between their lines, and how far the first is from the word */
const ROW = 18, FIRST = 21;
let c = null;

export function size(canvas) {
  const d = Math.min(3, devicePixelRatio || 1);
  canvas.width = Math.round(view.w * d); canvas.height = Math.round(view.h * d);
  c = canvas.getContext('2d');
  c.setTransform(d, 0, 0, d, 0, 0);
  c.textBaseline = 'alphabetic';
}

export function draw() {
  c.clearRect(0, 0, view.w, view.h);
  for (const n of nodes) for (const k of n.links) line(n, k);
  for (const g of ghosts) ghost(g);
  for (const n of nodes) if (!lit(n)) word(n);
  for (const n of nodes) if (lit(n)) word(n);
}

function word(n) {
  const l = letters(n), z = view.z, px = n.size * l.grow * z, part = n.notes > 0.01 ? partAt(n) : null;
  for (const [x, y] of view.copies(n.x, n.y, l.width * z / 2 + 40, px + 90)) {
    const base = y + px * 0.34;
    c.font = `500 ${px}px ${face(l.wdth)}`; c.textAlign = 'left';
    /* a whole word at rest is one piece of text, which is quicker and keeps its kerning */
    if (n.at === 0) { c.fillStyle = light(n.light); c.fillText(n.word.text, x + l.x[0] * z, base); }
    else [...n.word.text].forEach((ch, i) => {
      c.fillStyle = `rgba(${part && i >= part.a && i < part.b ? tint(n.notes) : LIGHT},${n.light})`;
      c.fillText(ch, x + l.x[i] * z, base);
    });
    if (n.notes > 0.01) { gauge(n, x + l.x[0] * z, base - px * 0.78 - 9); specimen(n, l, part, x, base + px * 0.25 + 4); }
  }
}

/* Above the word being read, from its left edge: one mark for each step it can be taken apart to, a taller one for
   the step it is at, and the name of that step. */
function gauge(n, left, y) {
  const steps = n.word.steps, gap = 6, x = Math.round(left) + 1;
  c.fillStyle = light(n.notes * 0.35);
  steps.forEach((_, i) => c.fillRect(x + i * gap, y - 5, 1, 5));
  c.fillStyle = light(n.notes);
  c.fillRect(x + Math.max(0, Math.min(steps.length - 1, n.at)) * gap, y - 9, 1, 9);
  c.font = CAPTION; c.textAlign = 'left'; c.fillStyle = light(n.notes * 0.6);
  c.fillText(steps[n.step].name, x + (steps.length - 1) * gap + 9, y);
}

/* Under a word taken apart, as on a type specimen: a rule under each part and, hanging from the rule's left end,
   what there is to say about the part. A caption that would run into the next one hangs a line lower. The part the
   pointer is on is in full light, the rest are quieter. */
function specimen(n, l, on, x, y) {
  const step = n.word.steps[n.step], z = view.z, ends = [];
  if (step.name === 'word' || step.name === 'letters') return;
  /* captions are only there once the word has arrived at the step */
  const there = n.notes * Math.max(0, 1 - Math.abs(n.at - n.step) * 3);
  if (there <= 0.01) return;
  c.font = CAPTION; c.textAlign = 'left'; c.lineWidth = 1;
  for (const p of step.parts) {
    const a = Math.round(x + l.x[p.a] * z), b = x + (l.x[p.b - 1] + l.w[p.b - 1]) * z, text = noteOf(n, p), strong = p === on ? 1 : 0.5;
    c.fillStyle = light(there * (p === on ? 1 : 0.3));
    c.fillRect(a, Math.round(y), b - a, 1);
    if (!text) continue;
    let row = 0;
    while (ends[row] !== undefined && a < ends[row] + 14) row++;
    ends[row] = a + c.measureText(text).width;
    const base = y + FIRST + row * ROW;
    c.fillRect(a, Math.round(y), 1, base - y - 12);
    c.fillStyle = light(there * strong);
    c.fillText(text, a, base);
  }
}

function ghost(g) {
  const px = SIZE * view.z;
  c.font = `500 ${px}px ${face(75)}`; c.textAlign = 'center'; c.fillStyle = light(g.light * 0.5);
  for (const [x, y] of view.copies(g.x, g.y, g.hw * view.z + 20, 40)) c.fillText(g.text, x, y + px * 0.34);
}

/* where a line from the middle of a box leaves it */
function edge(hw, hh, dx, dy) { return Math.min(hw / Math.max(1e-6, Math.abs(dx)), hh / Math.max(1e-6, Math.abs(dy))); }

function line(n, k) {
  const reach = 900 * view.z;
  for (const [ax, ay] of view.copies(n.x, n.y, reach, reach)) lineFrom(n, k, ax, ay);
}
/* A line grows from the word being read to a related one, with its kind written near the start. To a similar word
   it is whole and ends in a point; to an opposite one it is broken and ends in a ring. */
function lineFrom(n, k, ax, ay) {
  const z = view.z, bx = ax + wrapX(k.to.x - n.x) * z, by = ay + wrapY(k.to.y - n.y) * z, far = Math.hypot(bx - ax, by - ay);
  if (far < 1) return;
  const dx = (bx - ax) / far, dy = (by - ay) / far, own = letters(n), other = k.to.word ? letters(k.to).width / 2 : k.to.hw;
  /* it starts clear of the captions under the word, and as far above it, so that the lines look even */
  const clear = n.size * own.grow * z * 0.5 + (n.step ? FIRST + ROW * 2 + 14 : 30);
  const from = edge(own.width * z / 2 + 14, clear, dx, dy), end = far - edge(other * z + 14, (k.to.size || SIZE) * z * 0.5 + 10, dx, dy);
  if (end - from < 6) return;
  c.font = CAPTION;
  const wide = c.measureText(k.kind).width, half = edge(wide / 2 + 7, 13, dx, dy);
  const mid = Math.min(from + half + 14, (from + end) / 2), tip = from + (end - from) * k.grown, at = d => [ax + dx * d, ay + dy * d];
  c.strokeStyle = light(0.9 * k.grown); c.lineWidth = 1;
  c.setLineDash(k.kind === 'opposite' ? [2, 5] : []);
  c.beginPath();
  for (const [a, b] of [[from, Math.min(tip, mid - half)], [mid + half, tip]]) if (b > a) { c.moveTo(...at(a)); c.lineTo(...at(b)); }
  c.stroke();
  c.setLineDash([]);
  c.textAlign = 'center'; c.fillStyle = light(k.grown);
  c.fillText(k.kind, ax + dx * mid, ay + dy * mid + 4.5);
  if (k.grown < 0.98) return;
  c.beginPath(); c.arc(...at(end + 3), k.kind === 'opposite' ? 3 : 2, 0, Math.PI * 2);
  if (k.kind === 'opposite') c.stroke(); else c.fill();
}

export function report(fps) {
  const n = state.hover, r = v => v.toFixed(2);
  return [`${fps} frames a second`, `map ${r(view.x)}, ${r(view.y)} at ${r(view.z)}`,
    n ? `${n.word.text}: ${n.word.steps[n.step].name}, at ${r(n.at)}, push ${r(n.push)}` : 'no word',
    `${nodes.filter(b => Math.hypot(b.goal.x - b.home.x, b.goal.y - b.home.y) > 1).length} words out of place`].join('\n');
}
