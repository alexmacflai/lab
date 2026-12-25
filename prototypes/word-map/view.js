/* The part of the map on screen, and moving it. x and y are the middle of the screen on the map, z the zoom. */
import { period, wrapX, wrapY } from './field.js';

export const view = {
  x: 0, y: 0, z: 1, w: 0, h: 0, vx: 0, vy: 0, to: null, dragging: false,
  resize() {
    const first = !this.w;
    this.w = innerWidth; this.h = innerHeight;
    if (first) this.z = Math.min(1.3, Math.max(0.82, this.w / 1440));
    this.z = Math.max(this.z, this.least());
  },
  /* zoomed out no further than one whole field, so that a word is not on screen twice */
  least() { return Math.max(0.45, this.w / period.x, this.h / period.y); },
  /* where a point of the map is on screen: the nearest of its copies */
  screen(x, y) { return [wrapX(x - this.x) * this.z + this.w / 2, wrapY(y - this.y) * this.z + this.h / 2]; },
  /* every copy of a point that is on screen, or within mx and my of it */
  copies(x, y, mx, my) {
    const [sx, sy] = this.screen(x, y), px = period.x * this.z, py = period.y * this.z, out = [];
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
      const a = sx + i * px, b = sy + j * py;
      if (a + mx > 0 && a - mx < this.w && b + my > 0 && b - my < this.h) out.push([a, b]);
    }
    return out;
  },
  map(sx, sy) { return [(sx - this.w / 2) / this.z + this.x, (sy - this.h / 2) / this.z + this.y]; },
  seen() {
    const c = this.to || this;
    return { x: c.x, y: c.y, hw: (this.w / 2 - 14) / this.z, hh: (this.h / 2 - 14) / this.z };
  },
  pan(dx, dy) { this.to = null; this.x -= dx / this.z; this.y -= dy / this.z; this.keep(); },
  /* zoom the map, keeping the point under the pointer where it is */
  zoom(by, sx, sy) {
    const [mx, my] = this.map(sx, sy);
    this.z = Math.min(2.4, Math.max(this.least(), this.z * by));
    this.x = mx - (sx - this.w / 2) / this.z; this.y = my - (sy - this.h / 2) / this.z;
    this.keep();
  },
  /* to the nearest copy of a point */
  glide(x, y) { this.to = { x: this.x + wrapX(x - this.x), y: this.y + wrapY(y - this.y) }; this.vx = this.vy = 0; },
  /* the field repeats, so the numbers are kept small by stepping back a whole field: nothing on screen changes */
  keep() {
    const sx = this.x - wrapX(this.x), sy = this.y - wrapY(this.y);
    this.x -= sx; this.y -= sy;
    if (this.to) { this.to.x -= sx; this.to.y -= sy; }
  },
  move(dt, still) {
    if (this.to) {
      const t = still ? 1 : 1 - Math.exp(-9 * dt);
      this.x += (this.to.x - this.x) * t; this.y += (this.to.y - this.y) * t;
      if (Math.hypot(this.to.x - this.x, this.to.y - this.y) < 0.2) this.to = null;
      this.keep();
      return true;
    }
    if (this.dragging || still || Math.hypot(this.vx, this.vy) < 6) { this.vx = this.vy = 0; return false; }
    this.x -= this.vx * dt / this.z; this.y -= this.vy * dt / this.z;
    const slow = Math.exp(-4.5 * dt);
    this.vx *= slow; this.vy *= slow;
    this.keep();
    return true;
  }
};
