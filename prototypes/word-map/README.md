---
title: Word map
description: A map of a hundred common words that come apart as you zoom into them, from stem to single letters.
date: 2026-12-14
listed: false
tags: Pointer, Gesture, Typography, Motion, Sound
---

# Word map

A hundred of the most common words in English, scattered on black, on a map with no edges. The more common a word, the larger it is set. Zoom into one and it comes apart in steps, from the whole word to its stem, its morphemes, its syllables and its letters, while the words around it move over to make room. Point at a word and lines run to the words that are similar or opposite to it.

The words are the hundred most common ones in Word instrument's dictionary that have at least two morphemes and two syllables, leaving out one swear word. How common a word is comes from the `wordfreq` Python package. `words.js` holds the words, their pieces and the sources to credit. The pieces, their meanings and the choice of related words were edited by hand for this map, so they can differ from Word instrument's.

## How to use

- Drag anywhere to move around the map. It has no edge: keep going any way and the same words come round again. Hold Shift and scroll to zoom the whole map, or pinch where there is no word. It zooms out as far as one whole round of the words.
- The words float a little around their places. Near the pointer they grow brighter and move out of its way, and so do the faint points of the map behind them. While you read a word, the others keep to their places.
- Scroll up on a word, or pinch outwards on it, to take it apart one step at a time. Scroll down or pinch inwards to close it again. A step that would look the same as the one before is skipped: *really* goes from the word to *real·ly* and then to its letters, while *international* goes through all five.
- Above the word you point at, a row of marks shows the steps it can be taken apart to, with an orange marker and the name of the step it is at.
- What a word shows under the pointer depends on how far it is taken apart. Whole, it shows only its lines. Taken apart, the part under the pointer turns orange, with a line under it: a morpheme has its meaning below, a syllable its sound, and a letter nothing. At the stem step, a part made of several morphemes, such as *nation* in *international*, has no meaning to show.
- Point at a word and white lines lead to up to three similar and three opposite words, with the kind of relation written near the word you are pointing at. A related word that is not on the map appears in grey for as long as the line is there. A few words have no lines.
- Move away and the word closes, and its neighbours go back to their places. Clicking does nothing.
- A touch screen has no pointer to rest on a word, so a tap reads it. Once it is taken apart, tap another of its parts to read that one. Tap an empty part of the map to let it go. Two fingers on a word take it apart.
- There are two sounds: a tick when you reach a word or another of its parts, and a step that is higher the further a word is taken apart and lower as it closes. Browsers allow sound only after the first click, tap or key press.
- Where the system asks for reduced motion, every change is immediate and nothing floats or gives way.
- D shows and hides the live values of the motion.
- Without a connection to Google Fonts, the map opens after a moment in the system's own typeface.
