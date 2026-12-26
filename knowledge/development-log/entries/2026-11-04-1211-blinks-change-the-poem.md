---
kind: report
description: The poem gains a camera mode in which each blink changes its layout, and becomes Micro-thoughts.
project: micro-thoughts
---

# Blinks change the poem

## Summary
The poem can now be read with the camera on. It follows your face, and each blink sets the poem another way.

## How
A start screen offers Mouse or Camera before anything runs. In camera mode a small floating view shows your face with its mesh drawn over it, and a status line turns green when it is ready.

## Decisions
- **A layout returns only after three others**, so a blink always changes something.
- **The video stays on the device.** The face tracking loads only when camera mode is chosen.
- **A new name.** poem-grid described the mechanism. The piece became Micro-thoughts in the same change.

## Learned
- With a blink, the page changes in the one moment you are not looking at it (inferred; nothing records whether that was the idea).

## Sources
- [PR 4](https://github.com/alexmacflai/lab/pull/4)
- Name at the time: poem-grid, then Micro-thoughts
- Provenance: reconstructed
