// Book 5: rub out what you don't want, then copy what is left.
import { centre, joinKept } from '../spread.js';
import { trayButton } from '../ui.js';

const RADIUS = 16;

export default {
  hint: 'Rub out what you don’t want, then copy what’s left.',
  capturesDrag: true,

  mount({ spread, copy, signal }) {
    const erased = new Set();
    let rubbing = false;
    let centres = [];

    const measureAll = () => {
      centres = [];
      for (let i = 0; i < spread.visibleEnd; i++) {
        const span = spread.spans[i];
        if (span) centres.push([i, centre(span)]);
      }
    };
    const rub = (x, y) => {
      for (const [i, c] of centres) {
        if (!erased.has(i) && Math.abs(c.x - x) < RADIUS + c.r.width / 2 && Math.abs(c.y - y) < RADIUS * 0.75) {
          erased.add(i);
          spread.spans[i].classList.add('is-erased');
        }
      }
    };

    const down = (e) => {
      if (e.button) return;
      e.preventDefault();
      spread.body.setPointerCapture(e.pointerId);
      measureAll();
      rubbing = true;
      rub(e.clientX, e.clientY);
    };
    const move = (e) => {
      if (!rubbing) return;
      for (const p of e.getCoalescedEvents?.() ?? [e]) rub(p.clientX, p.clientY);
    };
    const up = () => { rubbing = false; };

    spread.body.addEventListener('pointerdown', down, { signal });
    spread.body.addEventListener('pointermove', move, { signal });
    spread.body.addEventListener('pointerup', up, { signal });
    spread.body.addEventListener('pointercancel', up, { signal });

    trayButton('Restore page', () => {
      erased.forEach((i) => spread.spans[i].classList.remove('is-erased'));
      erased.clear();
    }, 'quiet');
    trayButton('Copy what’s left', () => copy(joinKept(spread, (i) => !erased.has(i))));
  },
};
