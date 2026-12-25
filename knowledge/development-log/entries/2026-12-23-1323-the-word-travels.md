---
kind: report
description: The word's own letters now move between lenses, after a first attempt that Alex rejected outright.
project: dictionary
---

# The word travels

## Summary
Changing lens no longer swaps one picture for another. The word's letters part into pieces for Dissect, regroup as syllables for Pronounce, and close up again.

## How
Alex rejected the first version outright: the dial's change looked wrong, the word still faded in places, and the page sometimes froze. The freezing had one cause, unrelated to motion. When a part such as *-ion* belongs to 812 words, all of them were redrawn at each step.

In the second version the letters never fade. The needle stays beside the word and rides with it. One dial closes down to the needle while the other opens out from it. A last flicker, one frame of the old dial, was found by stepping through the frames.

Long words came next. The big word now shrinks to fit the room it has. 217 of the 22,456 words need it in the index.

## Decisions
- **Motion must show continuity.** Things travel; they are not replaced.
- **One dial does not turn into the other.** They measure different things, so they only share the needle.

## Alex
- "Things need to show continuity."
- "Define to transform and back always crossfades word"
- "There's a flicker when transitioning both dials, either way. The flicker shows the previous dial for an instant"

## Sources
- [PR 112](https://github.com/alexmacflai/lab/pull/112), [PR 113](https://github.com/alexmacflai/lab/pull/113), [#107](https://github.com/alexmacflai/lab/issues/107), [#108](https://github.com/alexmacflai/lab/issues/108), [The motion thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33g33gzgztSvzAtk4LPBcRYcu), [The word size thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33gJu1Ufm9VhHrr3cT5JVUv9a)
- Provenance: reconstructed
