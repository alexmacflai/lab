/* Mouse, trackpad, touch and keys, turned into what the map does. */
import { nodes, letters, state, point, pick, push, PUSH } from './nodes.js';
import { pointer } from './drift.js';
import { view } from './view.js';
import { wrapX, wrapY } from './field.js';

const CLICK = 5, down = new Map();
let canvas, press = null, pinch = null, wheel = null;

/* the word at a point on screen. The word being read has a wider reach, so that it is not lost by a hair. */
function wordAt(sx, sy, reach = 8) {
  let best = null, least = Infinity;
  const [x, y] = view.map(sx, sy);
  for (const n of nodes) {
    const l = letters(n), more = (n === state.hover ? reach + 10 : reach) / view.z;
    const ox = Math.abs(wrapX(x - n.x)) - l.width / 2 - more, oy = Math.abs(wrapY(y - n.y)) - n.size * l.grow * 0.55 - more, d = Math.max(ox, oy);
    if (d < 0 && d < least) { least = d; best = n; }
  }
  return best;
}
function pickAt(n, sx) {
  const l = letters(n), x = wrapX(view.map(sx, 0)[0] - n.x);
  let i = 0;
  while (i < l.x.length - 1 && x > (l.x[i] + l.w[i] + l.x[i + 1]) / 2) i++;
  pick(n, i);
}
function look(sx, sy) {
  const n = wordAt(sx, sy);
  if (n) pickAt(n, sx);
  point(n);
}

function pressed(e) {
  canvas.setPointerCapture(e.pointerId);
  down.set(e.pointerId, { x: e.clientX, y: e.clientY });
  view.vx = view.vy = 0;
  if (down.size === 1) press = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: false };
  if (down.size === 2) startPinch();
}
function moved(e) {
  const p = down.get(e.pointerId);
  if (e.pointerType !== 'touch') { pointer.sx = e.clientX; pointer.sy = e.clientY; pointer.on = true; state.wake(); }
  if (!p) { if (e.pointerType !== 'touch' && !state.show) look(e.clientX, e.clientY); return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  if (pinch) { if (down.size === 2) movePinch(); return; }
  if (!press) return;
  if (!press.moved && Math.hypot(p.x - press.x, p.y - press.y) < CLICK) return;
  /* the first move past the threshold carries the whole distance, so the map stays under the pointer */
  const [ux, uy] = press.moved ? [dx, dy] : [p.x - press.x, p.y - press.y], dt = Math.max(4, e.timeStamp - press.t) / 1000;
  press.moved = view.dragging = true; press.t = e.timeStamp;
  canvas.classList.add('drag');
  view.pan(ux, uy);
  view.vx += (ux / dt - view.vx) * 0.4; view.vy += (uy / dt - view.vy) * 0.4;
  state.wake();
}
function lifted(e) {
  if (!down.delete(e.pointerId)) return;
  if (pinch) { if (!down.size) pinch = null; press = null; return; }
  const was = press;
  press = null; view.dragging = false;
  canvas.classList.remove('drag');
  if (!was) return;
  if (was.moved) { if (e.timeStamp - was.t > 60) view.vx = view.vy = 0; state.wake(); }
  if (e.pointerType !== 'touch') look(e.clientX, e.clientY);
  else if (!was.moved && e.type === 'pointerup') tap(e);
}
/* a touch screen has no pointer to rest on a word, so a tap reads it, and a tap on the empty map lets it go */
function tap(e) {
  const n = wordAt(e.clientX, e.clientY, 14);
  if (n) { pickAt(n, e.clientX); if (n !== state.hover) view.glide(n.x, n.y); }
  point(n);
}

/* two fingers on a word take it apart; anywhere else they zoom the map */
function spread() {
  const [a, b] = [...down.values()];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) };
}
function startPinch() {
  const s = spread(), n = wordAt(s.x, s.y, 44) || [...down.values()].map(p => wordAt(p.x, p.y, 14)).find(Boolean) || null;
  view.dragging = false; press = null;
  canvas.classList.remove('drag');
  pinch = { ...s, node: n };
  if (n && n !== state.hover) { pickAt(n, s.x); view.glide(n.x, n.y); point(n); }
}
function movePinch() {
  const s = spread(), by = s.d / pinch.d;
  if (pinch.node) push(pinch.node, Math.log2(by) * 190);
  else { view.pan(s.x - pinch.x, s.y - pinch.y); view.zoom(by, s.x, s.y); state.wake(); }
  Object.assign(pinch, s);
}

/* One notch of a mouse wheel, as opposed to a trackpad's stream of small amounts. How far a notch scrolls differs
   by system, speed and page zoom, but browsers also report it as 120 units; a trackpad reports three times its own. */
const notch = e => !!e.wheelDeltaY && e.wheelDeltaY % 120 === 0 && Math.abs(e.wheelDeltaY + 3 * e.deltaY) > 1;

function wheeled(e) {
  e.preventDefault();
  if (down.size) return;
  /* with shift held, some browsers send the wheel sideways */
  const unit = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? 400 : 1, d = -(e.deltaY || e.deltaX) * unit;
  if (e.shiftKey) { zoomMap(Math.exp(d * 0.0022), e); return; }
  /* one turn of the wheel stays with the word it began on, even when the word shrinks from under the pointer */
  if (!wheel || e.timeStamp - wheel.t > 250) wheel = { node: wordAt(e.clientX, e.clientY) };
  wheel.t = e.timeStamp;
  /* a trackpad pinch arrives as a wheel with the control key, in much smaller amounts */
  if (wheel.node) { if (wheel.node !== state.hover) look(e.clientX, e.clientY); push(wheel.node, notch(e) ? Math.sign(d) * PUSH : e.ctrlKey ? d * 5 : d); }
  else if (e.ctrlKey) zoomMap(Math.exp(d * 0.01), e);
}
function zoomMap(by, e) { view.zoom(by, e.clientX, e.clientY); state.wake(); }

/* Safari on a Mac reports a trackpad pinch in its own way */
function gestures() {
  let last = 1, node = null;
  canvas.addEventListener('gesturestart', e => { e.preventDefault(); last = 1; node = wordAt(e.clientX, e.clientY); });
  canvas.addEventListener('gesturechange', e => {
    e.preventDefault();
    if (down.size) return;
    const by = e.scale / last;
    last = e.scale;
    if (node) push(node, Math.log2(by) * 190); else zoomMap(by, e);
  });
}

export function listen(el) {
  canvas = el;
  el.addEventListener('pointerdown', e => { if (e.button === 0) pressed(e); });
  el.addEventListener('pointermove', moved);
  el.addEventListener('pointerup', lifted);
  el.addEventListener('pointercancel', lifted);
  el.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && !down.size) { pointer.on = false; point(null); } });
  el.addEventListener('wheel', wheeled, { passive: false });
  gestures();
}
