---
kind: report
description: Favourite words get a heart that fills cell by cell, with a happy sound for keeping and a sad one for letting go.
project: dictionary
---

# A heart made of cells

## Summary
You can keep words. A small heart built from squares stands beside each kept word, and the index can show only those.

## How
The first heart faded like any icon. Alex asked for something more retro, and it was redrawn cell by cell, filling along a path like the game Snake. Letting go runs it backwards, turning grey as it empties.

Holding the heart opens your favourites, and it fills in a circle from the cell you are pressing, so that you know to keep holding.

## Decisions
- **Hearts stand outside the text**, and never push a word aside.
- **Three sizes**, shrinking with distance as the words do.
- **Pink in the favourites view, mint elsewhere.** Changing view is itself animated from one to the other.
- **A jolly sound to keep a word, a saddened one to let it go.**

## Alex
- "if feels like you're just using a gradient, instead of animating with the "cells" in the heart, so it feels more retro"
- "Are you animating the heart cell by cell?"
- "let's do a jolly sound when fav a word, and a saddened one when unfav"
- "The heart has to animate while click down, so users know to keep it"

## Output
- ![Frames of the heart in its second round](../captures/2026-12-22-1643-dictionary-favourites.png)

## Sources
- [PR 96](https://github.com/alexmacflai/lab/pull/96), [#90](https://github.com/alexmacflai/lab/issues/90), [The full import thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33g2ZnYXtsMLeEGr7RsewuckG)
- Provenance: reconstructed
