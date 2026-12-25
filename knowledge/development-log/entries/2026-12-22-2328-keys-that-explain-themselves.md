---
kind: report
description: Word instrument works from the keyboard, with a bar that lists only the keys that do something right now.
project: dictionary
---

# Keys that explain themselves

## Summary
The whole instrument can be used from the keyboard. A bar along the bottom names the keys that work at that moment, and no others.

## How
It was built from Alex's icons and mockups, with a box to show where the keyboard was: on a mode, a part or a word. Then Alex asked Claude whether most of that box was needed. It wasn't. Up and down always change the lens, and left and right always change the part, so only a list of words needs one.

## Decisions
- **Focus is shown only where a key would change its meaning.**
- **The bar is a consequence, not a manual.** It changes with what you can do.
- **Scrolling a long definition** has a mode of its own, because up and down were taken.

## Alex
- "The footer is dynamic. It adapts to current situation, showing only actions you can take."
- "What if you don't need to focus on parts? Instead, pressing left or right always works to switch part"
- "Would this make it better? Worse? What's your take?"

## Learned
- The best change of the round removed most of what had been built an hour earlier.

## Sources
- [PR 101](https://github.com/alexmacflai/lab/pull/101), [#60](https://github.com/alexmacflai/lab/issues/60), [#83](https://github.com/alexmacflai/lab/issues/83), [The full import thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33g2ZnYXtsMLeEGr7RsewuckG)
- Provenance: reconstructed
