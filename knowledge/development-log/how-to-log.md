---
kind: instruction
description: How to write a development log entry, name its subproject, quote Alex, and keep the subprojects and stories current.
---

# How to log

Write one entry per task in `entries/`, in the same pull request as the work. A pull request says what changed; an entry says why, how and what it meant. Skip only fixes with nothing to tell, and check those with `--nothing-to-log`.

- Write it before opening the pull request. Update it with each round of Alex's feedback until the merge.
- Log side pieces, sketches and rejected explorations too, even when nothing is merged, in the next pull request of their subproject.

## Entry

Start with `python3 knowledge/tools/adf.py log-stub`. Name it `YYYY-MM-DD-HHMM-<topic>.md`, in Alex's local time. Set `project` to an ID from [subprojects.md](subprojects.md), a list of IDs, or `repo` for changes to the whole lab.

Sections, in order, leaving out any that are empty:

1. **Summary**: what was made, for someone who has never seen the lab.
2. **Why**: the trigger, and the problem or feeling behind it.
3. **How**: the process, dead ends and changes of direction.
4. **Decisions**: each choice, what was rejected and why.
5. **Alex**: what they wanted, pushed back on or changed their mind about, in quotes.
6. **Output**: captures and numbers.
7. **Learned**: surprises and failures.
8. **Sources**: pull request, tickets, thread, the prototype's name at the time, and `live` or `reconstructed`.

## Quotes

- Pick lines that are interesting or useful. Never paste conversations.
- Quote exactly. Mark any reading of a feeling or motive as `inferred`.
- The log is public. Leave out private life, other people, clients, accounts and anything said in confidence.

## Subprojects

- Add a subproject to the register with its first entry, even if it is only a sketch outside the repository.
- When a name or folder changes, update the register in the same change. Never change an ID or an old entry's names.

## Stories

- When a phase of a subproject ends, add a chapter to its file in [story/](story/README.md).
