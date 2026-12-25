---
kind: report
description: Torn notebook scraps make the receipt name too small, and the piece is released as Second impression.
project: second-impression
---

# Second impression

## Summary
Forty torn notebook scraps joined the receipts and library cards. The piece was no longer about receipts, so it was renamed Second impression.

## How
Each scrap has thin fibrous tears, a hand-torn outline, and one factory edge left. The drawings were cropped to the size real handwriting would be.

The torn edges were slow to draw. In Firefox one frame took about 267 ms to draw; preparing the edges in advance brought that to 29. The next morning loading had the same treatment: 7.4 seconds on a slow connection, down from 50.4.

## Decisions
- **The hand that holds the paper and the hand that prints are separate**, so each kind of paper can shake differently.
- **No visible change was accepted for the speed.** All 40 scraps were checked to be identical before and after.

## Output
- ![The released version](../captures/2026-11-20-1812-second-impression-release.png)
- 100 receipts, 40 library cards and 40 scraps, in three days.

## Sources
- [PR 17](https://github.com/alexmacflai/lab/pull/17), [PR 18](https://github.com/alexmacflai/lab/pull/18)
- Name at the time: Receipt Portrait, then Second impression
- Provenance: reconstructed
