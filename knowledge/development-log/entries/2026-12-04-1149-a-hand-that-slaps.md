---
kind: report
description: The pointer over Z-bolt logo becomes a hand that opens, closes and slaps, and the click modes are rethought.
project: z-bolt-logo
---

# A hand that slaps

## Summary
The logo now draws its own pointer: an open hand over the bolt, a closed one while you charge it, and a slapping hand when you hit it.

## How
The slap turns about the wrist. The fingers trail, whip through, stop for a moment on the hit and recoil once, all in about half a second.

## Decisions
- **Slap became the main action.** It had been a side effect of moving fast; now it is what a click does unless you choose otherwise.
- **Light and dark stopped being a mode.** The page switches only if you hold the charge long enough for the flash to flicker, so it became a reward for patience (inferred).
- **No hand on touch screens**, where a real finger is already there.

## Sources
- [PR 20](https://github.com/alexmacflai/lab/pull/20)
- Provenance: reconstructed
