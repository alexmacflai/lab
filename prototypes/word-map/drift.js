/* What keeps the map from standing still: every word floats a little around its place, and whatever is near the
   pointer gives way to it. */
import { wrapX, wrapY } from './field.js';

const REACH = 260;
/* where the pointer is, on screen and on the map. `here` is how present it is, from 0 to 1, and `gain` how much it
   moves things: nothing while a word is being read, so that the words around it keep still. */
export const pointer = { sx: 0, sy: 0, x: 0, y: 0, on: false, here: 0, gain: 0 };

/* How far something at a point of the map is moved away by the pointer: not at all right under it, most a third of
   the way out, and not at all beyond its reach. So a word gives way as the pointer comes near, and is back in its
   place by the time the pointer is on it. */
export function parted(x, y, most) {
  if (!pointer.gain) return [0, 0];
  const dx = wrapX(x - pointer.x), dy = wrapY(y - pointer.y), d = Math.hypot(dx, dy), s = d / REACH;
  if (s >= 1 || d < 0.01) return [0, 0];
  const f = most * 6.75 * s * (1 - s) ** 2 * pointer.gain / d;
  return [dx * f, dy * f];
}
/* how close a point is to the pointer, from 0 to 1 */
export function near(x, y) {
  if (!pointer.here) return 0;
  const s = Math.hypot(wrapX(x - pointer.x), wrapY(y - pointer.y)) / REACH;
  return s >= 1 ? 0 : (1 - s) ** 2 * pointer.here;
}
/* each word floats at its own slow pace */
export function floating(n, i) {
  n.pace = [0.42 + (i * 0.173) % 0.3, 0.36 + (i * 0.291) % 0.3]; n.phase = [i * 2.4, i * 1.7];
}
export function floated(n, now) {
  const t = now / 1000;
  return [Math.sin(t * n.pace[0] + n.phase[0]) * 5, Math.cos(t * n.pace[1] + n.phase[1]) * 4];
}
