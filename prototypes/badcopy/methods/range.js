// Book 3: pick the first character, then say how many characters to copy.
import { indexAtEvent, markRange, clearMarks } from '../spread.js';
import { popover, field, button, message, closePopover, onEnter } from '../ui.js';

export default {
  hint: 'Click the first character you want, then choose how many.',

  mount({ spread, copy, signal }) {
    let start = -1;

    const preview = (count) => {
      clearMarks(spread, 'is-range');
      spread.spans[start]?.classList.add('is-anchor');
      if (count > 0) markRange(spread, start, end(count) - 1, 'is-range');
    };
    const end = (count) => Math.min(start + count, spread.visibleEnd);

    const open = (e) => {
      const i = indexAtEvent(e);
      if (i < 0 || i >= spread.visibleEnd) return;
      clearMarks(spread, 'is-anchor');
      start = i;
      preview(1);
      const r = spread.spans[i].getBoundingClientRect();
      popover(r.left + r.width / 2, r.bottom, (el) => {
        const row = document.createElement('div');
        row.className = 'stepper';
        el.append(row);
        const less = button(row, '−', () => step(-1), 'quiet round');
        const input = field(row, { label: 'Characters', type: 'number', value: '1' });
        button(row, '+', () => step(1), 'quiet round');
        less.setAttribute('aria-label', 'One fewer');
        row.lastChild.setAttribute('aria-label', 'One more');
        const step = (d) => { input.value = String(Math.max(0, (parseInt(input.value, 10) || 0) + d)); preview(Number(input.value)); };
        input.addEventListener('input', () => preview(parseInt(input.value, 10) || 0));
        const go = () => {
          const n = parseInt(input.value, 10);
          if (!(n > 0)) { message(el, 'Choose at least one character.'); return; }
          const stop = end(n);
          const note = stop < start + n ? 'The page ran out before the count did.' : '';
          copy(spread.text.slice(start, stop), note);
          closePopover();
        };
        onEnter(input, go);
        button(el, 'Copy', go);
      });
    };

    spread.body.addEventListener('click', open, { signal });
  },
};
