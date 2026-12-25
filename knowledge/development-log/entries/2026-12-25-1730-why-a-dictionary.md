---
kind: report
description: Word instrument gets an About page, and with it the reason it exists, a dictionary app that stopped being free.
project: dictionary
---

# Why a dictionary

## Summary
Word instrument is a dictionary for exploring one word at a time. It now has an About page, designed and written by Alex in the end, which shows its controls, says why it was made, links to the experiments around it, and credits its sources.

## Why
The prototype named nobody and explained nothing, and its credits were only in the repository. The log had the same gap: it knew how the dictionary was made and not why.

## How
Claude drafted a page from the tickets, with a how-to, a table of gestures and all five early prototypes. It left two blanks, for the why and the who. Alex cut the page down to the why, the who and links, and then told the story in one go. The text keeps its order and most of its words.

The first build fitted one screen: small grey labels over each section, two columns of links, a rule above the credits. Alex asked for fewer AI tells in the design and the words, pointed to the tone of voice written down for the portfolio, and noted the instructions were missing. The second version drops the labels, the columns and the rule. It is set like the dictionary itself, with its name at the size of a word being read, and it scrolls.

Alex then asked for the page in four parts to switch between: why, who, instructions and licence. Their names sit under the title, with the mint mark the instrument uses for the current place.

Then Alex stopped steering and drew it: five mockups with the final design and every word. Controls come first, each with a picture. The why is told in Alex's own sentences, with the lines that matter set in mint italic serif. The who shrinks to two grey lines under it. The pictures in the mockups were screenshots, and Alex asked for cleaner ones. Claude captured each control from the prototype itself with everything else hidden, once for wide screens and once for phones. The same message asked for the title and Mute button to come off the five early prototypes.

Last, Alex moved the early sketches inside the prototype. Word sonar, Word strata, Word dial and Word caliper, which Alex asked to add, now live in its `experiments` folder and open from About, with no header at all.

## Decisions
- **A word in the corner of the index**, not in the modes, where the word being read should stand alone.
- **The instructions live here.** Claude first left them out. They are a short list of what to do to the word, worded for a mouse or for a finger.
- **The prototypes belong to the why.** One list of five, the three that came before and the two that came out of it, each with a few sentences.
- **Four of the five early prototypes.** Claude left out Word caliper because some of its selections said nothing. Alex liked it and asked for it back. Word bench only combined the others.
- **The sound gallery stays out, for now.** Claude had suggested linking it from here. Alex had never asked for that. In Alex's design it is listed under Experiments as Earcons, without a link until it exists.
- **Pictures, not live controls.** Alex offered images, videos or blocks you can use. Captures of the real controls cannot drift from the design and fit a phone with a set of their own.
- **Alex's design replaced Claude's.** Three rounds of direction came closer each time. The mockups settled it in one.

## Alex
- "Make the design and content have less AI tells"
- "let's have segmented content in about"
- "And you haven't added the instructions anywhere"
- "Here it is, design, content, etc."
- "Whatever you do, make it clean too, so you only see the elements you need to see on each image/block, unlike my screenshots"
- "The experiments (not counting word map or daisy bell choir) should be part of the word instrument one."
- "It has to hold sound and explorations? Where are you getting that from? It does NOT"
- "it was free until one day it was not free anymore. And I had saved favorite words there, and I was pissed."
- "something I miss in dictionaries are things like morphemes, which helps you understand how words are made"
- "would it be a better way to explore a language in a visual, interactive way?"

## Output
![The About page](../captures/2026-12-25-1730-dictionary-about.png)

## Learned
- When the person asking is the designer, a mockup ends a discussion that descriptions keep open.
- The favourites, the parts of a word and the opposites all answer something in this story, which was told only after they were built.

## Sources
- [#103](https://github.com/alexmacflai/lab/issues/103), [#54](https://github.com/alexmacflai/lab/issues/54), [#64](https://github.com/alexmacflai/lab/issues/64), [#118](https://github.com/alexmacflai/lab/issues/118), [thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33g66MT3mRJesdRVJsK24fqWp)
- Name at the time: Word instrument
- Provenance: live
