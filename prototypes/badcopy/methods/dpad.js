// Book 7: an on-screen D-pad moves the start and end of the copy, one
// character or one line per press. The middle button switches which point moves.
import { centre, markRange, clearMarks } from '../spread.js';

// Finds the character on the next (or previous) line nearest to x.
export function lineStep(spread, i, dir) {
  const top = (j) => spread.spans[j]?.getBoundingClientRect().top;
  const here = spread.spans[i] ? centre(spread.spans[i]) : null;
  if (!here) return i;
  let j = i;
  const limit = dir > 0 ? spread.visibleEnd - 1 : 0;
  while (j !== limit && (top(j) === undefined || Math.abs(top(j) - here.r.top) < 2)) j += dir;
  if (top(j) === undefined || Math.abs(top(j) - here.r.top) < 2) return i;
  const lineTop = top(j);
  let best = j;
  let bestGap = Infinity;
  for (let k = j; k >= 0 && k < spread.visibleEnd; k += dir) {
    const t = top(k);
    if (t === undefined) continue;
    if (Math.abs(t - lineTop) >= 2) break;
    const gap = Math.abs(centre(spread.spans[k]).x - here.x);
    if (gap < bestGap) { bestGap = gap; best = k; }
  }
  return best;
}

export default {
  hint: 'Use the pad to move the start and end, then press Copy.',

  mount({ spread, book, copy, signal }) {
    const last = spread.visibleEnd - 1;
    const points = { start: 0, end: 0 };
    let active = 'start';

    const pad = document.createElement('div');
    pad.className = 'dpad';
    pad.innerHTML = `
      <button type="button" data-dir="up" aria-label="Up a line">▲</button>
      <button type="button" data-dir="left" aria-label="Back one character">◀</button>
      <button type="button" class="dpad-switch" aria-label="Switch between start and end"></button>
      <button type="button" data-dir="right" aria-label="Forward one character">▶</button>
      <button type="button" data-dir="down" aria-label="Down a line">▼</button>
      <button type="button" class="dpad-copy">Copy</button>`;
    book.append(pad);
    const toggle = pad.querySelector('.dpad-switch');

    const skip = (i, d) => { while (spread.text[i] === '\n') i += d; return i; };
    const paint = () => {
      clearMarks(spread, 'is-range');
      clearMarks(spread, 'is-anchor');
      markRange(spread, points.start, points.end, 'is-range');
      spread.spans[points[active]]?.classList.add('is-anchor');
      toggle.textContent = active === 'start' ? 'Start' : 'End';
    };
    const move = (dir) => {
      let i = points[active];
      if (dir === 'left') i = skip(i - 1, -1);
      if (dir === 'right') i = skip(i + 1, 1);
      if (dir === 'up') i = lineStep(spread, i, -1);
      if (dir === 'down') i = lineStep(spread, i, 1);
      i = Math.max(0, Math.min(last, i));
      if (active === 'start') { points.start = i; points.end = Math.max(points.end, i); }
      else points.end = Math.max(i, points.start);
      paint();
    };

    pad.addEventListener('pointerdown', (e) => e.stopPropagation());
    pad.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.dir) move(b.dataset.dir);
      else if (b === toggle) { active = active === 'start' ? 'end' : 'start'; paint(); }
      else copy(spread.text.slice(points.start, points.end + 1));
    });
    paint();
    signal.addEventListener('abort', () => pad.remove());
  },
};
