// A hanging string: verlet points joined by links that can go slack but not stretch.

const GRAVITY = 2400; // px/s²

export class Rope {
  constructor(count) {
    this.count = count;
    this.length = 80;
    this.points = [];
    this.prev = [];
  }

  reset(x, y) {
    const seg = this.length / (this.count - 1);
    this.points = Array.from({ length: this.count }, (_, i) => [x, y + i * seg]);
    this.prev = this.points.map((p) => [...p]);
  }

  get end() { return this.points[this.count - 1]; }

  // Advance by dt seconds from anchor (x, y). pin, when given, holds the free end there.
  step(x, y, dt, damping, pin) {
    const g = GRAVITY * dt * dt;
    for (let i = 1; i < this.count; i++) {
      const p = this.points[i];
      const o = this.prev[i];
      const vx = (p[0] - o[0]) * damping;
      const vy = (p[1] - o[1]) * damping;
      o[0] = p[0]; o[1] = p[1];
      p[0] += vx; p[1] += vy + g;
    }
    const seg = this.length / (this.count - 1);
    for (let k = 0; k < 14; k++) {
      this.points[0][0] = x; this.points[0][1] = y;
      if (pin) { this.end[0] = pin[0]; this.end[1] = pin[1]; }
      for (let i = 0; i < this.count - 1; i++) {
        const a = this.points[i];
        const b = this.points[i + 1];
        const dx = b[0] - a[0];
        const dy = b[1] - a[1];
        const d = Math.hypot(dx, dy) || 1e-6;
        if (d <= seg) continue;
        const f = (d - seg) / d;
        const wa = i === 0 ? 0 : 0.5;
        const wb = pin && i + 1 === this.count - 1 ? 0 : 1 - wa;
        const s = wa + wb || 1;
        a[0] += dx * f * (wa / s); a[1] += dy * f * (wa / s);
        b[0] -= dx * f * (wb / s); b[1] -= dy * f * (wb / s);
      }
    }
  }

  // Push nearby points along with a moving pointer.
  brush(x, y, vx, vy, radius) {
    for (let i = 1; i < this.count; i++) {
      const p = this.points[i];
      if (Math.hypot(p[0] - x, p[1] - y) < radius) {
        this.prev[i][0] -= vx * 0.012;
        this.prev[i][1] -= vy * 0.004;
      }
    }
  }

  nudge(vx) {
    for (let i = 1; i < this.count; i++) this.prev[i][0] -= vx * (i / this.count);
  }

  // Furthest any point moved in the last step, to know when the rope has settled.
  get motion() {
    let m = 0;
    for (let i = 1; i < this.count; i++) {
      m = Math.max(m, Math.abs(this.points[i][0] - this.prev[i][0]) + Math.abs(this.points[i][1] - this.prev[i][1]));
    }
    return m;
  }

  // The nearest point to (px, py) that the free end can reach from the anchor at (x, y).
  reach(x, y, px, py) {
    const dx = px - x;
    const dy = py - y;
    const d = Math.hypot(dx, dy);
    return d <= this.length ? [px, py] : [x + (dx / d) * this.length, y + (dy / d) * this.length];
  }
}
