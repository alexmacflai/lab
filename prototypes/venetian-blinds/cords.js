// Blind controls hanging from the logo, as on real blinds: a pull cord raises and lowers them,
// and a wand twists the slats. The other mode swaps the wand for a second cord.
// The physics only moves the drawing; each control is a slider underneath, for keys and screen readers.

import { Rope } from './rope.js';

const STEP = 1 / 120;
const PULL_BASE = 64;     // pull cord length with the blinds down, px
const PULL_EXTRA = 120;   // extra cord let out with the blinds fully up, px
const WAND = 92;
const TILT_CORD = 84;

function handle(label, min, max) {
  const el = document.createElement('div');
  el.className = 'handle';
  el.tabIndex = 0;
  el.setAttribute('role', 'slider');
  el.setAttribute('aria-label', label);
  el.setAttribute('aria-valuemin', String(min));
  el.setAttribute('aria-valuemax', String(max));
  document.querySelector('.handles').append(el);
  return el;
}

export function createCords({ getBlinds, setBlinds, reducedMotion }) {
  const canvas = document.querySelector('.cords');
  const ctx = canvas.getContext('2d');
  const logo = document.querySelector('.logo');
  const pull = new Rope(14);
  const tiltCord = new Rope(12);
  const wand = { angle: 0, speed: 0 };
  const pullHandle = handle('Raise or lower the blinds', 0, 100);
  const tiltHandle = handle('Tilt the slats', -80, 80);
  let mode = 'wand';
  let drag = null;
  let stow = 0; // 0 hanging, 1 drawn up into the logo as the page scrolls
  const wandLen = () => WAND * (1 - stow) + 2;
  let anchors = null;
  let last = 0;
  let acc = 0;
  let idle = 0;

  function measure() {
    const r = logo.getBoundingClientRect();
    const x = r.left, y = r.bottom + 3;
    anchors = { pull: [x + 7, y], tilt: [x + 19, y] };
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function lengths() {
    pull.length = (PULL_BASE + PULL_EXTRA * getBlinds().raised) * (1 - stow) + 2;
    tiltCord.length = TILT_CORD * (1 - stow) + 2;
  }

  function tiltEnd() {
    const [x, y] = anchors.tilt;
    return [x + Math.sin(wand.angle) * wandLen(), y + Math.cos(wand.angle) * wandLen()];
  }

  function step(dt) {
    const damping = reducedMotion.matches ? 0.9 : 0.992;
    lengths();
    const pin = drag?.kind === 'pull' ? pull.reach(...anchors.pull, drag.x, drag.y) : null;
    pull.step(...anchors.pull, dt, damping, pin);
    if (mode === 'cords') {
      const tpin = drag?.kind === 'tilt' ? tiltCord.reach(...anchors.tilt, drag.x, drag.y) : null;
      tiltCord.step(...anchors.tilt, dt, damping, tpin);
    } else {
      // The wand is a stiff rod on a hook: a damped pendulum, or follows the hand while held.
      const target = drag?.kind === 'tilt' ? Math.max(-0.6, Math.min(0.6, (drag.x - anchors.tilt[0]) / wandLen())) : 0;
      wand.speed += ((target - wand.angle) * 140 - wand.speed * (drag ? 18 : 2.2)) * dt;
      wand.angle += wand.speed * dt;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    const ink = getComputedStyle(logo).color;
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineCap = 'round';
    const rope = (r) => {
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(...r.points[0]);
      for (let i = 1; i < r.count - 1; i++) {
        const [x, y] = r.points[i];
        const [nx, ny] = r.points[i + 1];
        ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
      }
      ctx.lineTo(...r.end);
      ctx.stroke();
      const [x, y] = r.end;
      ctx.beginPath();
      ctx.ellipse(x, y + 6, 3.4, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    rope(pull);
    if (mode === 'cords') rope(tiltCord);
    else {
      const [x0, y0] = anchors.tilt;
      const [x1, y1] = tiltEnd();
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      // Bands spiral down the rod as it turns, so the twist shows.
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      ctx.strokeStyle = document.body.classList.contains('is-dark') ? '#1a1816' : '#f4efe6';
      const phase = ((getBlinds().tilt / 20) % 1 + 1) % 1;
      for (let k = 0; k < 9; k++) {
        const t = (k + phase) / 9;
        const cx = x0 + (x1 - x0) * t;
        const cy = y0 + (y1 - y0) * t;
        ctx.beginPath(); ctx.moveTo(cx - 2, cy - 1.5); ctx.lineTo(cx + 2, cy + 1.5); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  function place(el, [x, y]) {
    el.style.transform = `translate(${x - 22}px, ${y - 16}px)`;
  }

  function frame(ms) {
    requestAnimationFrame(frame);
    if (mode === 'none' || !anchors) return;
    acc += Math.min((ms - last) / 1000, 0.05);
    last = ms;
    while (acc >= STEP) { step(STEP); acc -= STEP; }
    const moving = drag || pull.motion > 0.02 || tiltCord.motion > 0.02 || Math.abs(wand.speed) > 0.002;
    idle = moving ? 0 : idle + 1;
    if (idle > 2) return;
    draw();
    place(pullHandle, pull.end);
    place(tiltHandle, mode === 'cords' ? tiltCord.end : tiltEnd());
  }

  function startDrag(kind, e) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const b = getBlinds();
    drag = { kind, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, raised: b.raised, tilt: b.tilt };
  }
  function moveDrag(e) {
    if (!drag) return;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (drag.kind === 'pull') {
      setBlinds({ raised: Math.min(Math.max(drag.raised + (drag.y - drag.y0) / PULL_EXTRA, 0), 1) });
    } else {
      const delta = mode === 'cords' ? (drag.y - drag.y0) * 0.6 : (drag.x - drag.x0) * 0.6;
      setBlinds({ tilt: Math.round(Math.min(Math.max(drag.tilt + delta, -80), 80)) });
    }
  }
  const endDrag = () => { drag = null; idle = 0; };

  for (const [el, kind] of [[pullHandle, 'pull'], [tiltHandle, 'tilt']]) {
    el.addEventListener('pointerdown', (e) => startDrag(kind, e));
    el.addEventListener('pointermove', moveDrag);
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
  }
  pullHandle.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 0.1, ArrowRight: 0.1, ArrowUp: -0.1, ArrowLeft: -0.1 }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    setBlinds({ raised: Math.min(Math.max(getBlinds().raised + d, 0), 1) });
    pull.nudge(d * 30);
    idle = 0;
  });
  tiltHandle.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 5, ArrowRight: 5, ArrowUp: -5, ArrowLeft: -5 }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    setBlinds({ tilt: Math.min(Math.max(getBlinds().tilt + d, -80), 80) });
    wand.speed += d * 0.05;
    tiltCord.nudge(d * 2);
    idle = 0;
  });

  // A pointer brushing quickly past sets the cords swaying. Slow movement and hovering over a
  // grab handle leave them alone, so they can be picked up without being knocked away.
  const BRUSH_SPEED = 400; // px/s below which the pointer doesn't push
  let lp = null;
  addEventListener('pointermove', (e) => {
    const over = e.target.classList?.contains('handle');
    if (lp && !drag && !over && mode !== 'none') {
      const dt = Math.max((e.timeStamp - lp[2]) / 1000, 1 / 240);
      const speed = Math.hypot(e.clientX - lp[0], e.clientY - lp[1]) / dt;
      const k = speed > BRUSH_SPEED ? (speed - BRUSH_SPEED) / speed / dt / 60 : 0;
      const vx = (e.clientX - lp[0]) * 60 * k;
      const vy = (e.clientY - lp[1]) * 60 * k;
      pull.brush(e.clientX, e.clientY, vx, vy, 22);
      tiltCord.brush(e.clientX, e.clientY, vx, vy, 22);
      const [tx, ty] = tiltEnd();
      if (mode === 'wand' && Math.hypot(e.clientX - tx, e.clientY - ty) < 26) wand.speed += vx * 0.0006;
      idle = 0;
    }
    lp = [e.clientX, e.clientY, e.timeStamp];
  });
  addEventListener('resize', () => { measure(); idle = 0; });

  function setMode(next) {
    mode = next;
    const on = mode !== 'none';
    canvas.hidden = !on;
    pullHandle.hidden = !on || stow > 0.5;
    tiltHandle.hidden = !on || stow > 0.5;
    tiltHandle.setAttribute('aria-label', mode === 'cords' ? 'Tilt the slats (cord)' : 'Tilt the slats (wand)');
    if (!on) return;
    measure();
    lengths();
    pull.reset(...anchors.pull);
    tiltCord.reset(...anchors.tilt);
    wand.speed = 0.6; // a small sway on arrival, so people notice they can grab them
    pull.nudge(4);
    idle = 0;
  }

  function setStow(next) {
    if (Math.abs(next - stow) < 0.001) return;
    // Let down again from the logo: give them a little swing, as real cords would have.
    if (stow > 0.9 && next < stow && !reducedMotion.matches) { wand.speed += 0.5; pull.nudge(3); tiltCord.nudge(-3); }
    stow = next;
    canvas.style.opacity = String(Math.min(1, (1 - stow) * 6));
    const away = stow > 0.5 || mode === 'none';
    pullHandle.hidden = away;
    tiltHandle.hidden = away;
    idle = 0;
  }

  return {
    setMode,
    setStow,
    // Keep the sliders' values in step with the blinds, and wake the drawing when they move.
    sync() {
      const b = getBlinds();
      pullHandle.setAttribute('aria-valuenow', String(Math.round(b.raised * 100)));
      pullHandle.setAttribute('aria-valuetext', `${Math.round(b.raised * 100)}% up`);
      tiltHandle.setAttribute('aria-valuenow', String(Math.round(b.tilt)));
      tiltHandle.setAttribute('aria-valuetext', b.tilt === 0 ? 'Flat' : `${Math.abs(Math.round(b.tilt))}° ${b.tilt > 0 ? 'down' : 'up'}`);
      if (Math.abs(pull.length - ((PULL_BASE + PULL_EXTRA * b.raised) * (1 - stow) + 2)) > 0.5) idle = 0;
    },
    start() { document.fonts?.ready.then(() => setMode(mode)); setMode(mode); requestAnimationFrame(frame); },
  };
}
