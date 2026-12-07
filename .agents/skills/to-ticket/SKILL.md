---
name: to-ticket
description: Write, classify and register lab tickets on the Lab board.
---

# To ticket

Turns a request, idea or notes into GitHub issues on the Lab board, with type, bucket and board fields set.

## When to use

- The user wants to draft, register or update a ticket, or add an idea to the lab.

## Inputs

- The request, idea, notes or existing issue.

## Read first

- [tickets.md](../../../knowledge/agents/tickets.md), [ticket-board.md](../../../knowledge/agents/ticket-board.md) and [ticket-buckets.md](../../../knowledge/agents/ticket-buckets.md).

## Steps

1. Inspect the live board fields, issue types and labels. Search open and closed issues for an existing ticket or bucket before creating one.
2. Infer each ticket's type, content, Priority, Size and bucket. Keep the user's settled intent and wording; list open questions in the issue rather than answering them yourself. Split notes into one ticket per deliverable piece. Use Backlog for ideas and unreleased work.
3. For a draft, return title, body and metadata. To register, create the bucket if it is missing, write each issue, link it under its bucket with native sub-issues, add it to the board and set Status, Priority and Size.
4. Read back each issue and its board fields. If a write fails partway, keep the links made and retry only what is missing.
5. Report the links, the Priority and Size you chose, and any field you could not set.

## Done when

- The draft is usable, or every issue, its parent and its board fields have been read back and match the request.
