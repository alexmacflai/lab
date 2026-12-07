---
kind: instruction
description: Lab board status, priority, size and readiness, and who moves tickets between them.
---

# Ticket board fields

| Status | Meaning |
|---|---|
| Backlog | Captured, being defined or waiting to be released. |
| Ready | The outcome, scope and checks are clear. Dependencies are settled and any required spec is accepted. |
| In progress | Claimed and being worked on. |
| In review | The linked pull request is in checks or review. |
| Blocked | A recorded blocker prevents progress. Record the blocker on the issue. |
| Done | The linked pull request has merged and the issue is closed, or the result of work without a pull request is verified, recorded and the issue closed. |

- Priority: P0 interrupts current work, P1 is next planned work, P2 is ordinary queue work.
- Size is delivery effort: XS a focused edit, S a small scoped change, M a typical deliverable such as one interaction in a piece, L substantial work such as a new prototype's first version, XL work worth slicing.
- Set Priority and Size whenever you create or define a ticket, and always before Ready. When the user gives neither, choose them and report your choice. Never leave them blank.
- Only the user releases work to Ready, except [bugs](tickets-bugs.md), which go straight there.
- Pickup and comment sweeps start only when the user asks. The user's instruction decides whether work goes through push, pull request and merge.
- Buckets stay off the board.
