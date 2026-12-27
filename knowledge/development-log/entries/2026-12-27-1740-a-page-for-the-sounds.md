---
kind: report
description: Word instrument gets a page for its sounds, in two views: Earcons, drawn as marks and waveforms, and Articulations, fifteen faces that speak.
project: dictionary
---

# A page for the sounds

## Summary
Word instrument is a dictionary where one word is shown through five lenses. It now has a page that shows its sounds on their own, in two views. Earcons draws and plays every interface sound. Articulations shows the fifteen positions of the mouth, each with the sounds made in it.

## Why
The gallery had been the ticket all along. It waited while the sounds themselves were planned on paper and remade. With the library settled, Alex designed both pages in Figma and asked for them to be built.

## How
**Earcons.** Each sound sits in a small frame, a scale of pitch on its left and a line of time under it. It is drawn two ways. The mark is Alex's notebook notation, redrawn in Figma: a dot for a tap, a slanted stroke for a tick, three thin lines for metal, a wedge that droops for a word let go. The waveform is measured from the sound itself, which the page renders in silence when it opens. While a sound plays, the part already heard turns mint.

**Pairs.** Sounds that are two directions of one thing share a row and nothing else is put on it: Type and Type delete, Select and Deselect, Favourite and Unfavourite. Hold heart has a row to itself.

**Repeating.** Five sounds are heard in runs in the dictionary, seldom alone: typing, deleting, the tick, the step and the riffle. Those repeat as the pointer is dragged across them or scrolled sideways.

**Articulations.** Fifteen wireframe faces, the same one Pronounce uses. A click on a face says its sounds one after the other. A click on a symbol says that one. The face at rest says the alphabet and takes the position of each sound as it goes. A consonant is said with a neutral vowel after it, since a "p" alone is hardly a sound, and the face moves from the consonant to the vowel as it says them.

**One page, not two.** They were first built as two pages with a link between them. In the artifact Alex tests in, going from one to the other was slow, because every file was fetched again. They became two views of one page, and the voice, which is large, is fetched in the background while the first view is already on screen.

## Decisions
- **A drawing is a guide, not a measurement.** The marks stay as designed even where the sound has since changed. Only Riffle and Favourite were redrawn, because the sounds they showed no longer exist: the riffle is three falling ticks now, and the favourite four knocks.
- **One face at a time.** Starting a face stops the one before.
- **Click, not hover.** Alex was unsure which was best for the faces. The design's own words say click.
- **The door was already there.** About lists Earcons among the experiments, a title without a link, waiting for the page. Claude built the pages, missed that, and asked Alex where they should open from.

## Alex
- "The earcon visual representation is not exact. It's a guidance representation of the sound."
- "Things are like the two directions are always together, and they're not shown with anything else in the row."

- "What do you mean nothing links to it.", when told the pages had no way in

- "For the faces, they should animate too, no? Like f and v is not only f and v, but it says \"ffffe\" \"vvve\", right?"

## Output
- 17 earcons in 9 rows, each drawn two ways.
- 15 faces and 36 symbols.

![The Earcons page, each sound drawn as a mark in its frame](../captures/2026-12-27-1740-dictionary-earcons.png)

![The Articulations page, the resting face saying the letter F](../captures/2026-12-27-1740-dictionary-articulations.png)

## Learned
- The first gallery, two days earlier, drew the sounds from their audio and was rejected as a chart. The finished page shows both the drawing and the measurement, and lets the reader choose.

## Sources
- Pull request: [#125](https://github.com/alexmacflai/lab/pull/125), branch `claude/project-thread-2cev3y`
- Tickets and thread: [#102](https://github.com/alexmacflai/lab/issues/102), project thread "Explore the dictionary's sound gallery"
- Name at the time: Word instrument
- Provenance: live
