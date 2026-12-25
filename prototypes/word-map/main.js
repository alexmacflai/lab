import { build, measure, move, state } from './nodes.js';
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

/* the words are measured in their own typeface, so it has to be here first; without it the map opens in the
   system's */
async function start() {
  const fonts = ['500 30px "Instrument Sans"', '400 15px "Instrument Sans"', '400 15px "Noto Sans"'].map(f => document.fonts.load(f, 'aˈəʊ'));
  await Promise.race([Promise.allSettled(fonts), new Promise(r => setTimeout(r, 2500))]);
  state.view = view;
  view.resize();
  build();
  state.still = calm.matches;
  calm.addEventListener('change', () => { state.still = calm.matches; });
  fit();
  addEventListener('resize', fit);
  listen(canvas);
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey) { debug.hidden = !debug.hidden; state.wake(); } });
}
start();
