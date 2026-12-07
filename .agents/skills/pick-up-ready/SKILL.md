---
name: pick-up-ready
description: Pick up Ready tickets from the Lab board and deliver them.
---

# Pick up ready

Takes Ready issues from the Lab board and delivers them through branches and pull requests, as far as the user's instruction allows.

## When to use

- The user asks to pick up work from the board.

## Inputs

- The pickup instruction: which tickets or how many, and whether to push, open pull requests and merge.

## Read first

- [tickets.md](../../../knowledge/agents/tickets.md), [ticket-board.md](../../../knowledge/agents/ticket-board.md) and [parallel-work.md](../../../knowledge/agents/parallel-work.md).

## Steps

1. List open Lab issues with Status Ready, paging through all of them. Skip any that are claimed or have a branch or pull request. Skip any blocked by an open issue, unless that issue is in the same batch and delivered first. Order by Priority, then board order.
2. Before starting each, recheck it is still Ready and unclaimed, then set In progress.
3. Work in its own worktree and branch. Bugs never share a branch with other types. Follow [start-task](../start-task/SKILL.md), the rules for the work it changes, and [verify-work](../verify-work/SKILL.md).
4. Go as far as the instruction allows. Link each pull request to the issues it completes, with `Closes #n`, and set In review when it enters checks or review.
5. Set Done only after the merge and the issue's closure are verified. Set Blocked and record the blocker on the issue when work cannot go on, then move to the next ticket.

## Done when

- Every picked ticket is Done or In review, or is reported with its blocker.
