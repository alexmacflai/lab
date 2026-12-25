---
kind: report
description: Each prototype gains a status, after Alex finds early explorations on the lab's public page that they never asked to publish.
project: repo
---

# Published, in progress, hidden

## Summary
Every prototype now says whether it is published, in progress or hidden, and the lab's page follows it.

## Why
Alex saw seven word prototypes on the public page that they had not asked to publish. They were marked as hidden, but only the portfolio followed that mark. The lab's own page listed everything that was merged, and Claude had told Alex they were hidden without saying so.

## Decisions
- **In progress is shown, with a label.** Unfinished is worth showing if it says so.
- **The early explorations were hidden, not deleted.** Alex first wanted to remove them, then thought of showing them in the dictionary's About page, as its history ([#118](https://github.com/alexmacflai/lab/issues/118)).

## Alex
- "Why are there prototypes that I haven't ask you to publish? Do not unpublish. Identify which ones"
- "Or maybe instead of removing, we add them to the about, as explorations"

## Output
- ![The lab's index with statuses](../captures/2026-12-25-1357-repo-index-statuses.png)

## Sources
- [PR 121](https://github.com/alexmacflai/lab/pull/121), [Show prototypes by their status](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33g42n7s2HMeWGYgUt5TQG2Ci)
- Provenance: reconstructed
