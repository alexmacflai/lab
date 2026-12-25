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

/* The page opens under a veil that says how to use it. The click that lifts it also lets the browser play sound.
   Then the map shows what it does: the word in the middle comes apart, stands a moment and closes. A press, a
   scroll, a key or a real move of the pointer calls that off; the small move a click leaves behind does not. */
function opening(word) {
  const timers = [], events = ['pointermove', 'pointerdown', 'wheel', 'keydown'];
  let from = null;
  const later = (ms, f) => timers.push(setTimeout(f, ms));
  const off = e => {
    if (e?.type === 'pointermove') { from ||= e; if (Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) < 30) return; }
    timers.forEach(clearTimeout); state.show = false;
    for (const name of events) removeEventListener(name, off, true);
  };
  state.show = true;
  later(500, () => { point(word); pick(word, 7); });
  later(1100, () => push(word, PUSH));
  later(1750, () => push(word, PUSH));
  later(4200, () => { if (state.hover === word) point(null); off(); });
  for (const name of events) addEventListener(name, off, { capture: true, passive: true });
}
function veil(word) {
  const intro = document.getElementById('intro');
  intro.addEventListener('click', () => { intro.remove(); if (!state.still) opening(word); state.wake(); });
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
  const first = nodes.find(n => n.word.text === 'international');
  view.x = first.home.x; view.y = first.home.y;
  veil(first);
  fit();
  addEventListener('resize', fit);
  listen(canvas);
  addEventListener('keydown', e => { if (e.key?.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey) { debug.hidden = !debug.hidden; state.wake(); } });
}
start();
