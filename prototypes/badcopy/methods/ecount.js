// Book 6: click where the extract starts and say how many e's it holds. The
// copy runs to the end of the word that holds the last of them.
import { indexAtEvent, wordBounds, clearMarks } from '../spread.js';
import { popover, field, button, message, closePopover, onEnter } from '../ui.js';

export function extentFor(text, start, count, limit) {
  let seen = 0;
  for (let i = start; i < limit; i++) {
    if (text[i] === 'e' || text[i] === 'E') {
      seen++;
      if (seen === count) return { end: Math.min(wordBounds(text, i)[1] + 1, limit), short: false };
    }
  }
  return { end: limit, short: true };
}

export default {
  hint: 'Click where your extract starts, then say how many e’s it has.',

  mount({ spread, copy, signal }) {
    const open = (e) => {
      const i = indexAtEvent(e);
      if (i < 0 || i >= spread.visibleEnd) return;
      clearMarks(spread, 'is-anchor');
      spread.spans[i].classList.add('is-anchor');
      const r = spread.spans[i].getBoundingClientRect();
      popover(r.left + r.width / 2, r.bottom, (el) => {
        const input = field(el, { label: 'How many e’s?', type: 'number' });
        const go = () => {
          const n = Number(input.value);
          if (!input.value.trim() || !Number.isInteger(n) || n < 1) {
            message(el, 'Enter a whole number of e’s, 1 or more.');
            return;
          }
          const { end, short } = extentFor(spread.text, i, n, spread.visibleEnd);
          copy(spread.text.slice(i, end), short ? 'There weren’t that many e’s left, so this runs to the end of the page.' : '');
          closePopover();
        };
        onEnter(input, go);
        button(el, 'Copy', go);
      });
    };
    spread.body.addEventListener('click', open, { signal });
  },
};
