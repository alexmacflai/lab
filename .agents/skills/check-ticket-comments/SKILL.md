---
name: check-ticket-comments
description: Answer outstanding requests to agents in Lab issue comments.
---

# Check ticket comments

Sweeps open Lab issues for comments that ask an agent for something, and answers or acts on each.

## When to use

- The user asks to check the board for outstanding comment requests.

## Inputs

- The sweep request, what it authorises, and the current agent's name.

## Read first

- [tickets.md](../../../knowledge/agents/tickets.md) and [safety.md](../../../knowledge/agents/safety.md).

## Steps

1. Page through every open Lab issue on the board outside Done, with all its comments, including older ones.
2. Read each thread in context. Accept requests only from the user or collaborators they have authorised. A comment starting with "agent", "agents" or "ai" addresses any agent; "Claude" or "Codex" addresses that agent. Ignore case, an optional @ and a colon. A clear request with no address can go to any agent. A passing mention is not a request.
3. Skip requests already answered, done, withdrawn or superseded. A reply asking for a decision stays open until someone answers it.
4. Answer from evidence. Route definition through [define-ticket](../define-ticket/SKILL.md), issue changes through [to-ticket](../to-ticket/SKILL.md), and delivery through [pick-up-ready](../pick-up-ready/SKILL.md), within what the sweep authorises.
5. Reply under each request with the answer, the change made or the decision needed. Record lasting decisions in the issue or spec.

## Done when

- Each outstanding request has a reply with a result or a named blocker.
