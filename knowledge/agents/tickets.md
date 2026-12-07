---
kind: instruction
description: How to write, classify and route lab tickets on the Lab GitHub board.
---

# Tickets

Use issues in [lab](https://github.com/alexmacflai/lab/issues) and add them to the [Lab board](https://github.com/users/alexmacflai/projects/5). The board is the lab's idea register and delivery queue. Use the GitHub connector or `gh`.

Write a title that stands on its own, and just enough to deliver and verify the work. Put each ticket under its [bucket](ticket-buckets.md).

| Type | Minimum useful content |
|---|---|
| Idea | A title can be enough. Keep the user's notes and open questions. Reclassify the same issue when the work takes shape. |
| Feature | What someone can do or feel in the piece, and the behaviour that shows it is complete. |
| Bug | Actual and expected behaviour, with the shortest reproduction. Read [bug tickets](tickets-bugs.md) first. |
| Task | A concrete deliverable, such as a guidance change or an asset, and how to check it. |
| Investigation | The question and the result to bring back, such as a finding or a sketch to try. |

Set the native issue type for Feature, Bug and Task. Ideas and investigations use the `idea` or `investigation` label instead. Remove the old type or label on reclassification. Add `polish` to work that refines what already works without adding a capability. Report metadata you cannot apply.

A follow-up links to where it arose. See [board fields](ticket-board.md) for status, priority, size and readiness.

## Issue or spec

Keep the scope, checks and links in the issue. Use an [accepted spec](../meta/writing/specs.md) when decisions, shared behaviour or edge cases must survive across sessions or issues. Link the issue and spec both ways. Fold decisions from comments into the issue or spec that owns them.

Use native sub-issues for pieces that can be delivered and judged on their own, and a checklist for steps within one deliverable.
