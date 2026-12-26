---
kind: report
description: Word instrument's b stops sounding like an f, thousands of words come apart, and the ring of forms loses its strangers.
project: dictionary
---

# A b that sounded like an f

## Summary
Word instrument is a dictionary where one word is shown through five lenses. This round corrected its words and voice: how a "b" sounds, how words split into parts, and which words count as forms of each other.

## Why
Three tickets had collected what the open data got wrong. In *disability*, the "bi" sounded like "fi". Words such as *decision* did not come apart. The ring of forms offered relatives that were not forms, and sometimes too many of them.

## How
**The b.** The synthetic voice put a hiss through the whole sound, where the voice it was compared with has only a low hum. A hiss at the lips is an "f". The new "b" hums, then opens into the next sound.

Claude cannot hear, so a speech recogniser listened to 22 words at two speeds. It got the consonant right in 3 of 44 readings with the old voice, 21 with the new one and 24 with the comparison voice. The new voice was never taken for an "f". Adding a small burst at the lips scored worse and was dropped.

**The parts.** About 2,400 words were split by hand. Then some 4,000 root meanings were read through, and about 2,100 rewritten. The data's first sense is often a strange one: the *smith* in *tinsmith* was a Rhodesian statesman, and the *top* in *toper* a stupa.

**The forms.** *Alligator* was a form of *ally*, and *treaty* of *treat*. Such words now stand apart, and about 680 missing forms were added, such as *wisdom* for *wise*. A first attempt let the added forms push better ones out of full rings, so *execute* lost *execution*. Added forms now come last.

## Decisions
- **A ring stops at eight forms.** The rarest leave first, by a short list written by hand, and a word left out keeps a ring of its own.
- **Compounds are not forms.** *Boatman* left the ring of *boat*, as *necktie* had left *neck*.
- **Unhappy is not a form of happy.** Compare already shows it as the opposite. Alex was asked, and chose to keep it there.

## Alex
- "let's do words and voice, all at once"
- "Sounds good. Merge", after being asked to listen to the "b"

## Output
- Words left in one piece: 5,652 before, 3,240 after.
- Words with no other form: 4,265 before, 3,575 after.
- Rings with nine or ten forms: 83 before, none after.

![Dissect showing decision split into de, cis and ion](../captures/2026-12-25-1426-dictionary-dissect-decision.png)

## Learned
- A machine that listens can show that a sound is wrong. It cannot say that it sounds good: that was left to Alex.
- The new meanings came from Claude's own knowledge and were not each checked against a dictionary, the same doubt Alex raised [four days earlier](2026-12-21-2357-did-you-come-up-with-it.md).

## Sources
- [PR 123](https://github.com/alexmacflai/lab/pull/123), [#76](https://github.com/alexmacflai/lab/issues/76), [#77](https://github.com/alexmacflai/lab/issues/77), [#81](https://github.com/alexmacflai/lab/issues/81), [thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33gEvMTgn5Exz8j1gghEv3zgM)
- Name at the time: Word instrument
- Provenance: live
