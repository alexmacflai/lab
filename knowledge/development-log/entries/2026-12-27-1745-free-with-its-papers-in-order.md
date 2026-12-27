---
kind: report
description: Word instrument gets its licences, a new preview and a published place on the lab, all three in one round.
project: dictionary
---

# Free, with its papers in order

## Summary
Word instrument is a dictionary where one word is shown through five lenses. This round settled how it is licensed, credited its sources in the repository, and marked it as published.

## Why
The dictionary was built from other people's open work: meanings from WordNet and Wiktionary, sounds from eSpeak NG. Each comes with conditions. The page had credited them since About was made, but the repository had no licence of its own, and one of the conditions reaches the code.

## How
The sources' own texts were read again. Two had been left open a week earlier. The hyphenation patterns turned out to allow any use that keeps their notice. Datamuse, which knows the words found beside a word, publishes no licence for its results and asks only to be acknowledged.

The larger question, the code, had in effect been answered already. Alex had written the licence into their design for About two days before.

## Decisions
- **GPL-3.0 for the code, CC BY-SA 4.0 for the design, the content and the word data.** The first follows from eSpeak NG, the second from Wiktionary. Replacing eSpeak NG, or going back to the home-made voice, would have avoided the GPL and read words less well.
- **Only this prototype.** The rest of the lab does not ship eSpeak NG, so it is left as it was.
- **WordNet's notice travels with the data.** It asks to appear on every copy, so a link was not enough.
- **A new preview.** The old one dated from 19 December, before the final design.
- **Dated the day it was published.** The lab dates a piece by the day it was started, 16 December here. Alex moved it to 27 December, which puts it at the top of the index.

## Alex
- "Let's do the 3 for word instrument, shall we? Check the licenses stuff first"
- "Wait, let's change the date of the word instrument, use today as date"

## Learned
- A decision can sit in a design. The tickets still called the licence undecided while the page already stated it.

## Sources
- Tickets [#49](https://github.com/alexmacflai/lab/issues/49), [#62](https://github.com/alexmacflai/lab/issues/62), [#63](https://github.com/alexmacflai/lab/issues/63), [thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33gRkavpouv6JqLWEMGyBboXj)
- Name at the time: Word instrument
- Provenance: live
