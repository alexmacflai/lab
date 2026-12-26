---
kind: report
description: Word instrument learns to speak with a voice like early speech synthesisers and a wireframe mouth, tuned by an agent that cannot hear.
project: dictionary
---

# A voice from the seventies

## Summary
Pronounce can now speak any word, in a robotic voice, while a wireframe mouth shapes each sound.

## Why
Alex remembered the speech machines of the 1970s, and a band that had used that kind of voice. It suited a lab instrument better than a natural one.

## How
**The voice took five attempts.** Claude's own synthesiser was hard to follow. An existing program, eSpeak, was clear but too polished. Roughening it did not bring back the old sound. The answer joined two programs: eSpeak reads the word and says which sounds it has and when, and a synthesiser from Klatt's 1980 design makes them. On its first try it said "intropechon". Matching its loudness to eSpeak's, moment by moment, fixed most of it.

Claude cannot hear. Every fault came from Alex's ear and was then measured: "ness" that sounded like "less", syllables with no stress, a "k" that came out as "ch".

**The mouth went the other way: more, then less.** Teeth, a tongue and fifteen positions made it look like an illustration. Alex asked for the small screen of a synthesiser. It became dots, solid shapes, and teeth or a tongue only in the sounds that use them.

## Decisions
- **Stress is a step up in pitch**, flat within each syllable, so it stays a machine.
- **The rounder "o" goes taller, not wider.**
- **Tried and removed:** a scale beside the mouth, the name of each position, a letter that lit up as it was spoken, a line of phonetics under the face, and the dot effect over the whole page.

## Alex
- "Do you know this old robotic? These voice synthesizers, very old"
- "I like the more synthy vibe that the previous voice had. This is more recognisable, but more high definition."
- "like if this is shown on a small screen of a synth, like the microfreak or the op-1"
- "It's reading intropeCHon instead of introspecTshon"
- "The mint on specific character when playing is very very distracting."

## Output
- ![First set of positions, with teeth and tongue](../captures/2026-12-19-0147-dictionary-mouth-first.png)
- ![The mouth with the scale and name that were removed](../captures/2026-12-19-0932-dictionary-mouth-scale.png)
- ![The fifteen positions as approved](../captures/2026-12-19-0946-dictionary-mouth-positions.png)

## Learned
- Copying a sound's measurements was not always enough. The "k" was fixed two days later by borrowing that instant from eSpeak's own audio.

## Sources
- [PR 57](https://github.com/alexmacflai/lab/pull/57), [PR 70](https://github.com/alexmacflai/lab/pull/70), [#45](https://github.com/alexmacflai/lab/issues/45), [#51](https://github.com/alexmacflai/lab/issues/51), [#69](https://github.com/alexmacflai/lab/issues/69), [The dictionary's first thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33gK2npQB5EbRFsHLg7kACmPo)
- Provenance: reconstructed
