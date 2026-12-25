---
kind: report
description: Word instrument gets an About page, and with it the reason it exists, a dictionary app that stopped being free.
project: dictionary
---

# Why a dictionary

## Summary
Word instrument is a dictionary for exploring one word at a time. It now has an About page, which says why it was made, how to use it and who made it, links to the prototypes around it, and credits its sources.

## Why
The prototype named nobody and explained nothing, and its credits were only in the repository. The log had the same gap: it knew how the dictionary was made and not why.

## How
Claude drafted a page from the tickets, with a how-to, a table of gestures and all five early prototypes. It left two blanks, for the why and the who. Alex cut the page down to the why, the who and links, and then told the story in one go. The text keeps its order and most of its words.

The first build fitted one screen: small grey labels over each section, two columns of links, a rule above the credits. Alex asked for fewer AI tells in the design and the words, pointed to the tone of voice written down for the portfolio, and noted the instructions were missing. The second version drops the labels, the columns and the rule. It is set like the dictionary itself, with its name at the size of a word being read, and it scrolls.

Alex then asked for the page in four parts to switch between: why, who, instructions and licence. Their names sit under the title, with the mint mark the instrument uses for the current place.

## Decisions
- **A word in the corner of the index**, not in the modes, where the word being read should stand alone.
- **The instructions live here.** Claude first left them out. They are a short list of what to do to the word, worded for a mouse or for a finger.
- **The prototypes belong to the why.** One list of five, the three that came before and the two that came out of it, each with a few sentences.
- **Three of the five early prototypes.** Word bench only combined the others, and some of Word caliper's selections said nothing.
- **The sound gallery stays out.** Claude had suggested linking it from here. Alex had never asked for that.

## Alex
- "Make the design and content have less AI tells"
- "let's have segmented content in about"
- "And you haven't added the instructions anywhere"
- "It has to hold sound and explorations? Where are you getting that from? It does NOT"
- "it was free until one day it was not free anymore. And I had saved favorite words there, and I was pissed."
- "something I miss in dictionaries are things like morphemes, which helps you understand how words are made"
- "would it be a better way to explore a language in a visual, interactive way?"

## Output
![The About page](../captures/2026-12-25-1730-dictionary-about.png)

## Learned
- The favourites, the parts of a word and the opposites all answer something in this story, which was told only after they were built.

## Sources
- [#103](https://github.com/alexmacflai/lab/issues/103), [#54](https://github.com/alexmacflai/lab/issues/54), [#64](https://github.com/alexmacflai/lab/issues/64), [#118](https://github.com/alexmacflai/lab/issues/118), [thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33g66MT3mRJesdRVJsK24fqWp)
- Name at the time: Word instrument
- Provenance: live
