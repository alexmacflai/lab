---
kind: report
description: Receipt Portrait learns bad printing, neat folds and phones, and hides its workshop behind a separate development page.
project: second-impression
---

# Ink that behaves like ink

## Summary
The piece became a simple camera view for visitors, with a separate development page for judging paper and ink. The printing learned to go wrong in believable ways.

## How
Four releases in one evening. Every frame now picks a print condition: clean most of the time, weak or bleeding sometimes, heavily bled rarely. Ink is lost where the paper folds.

Two things looked wrong and had to be traced. The rough paper edge was warping the whole sheet, so it was confined to the outline. Creases vanished under black ink, so the ink got its own faint shine.

## Decisions
- **24 of the 100 receipts are folded neatly**, once, twice or three times. The rest keep the folds they had.
- **A stronger bleed was tried and taken back out.**
- **Playback at about 12 frames a second**, from here on.

## Learned
- On phones the picture was stretched whenever the framing options were on. A computer's wide picture had hidden the fault.

## Sources
- [PR 10](https://github.com/alexmacflai/lab/pull/10), [PR 11](https://github.com/alexmacflai/lab/pull/11), [PR 12](https://github.com/alexmacflai/lab/pull/12), [PR 13](https://github.com/alexmacflai/lab/pull/13)
- Name at the time: Receipt Portrait
- Provenance: reconstructed
