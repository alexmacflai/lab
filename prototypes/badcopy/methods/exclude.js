// Book 4: mark the parts you don't want. Copy takes everything else.
import { indexAtEvent, wordBounds, markRange, joinKept } from '../spread.js';
import { trayButton } from '../ui.js';

export default {
  hint: 'Mark what you don’t want. Copy the rest takes everything else.',
  capturesDrag: true,

  mount({ spread, copy, signal }) {
    let cuts = [];
    let from = -1;

    const cutAt = (i) => cuts.find(([a, b]) => i >= a && i <= b);
    const paint = () => {
      spread.body.querySelectorAll('.is-cut').forEach((el) => el.classList.remove('is-cut'));
      cuts.forEach(([a, b]) => markRange(spread, a, b, 'is-cut'));
    };

    const down = (e) => {
      const i = indexAtEvent(e);
      if (i < 0) return;
      e.preventDefault();
      spread.body.setPointerCapture(e.pointerId);
      from = i;
    };
    const move = (e) => {
      if (from < 0) return;
      const i = indexAtEvent(e);
      if (i < 0) return;
      paint();
      markRange(spread, from, i, 'is-marking');
      spread.body.querySelectorAll('.is-marking').forEach((el) => {
        const j = Number(el.dataset.i);
        if (j < Math.min(from, i) || j > Math.max(from, i)) el.classList.remove('is-marking');
      });
    };
    const up = (e) => {
      if (from < 0) return;
      const to = indexAtEvent(e);
      spread.body.querySelectorAll('.is-marking').forEach((el) => el.classList.remove('is-marking'));
      const existing = cutAt(from);
      if (existing && (to === from || to < 0)) {
        cuts = cuts.filter((c) => c !== existing);
      } else {
        const lo = wordBounds(spread.text, Math.min(from, to < 0 ? from : to))[0];
        const hi = wordBounds(spread.text, Math.max(from, to < 0 ? from : to))[1];
        cuts = cuts.filter(([a, b]) => b < lo || a > hi);
        cuts.push([lo, hi]);
      }
      from = -1;
      paint();
    };

    spread.body.addEventListener('pointerdown', down, { signal });
    spread.body.addEventListener('pointermove', move, { signal });
    spread.body.addEventListener('pointerup', up, { signal });
    spread.body.addEventListener('pointercancel', () => { from = -1; paint(); }, { signal });
    trayButton('Copy the rest', () => copy(joinKept(spread, (i) => !cutAt(i))));
  },
};
