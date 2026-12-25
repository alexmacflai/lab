---
kind: report
description: Each lens gets a signature interaction, from a wheel of words that share a root to a ring of forms on right-click.
project: dictionary
---

# An interaction for each lens

## Summary
Every lens gained one gesture of its own, so that reading a word feels like handling an instrument.

## How
Alex dictated the whole design in one long note, thinking as they went. In Dissect, a dial of words turns beside the part you chose, and that part never moves: *intro* stays while *-duce*, *-vert* and *-spection* land next to it with their real spacing. In Transform, the endings turn on the big word itself, and where you stop becomes the word. Dragging moves up and down through the lenses, and sideways through meanings. A right-click opens a ring of forms.

The lenses were also put in order, by the size of what they look at: Compare, Define, Transform, Dissect, Pronounce.

## Decisions
- **Order by unit, not by task.** Alex asked whether verbs called for a sequence of actions. The scale from many words down to single sounds won.
- **Scrubbing on hover**, so that dragging stays free for the menus.
- **The word never moves**, whatever loads under it.
- **The title and the mute button were removed.**
- **Phones were put off** until the desktop version was right.

## Alex
- "I want it to be also a dial, but it's a dial of words."
- "only the thing that is selected is the only thing that doesn't move"
- "It's going to be a bit strange because they need to keep need to keep in mind the kerning as well."
- "I would do it based on its units. But because we are trying labels as verbs, would it make sense to do it as sequence of acitons instead?"

## Sources
- [PR 55](https://github.com/alexmacflai/lab/pull/55), [#44](https://github.com/alexmacflai/lab/issues/44), [The dictionary's first thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33gK2npQB5EbRFsHLg7kACmPo)
- Provenance: reconstructed
