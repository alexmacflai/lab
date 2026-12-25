---
kind: report
description: Fifteen mouths sing Daisy Bell in harmony, after rounds about who sings the words and how a mouth should move.
project: daisy-bell
---

# Daisy Bell choir

## Summary
All fifteen mouth positions from Word instrument, on one screen, sing "Daisy Bell" together. The middle one leads. Hover over it and the choir sings; leave and it stops, to carry on from there when you return.

## Why
Alex wanted harmonies like those of the late 1950s and early 1960s, sung by the shapes of speech themselves.

## How
The first version held each mouth still, as a symbol of its sound. Alex wanted singers. It took several rounds, and some frustration, before Claude understood that the faces had to mouth whole words, and not only flash the one sound they stood for.

The movement then went too far the other way. Claude smoothed the mouths between positions. Alex wanted no blending: a mouth should pass through other real positions, as frames. They settled on one halfway shape, skipped whenever the song is too fast for it.

The last version began as a copy, with hover in place of a button and brighter colours. A pixel effect was added with sliders to tune it, then removed.

## Decisions
- **Roles by place.** The four mouths around the leader sing the words. The rest sing rhythm, each on the words that hold its sound.
- **Everyone sings at least a third of the song**, even when no word calls for them.
- **Stopped mouths return to their own shape**, so the still page is a chart of articulation.
- **Dated 20 December**, by Alex's choice. It was made on the 24th.

## Alex
- "Each one only sing the words that contain their sound. Not just the sound moment, but the full word."
- "When they start/stop, transition between some articulations to and from resting. Maybe for aa it should go first through R, for instance. Otherwise they all just jump to postiion and it's jarring"
- "I want the movement of the faces to be a bit smoother, but I don't want full interpolation."
- "in some words or singing moments it feels like it's dragging"

## Output
- ![The choir at rest](../captures/2026-12-24-1821-daisy-bell-choir.png)

## Sources
- [PR 115](https://github.com/alexmacflai/lab/pull/115), [#114](https://github.com/alexmacflai/lab/issues/114), [Make the mouths harmonise Daisy Bell](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33g9ubjf3VZhko6RwR8wGdduQ)
- Provenance: reconstructed
