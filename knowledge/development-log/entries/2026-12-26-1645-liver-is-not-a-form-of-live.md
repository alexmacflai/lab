---
kind: report
description: Alex finds liver among the forms of live, and 283 words that only look related leave each other's rings.
project: dictionary
---

# Liver is not a form of live

## Summary
Word instrument is a dictionary where one word is shown through five lenses. One of them is a ring of the word's other forms, such as *happy* and *happiness*. This round removed 283 words from rings where they did not belong.

## Why
Alex opened the ring of *live* and found *liver* in it. The open data was not wrong: WordNet, one of its sources, also lists a rare *liver*, someone who lives in a place. But the dictionary shows the organ.

## How
[The review of the day before](2026-12-25-1426-a-b-that-sounded-like-an-f.md) had read by eye only the words that WordNet does not tie, and trusted the rest. This time Claude read the rings themselves, all 5,562 of them, against the meaning each word shows.

The wrong ties were of two kinds. Some words share only their spelling: *kit* and *kitten*, *rug* and *rugged*, *tow* and *tower*. Others share an old origin and have since gone separate ways: *hospital* and *hospitality*, *import* and *important*.

Parting them had side effects. With *popular* and *population* apart, the smaller group suddenly let in *pop*. *Prince* gained *principal* the same way, and *temperate* lost *temperance*. The rings were compared before and after, and these were put right by hand.

## Decisions
- **Meaning decides, not origin.** A form has to share the meaning the dictionary shows.
- **Doubtful pairs stay.** 49 pairs such as *custom* and *customer* have drifted but still touch, and Alex chose to keep them.
- **Jar keeps jarring.** It was on the list of 284 by mistake: the dictionary shows *jar* as the verb, to be incompatible.

## Alex
- "Another bug: why is liver a form of to live? And what other forms are you still mixing in our dictionary?"

## Output
- Wrong ties removed: 283.
- Words with no other form: 3,575 before, 3,774 after. *Kit* and *rug* now stand alone.

## Learned
- A trusted source answers a different question. WordNet ties senses, and the ring shows words.
- The plain *-ly* and *-ness* words were read only in part, so a few strangers may remain.

## Sources
- [PR 127](https://github.com/alexmacflai/lab/pull/127), [thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33gL3bUF2qap7hs2U29ijY85c)
- Name at the time: Word instrument
- Provenance: live
