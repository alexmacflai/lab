---
kind: report
description: Word instrument becomes a dictionary you can search, where typing moves you through the index instead of filtering it.
project: dictionary
---

# An index that never filters

## Summary
The one-word instrument became a small dictionary. You type, and a list of words moves under a fixed point, like a tape under a needle.

## How
First came 31 words, chosen to be awkward in different ways, and a way to step from one to another. When Alex then asked about search, Claude took the question as an order and began building it. Alex stopped it, and "a question is not a go-ahead" became a rule.

The search itself followed Alex's written concept in twelve sections. A word that isn't in the dictionary still gets a place in the alphabet: its letters drift, followed by three question marks. The first version of that drift was too smooth, and was made coarser.

## Decisions
- **Typing never filters.** It moves you to a place in the alphabet, with the neighbours still there.
- **An unknown word is not an error.** No red, no shaking, no empty page.
- **"Type a word"** won over "Enter a word", and the level is called Find, a verb like the rest.
- **Low-resolution motion for what is strange, smooth motion for what moves.**
- **The index dial is twice as fine as the lens dial.**

## Alex
- "Typing moves the user to a position within the dictionary. It never filters the dictionary into a separate collection of results."
- "Individual letters float subtly and independently, as though they cannot settle into a coherent word."
- "Remember the art direction. Lab, utility, precision, terminal, not fancy smooth animations."
- "I like a more dull thud when typing when you fall into no entry"

## Output
- ![The index in its states, with the first placeholder](../captures/2026-12-19-1529-dictionary-index-states.png)

## Sources
- [PR 58](https://github.com/alexmacflai/lab/pull/58), [PR 61](https://github.com/alexmacflai/lab/pull/61), [#46](https://github.com/alexmacflai/lab/issues/46), [#47](https://github.com/alexmacflai/lab/issues/47), [#53](https://github.com/alexmacflai/lab/issues/53), [The dictionary's first thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33gK2npQB5EbRFsHLg7kACmPo)
- Provenance: reconstructed
