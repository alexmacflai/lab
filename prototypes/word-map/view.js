/* The part of the map on screen, and moving it. x and y are the middle of the screen on the map, z the zoom. */
import { nodes } from './nodes.js';

export const view = {
  x: 0, y: 0, z: 1, w: 0, h: 0, vx: 0, vy: 0, to: null, dragging: false,
  resize() {
    const first = !this.w;
    this.w = innerWidth; this.h = innerHeight;
    if (first) this.z = Math.min(1.3, Math.max(0.82, this.w / 1440));
  },
  screen(x, y) { return [(x - this.x) * this.z + this.w / 2, (y - this.y) * this.z + this.h / 2]; },
  map(sx, sy) { return [(sx - this.w / 2) / this.z + this.x, (sy - this.h / 2) / this.z + this.y]; },
  seen() {
    const c = this.to || this, a = this.w / 2 / this.z - 14 / this.z, b = this.h / 2 / this.z - 14 / this.z;
    return { x0: c.x - a, x1: c.x + a, y0: c.y - b, y1: c.y + b };
  },
  pan(dx, dy) { this.to = null; this.x -= dx / this.z; this.y -= dy / this.z; this.keep(); },
  /* zoom the map, keeping the point under the pointer where it is */
  zoom(by, sx, sy) {
    const [mx, my] = this.map(sx, sy);
    this.z = Math.min(2.4, Math.max(0.45, this.z * by));
    this.x = mx - (sx - this.w / 2) / this.z; this.y = my - (sy - this.h / 2) / this.z;
    this.keep();
  },
  glide(x, y) { this.to = { x, y }; this.vx = this.vy = 0; },
  /* the middle of the screen never leaves the field of words */
  keep() {
    const far = Math.max(...nodes.map(n => n.home.x)), low = Math.max(...nodes.map(n => n.home.y));
    this.x = Math.min(far, Math.max(-far, this.x)); this.y = Math.min(low, Math.max(-low, this.y));
  },
  move(dt, still) {
    if (this.to) {
      const t = still ? 1 : 1 - Math.exp(-9 * dt);
      this.x += (this.to.x - this.x) * t; this.y += (this.to.y - this.y) * t;
      if (Math.hypot(this.to.x - this.x, this.to.y - this.y) < 0.2) this.to = null;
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
