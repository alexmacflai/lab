import { nodes, build, measure, move, point, pick, push, state, PUSH } from './nodes.js';
import { loadType } from './type.js';
import { view } from './view.js';
import { pointer } from './drift.js';
import { draw, size, report } from './draw.js';
import { listen } from './input.js';

const canvas = document.getElementById('map'), debug = document.getElementById('debug');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let running = false, last = 0, frames = 0, counted = 0, fps = 0;

function frame(now) {
  const dt = Math.min(0.032, (now - last) / 1000);
  last = now; frames++;
  if (now - counted > 500) { fps = Math.round(frames * 1000 / (now - counted)); frames = 0; counted = now; }
  if (pointer.on) [pointer.x, pointer.y] = view.map(pointer.sx, pointer.sy);
  /* two half steps keep the springs steady when a frame is late */
  const a = move(dt / 2), b = move(dt / 2), c = view.move(dt, state.still);
  draw();
  if (!debug.hidden) debug.textContent = report(fps);
  running = a || b || c || !debug.hidden;
  if (running) requestAnimationFrame(frame);
}
/* nothing is painted while nothing moves */
state.wake = () => {
  if (running) return;
  running = true; last = performance.now();
  requestAnimationFrame(frame);
};

function fit() { view.resize(); measure(); size(canvas); state.wake(); }

/* The page opens by showing what it does: once the words are up, one of them near the middle comes apart, stands
   a moment and closes. Anything the visitor does first calls it off. */
function opening() {
  const word = nodes.find(n => n.word.text === 'international'), timers = [];
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  later(1500, () => { point(word); pick(word, 7); });
  later(2100, () => push(word, PUSH));
  later(2750, () => push(word, PUSH));
  later(5200, () => { if (state.hover === word) point(null); });
  const off = () => timers.forEach(clearTimeout);
  for (const e of ['pointermove', 'pointerdown', 'wheel', 'keydown']) addEventListener(e, off, { once: true, capture: true, passive: true });
  return word;
}

/* the words are measured in their own typeface, so it has to be here first; without it the map opens in the
   system's */
async function start() {
  await Promise.race([Promise.all([loadType(), document.fonts.load('400 13px "Noto Sans"', 'ˈəʊ')]).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
  state.view = view;
  view.resize();
  build();
  state.still = calm.matches;
  calm.addEventListener('change', () => { state.still = calm.matches; });
  if (!state.still) { const first = opening(); view.x = first.home.x; view.y = first.home.y; first.wait = 0; }
  fit();
  addEventListener('resize', fit);
  listen(canvas);
  addEventListener('keydown', e => { if (e.key?.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey) { debug.hidden = !debug.hidden; state.wake(); } });
}
start();
