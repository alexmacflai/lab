---
name: define-ticket
description: Shape a lab idea or ticket into something ready to deliver.
---

# Define ticket

Turns an idea or loose ticket into a checkable deliverable, or names the decisions it still needs.

## When to use

- The user asks to define, refine or break down an idea or ticket.

## Inputs

- The issue, its comments and any evidence, such as sketches or references.

## Read first

- [tickets.md](../../../knowledge/agents/tickets.md) and [prototypes.md](../../../knowledge/product/prototypes.md).

## Steps

1. Read the issue, its parent bucket, its comments and the prototype's README. Check existing specs for earlier decisions.
2. Use [start-task](../start-task/SKILL.md) to set the outcome and checks in the issue. Use [write-spec](../write-spec/SKILL.md) where behaviour needs lasting agreement, such as a new prototype's first version. Split pieces that can be judged on their own into sub-issues.
3. Use [to-ticket](../to-ticket/SKILL.md) to update the issue, keeping its links, and to reclassify it from idea when it has taken shape. Relink it if another bucket fits better.
4. Leave it in Backlog. Move it to Ready only when the user releases it and the criteria in [ticket-board.md](../../../knowledge/agents/ticket-board.md) are met.

## Done when

- The issue has a checkable outcome, or lists the specific decisions it still needs from the user.
