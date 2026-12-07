---
kind: instruction
description: What counts as a bug in a prototype, what a bug ticket includes, how bugs are ranked, and why they go straight to Ready.
---

# Bug tickets

Part of [tickets](tickets.md).

A bug is existing behaviour that fails to work as intended: an error, an action that does nothing, a broken layout, or something that looks, moves or sounds wrongly. A missing capability is a feature, and a refinement of something that works is `polish`. In the lab, deliberately awkward or absurd behaviour is not a bug when the piece means it; check the prototype's README before filing. When a report mixes kinds, write one ticket for each.

- Write one bug per symptom a person would notice, so a fix can be checked on its own. Name the symptom, not a guessed cause.
- Give the actual and expected behaviour, the shortest steps that show it, and the browser and screen size. Add console errors when there are any.
- Say what is not known. Use an [investigation](tickets.md) when the cause is unclear and a fix would be a guess.
- Put every bug on the board in Ready with Priority and Size set. A bug needs no release from the user. Rank it by harm: P0 when the piece will not load or its core interaction fails, P1 when part of the interaction is broken, P2 for a cosmetic or rare fault. Report the ranking so the user can change it.
- Deliver bugs in their own branches, never with features, tasks or polish.
- Reproduce and confirm the fix in a browser, as [testing](../engineering/testing.md) requires.
