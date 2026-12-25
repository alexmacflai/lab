---
title: Word map
description: A speculative dictionary as a map rather than a list: a hundred common words you wander between and zoom into, until each comes apart into stem, morphemes, syllables and letters.
date: 2026-12-14
status: published
tags: Pointer, Gesture, Typography, Motion, Sound
---

# Word map

A hundred of the most common words in English, scattered on black like a type specimen, on a map with no edges. The more common a word, the larger it is set: a few are huge and most are small. Zoom into one and it comes apart in steps, from the whole word to its stem, its morphemes, its syllables and its letters. As it does, it grows to fill the screen, its letters widen from condensed to full width, and the other words fall back almost to black. Point at a word and lines run to the words that are similar or opposite to it.

The words are the hundred most common ones in Word instrument's dictionary that have at least two morphemes and two syllables, leaving out one swear word. How common a word is comes from the `wordfreq` Python package. `words.js` holds the words, their pieces and the sources to credit. The one typeface is Instrument Sans, in `fonts/` with its licence, the SIL Open Font License; the phonetic letters it lacks come from Noto Sans, through Google Fonts. The pieces, their meanings and the choice of related words were edited by hand for this map, so they can differ from Word instrument's.

## How to use

- The page opens under a veil with the controls. Click or tap it to start: a browser plays no sound before that.
- The map then shows what it does: the word in the middle comes apart, stands a moment and closes. Anything you do first calls that off.
- Drag anywhere to move around the map. It has no edge: keep going any way and the same words come round again. Hold Shift and scroll to zoom the whole map, or pinch where there is no word. It zooms out as far as one whole round of the words.
- The words float a little around their places. Near the pointer they grow brighter and move out of its way. While you read a word, the others keep to their places.
- Scroll up on a word, or pinch outwards on it, to take it apart one step at a time. Scroll down or pinch inwards to close it again. A step that would look the same as the one before is skipped: *really* goes from the word to *real·ly* and then to its letters, while *international* goes through all five.
- Above the word you point at, from its left edge, a row of marks shows the steps it can be taken apart to, with a taller mark and the name of the step it is at.
- A word taken apart grows around the letter under the pointer, and moves only as far as it takes to stay on screen.
- What a word shows depends on how far it is taken apart. Whole, it shows only its lines. Taken apart, every part has a rule under it and, hanging from the rule, the meaning of a morpheme or the sound of a syllable; letters have none. The part under the pointer turns orange, the only orange on the page, and its rule and caption are in full light. At the stem step, a part made of several morphemes, such as *nation* in *international*, has no meaning to show.
- Point at a word and white lines grow to up to three similar and three opposite words, with the kind of relation written near the word you are pointing at. A line to a similar word is whole and ends in a point; a line to an opposite word is broken and ends in a ring. A related word that is not on the map appears in grey for as long as the line is there. A few words have no lines.
- Move away and the word closes, and its neighbours go back to their places. Clicking does nothing.
- A touch screen has no pointer to rest on a word, so a tap reads it. Once it is taken apart, tap another of its parts to read that one. Tap an empty part of the map to let it go. Two fingers on a word take it apart.
- There are two sounds: a tick when you reach a word or another of its parts, and a step that is higher the further a word is taken apart and lower as it closes. Browsers allow sound only after the first click, tap or key press.
- Where the system asks for reduced motion, every change is immediate and nothing floats or gives way.
- D shows and hides the live values of the motion.
- Without a connection to Google Fonts, the phonetic letters are set in the system's own typeface.
