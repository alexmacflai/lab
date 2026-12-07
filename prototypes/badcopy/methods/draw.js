// Book 2: draw a loop around the text you want. Whatever is inside is copied.
import { centre, joinKept } from '../spread.js';

const CLOSE_GAP = 48;
const NS = 'http://www.w3.org/2000/svg';

export function inside(p, poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
}

export default {
  hint: 'Draw a loop around what you want, and finish where you started.',
  capturesDrag: true,

  mount({ spread, book, copy, say, signal }) {
    const svg = document.createElementNS(NS, 'svg');
    svg.classList.add('ink');
    const path = document.createElementNS(NS, 'path');
    svg.append(path);
    book.append(svg);
    let points = null;

    const local = (e) => {
      const r = book.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, cx: e.clientX, cy: e.clientY };
    };
    const redraw = (closed) => {
      path.setAttribute('d', points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ') + (closed ? ' Z' : ''));
    };

    const down = (e) => {
      if (e.button) return;
      e.preventDefault();
      spread.body.setPointerCapture(e.pointerId);
      points = [local(e)];
      svg.classList.remove('is-done', 'is-failed');
      redraw(false);
    };
    const move = (e) => {
      if (!points) return;
      points.push(local(e));
      redraw(false);
    };
    const up = () => {
      if (!points) return;
      const drawn = points;
      points = null;
      const first = drawn[0];
      const last = drawn[drawn.length - 1];
      if (drawn.length < 6 || Math.hypot(last.x - first.x, last.y - first.y) > CLOSE_GAP) {
        svg.classList.add('is-failed');
        say('That line doesn’t close, so it holds nothing. Finish where you started.');
        return;
      }
      points = drawn;
      redraw(true);
      points = null;
      svg.classList.add('is-done');
      const poly = drawn.map((p) => ({ x: p.cx, y: p.cy }));
      const keep = new Set();
      for (let i = 0; i < spread.visibleEnd; i++) {
        const span = spread.spans[i];
        if (span && inside(centre(span), poly)) keep.add(i);
      }
      if (!keep.size) { say('There’s no text inside that loop. Nothing was copied.'); return; }
      copy(joinKept(spread, (i) => keep.has(i) || (spread.text[i] === '\n' && keep.has(i - 1) && keep.has(i + 1))));
    };

    spread.body.addEventListener('pointerdown', down, { signal });
    spread.body.addEventListener('pointermove', move, { signal });
    spread.body.addEventListener('pointerup', up, { signal });
    spread.body.addEventListener('pointercancel', up, { signal });
    signal.addEventListener('abort', () => svg.remove());
  },
};
