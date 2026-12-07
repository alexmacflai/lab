// Book 1: you type the text you want, and that is what gets copied.
import { indexAtEvent } from '../spread.js';
import { popover, field, button, message, closePopover, onEnter } from '../ui.js';

export default {
  hint: 'Click the text, then type what you want to copy.',

  mount({ spread, copy, signal }) {
    const open = (e) => {
      if (indexAtEvent(e) < 0) return;
      popover(e.clientX, e.clientY, (el) => {
        const input = field(el, { label: 'What do you want to copy?', multiline: true });
        const go = () => {
          if (!input.value.trim()) { message(el, 'Type something first. Nothing was copied.'); return; }
          copy(input.value);
          closePopover();
        };
        onEnter(input, go);
        button(el, 'Copy', go);
      });
    };
    spread.body.addEventListener('click', open, { signal });
  },
};
