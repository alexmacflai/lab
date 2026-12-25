/* Paints the map. Words live on the map and grow with its zoom; notes and lines keep one size on screen. */
import { nodes, ghosts, letters, lit, state, SIZE, FACE } from './nodes.js';
import { view } from './view.js';

const LIGHT = '244,244,242', ACCENT = '255,106,43';
/* from light to accent, by t */
const tint = t => { const a = ACCENT.split(','); return LIGHT.split(',').map((v, i) => Math.round(+v + (a[i] - v) * t)).join(); };
const NOTE = 15, LABEL = 13, SOUNDS = '"Noto Sans", sans-serif';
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

const onScreen = (x, y, hw) => x + hw > -40 && x - hw < view.w + 40 && y > -60 && y < view.h + 60;

/* in syllables the lit piece is the syllable, everywhere else the morpheme */
const bySound = n => n.word.steps[n.step].name === 'syllables';

function word(n) {
  const [x, y] = view.screen(n.x, n.y), l = letters(n), z = view.z, px = SIZE * l.grow * z, base = y + px * 0.34;
  if (!onScreen(x, y, l.width * z / 2)) return;
  c.font = `500 ${px}px ${FACE}`; c.textAlign = 'left';
  const own = n.notes > 0.01 && n.piece ? bySound(n) ? n.word.syllables[n.piece.s] : n.word.morphemes[n.piece.m] : null;
  /* a whole word at rest is one piece of text, which is quicker and keeps its kerning */
  if (n.at === 0 && !own) { c.fillStyle = `rgba(${LIGHT},${n.light})`; c.fillText(n.word.text, x + l.x[0] * z, base); return; }
  [...n.word.text].forEach((ch, i) => {
    const at = x + l.x[i] * z, mine = own && i >= own.a && i < own.b;
    c.fillStyle = `rgba(${mine ? tint(n.notes) : LIGHT},${n.light})`;
    c.fillText(ch, at, base);
  });
  if (n.piece && n.notes > 0.01) notes(n, l, x, base, px);
}

/* the meaning of the piece below the word, the sound of the syllable above it, each under or over its own letters */
function notes(n, l, x, base, px) {
  const z = view.z, m = n.word.morphemes[n.piece.m], s = n.word.syllables[n.piece.s];
  const span = p => [x + l.x[p.a] * z, x + (l.x[p.b - 1] + l.w[p.b - 1]) * z];
  const below = base + px * 0.24 + 5, above = base - px * 0.76 - 5;
  c.lineWidth = 1; c.textAlign = 'center';
  const [ma, mb] = span(m), [sa, sb] = span(s);
  const marked = `rgba(${ACCENT},${n.notes})`, plain = `rgba(${LIGHT},${n.notes * 0.55})`;
  rule(ma, mb, below, bySound(n) ? plain : marked);
  rule(sa, sb, above, bySound(n) ? marked : plain);
  c.font = `400 ${NOTE}px ${FACE}`; c.fillStyle = `rgba(${LIGHT},${n.notes})`;
  c.fillText(m.note, inside(m.note, (ma + mb) / 2), below + 20);
  c.font = `400 ${NOTE}px ${SOUNDS}`; c.fillStyle = `rgba(${LIGHT},${n.notes * 0.75})`;
  c.fillText(s.note, inside(s.note, (sa + sb) / 2), above - 9);
}
function rule(a, b, y, colour) {
  c.strokeStyle = colour;
  c.beginPath(); c.moveTo(a + 1, Math.round(y) + 0.5); c.lineTo(b - 1, Math.round(y) + 0.5); c.stroke();
}
/* keep a note on the screen when its word is near the edge */
const inside = (text, x) => { const w = c.measureText(text).width / 2 + 12; return Math.min(view.w - w, Math.max(w, x)); };

function ghost(g) {
  const [x, y] = view.screen(g.x, g.y), px = SIZE * 0.8 * view.z;
  c.font = `500 ${px}px ${FACE}`; c.textAlign = 'center'; c.fillStyle = `rgba(${LIGHT},${g.light * 0.5})`;
  c.fillText(g.text, x, y + px * 0.34);
}

/* where a line from the middle of a box leaves it */
function edge(hw, hh, dx, dy) { return Math.min(hw / Math.max(1e-6, Math.abs(dx)), hh / Math.max(1e-6, Math.abs(dy))); }

function line(n, k) {
  const z = view.z, [ax, ay] = view.screen(n.x, n.y), [bx, by] = view.screen(k.to.x, k.to.y), far = Math.hypot(bx - ax, by - ay);
  if (far < 1) return;
  const dx = (bx - ax) / far, dy = (by - ay) / far, own = letters(n), other = k.to.word ? letters(k.to).width / 2 : k.to.hw;
  /* it starts clear of the notes above and below the word */
  const from = edge(own.width * z / 2 + 12, SIZE * own.grow * z * 0.5 + 34, dx, dy), end = far - edge(other * z + 10, SIZE * z * 0.5 + 6, dx, dy);
  if (end - from < 6) return;
  c.font = `400 ${LABEL}px ${FACE}`;
  const wide = c.measureText(k.kind).width, half = edge(wide / 2 + 7, LABEL * 0.5 + 6, dx, dy);
  const mid = Math.min(from + half + 14, (from + end) / 2), tip = from + (end - from) * k.grown;
  c.strokeStyle = `rgba(${LIGHT},${0.9 * k.grown})`; c.lineWidth = 1;
  c.beginPath();
  for (const [a, b] of [[from, Math.min(tip, mid - half)], [mid + half, tip]]) if (b > a) { c.moveTo(ax + dx * a, ay + dy * a); c.lineTo(ax + dx * b, ay + dy * b); }
  c.stroke();
  c.textAlign = 'center'; c.fillStyle = `rgba(${LIGHT},${k.grown})`;
  c.fillText(k.kind, ax + dx * mid, ay + dy * mid + LABEL * 0.34);
}

export function report(fps) {
  const n = state.hover || state.held, r = v => v.toFixed(2);
  return [`${fps} frames a second`, `map ${r(view.x)}, ${r(view.y)} at ${r(view.z)}`,
    n ? `${n.word.text}: ${n.word.steps[n.step].name}, at ${r(n.at)}, push ${r(n.push)}` : 'no word',
    `${nodes.filter(b => Math.hypot(b.goal.x - b.home.x, b.goal.y - b.home.y) > 1).length} words out of place`].join('\n');
}
