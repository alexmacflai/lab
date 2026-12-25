---
title: Word map
description: A map of a hundred common words that come apart as you zoom into them, from stem to single letters.
date: 2026-12-14
listed: false
tags: Pointer, Gesture, Typography, Motion, Sound
---

# Word map

A hundred of the most common words in English, scattered on black. Zoom into one and it comes apart in steps, from the whole word to its stem, its morphemes, its syllables and its letters, while the words around it move over to make room. Point at a word and lines run to the words that are similar or opposite to it.

The words are the hundred most common ones in Word instrument's dictionary that have at least two morphemes and two syllables, leaving out one swear word. How common a word is comes from the `wordfreq` Python package. `words.js` holds the words, their pieces and the sources to credit. The pieces, their meanings and the choice of related words were edited by hand for this map, so they can differ from Word instrument's.

## How to use

- Drag anywhere to move around the map. Hold Shift and scroll to zoom the whole map, or pinch where there is no word.
- Scroll up on a word, or pinch outwards on it, to take it apart one step at a time. Scroll down or pinch inwards to close it again. A step that would look the same as the one before is skipped: *really* goes from the word to *real·ly* and then to its letters, while *international* goes through all five.
- Point at a word to read it. The meaning of the morpheme under the pointer shows below, and the sound of its syllable above. The piece in orange is the morpheme or, once the word is split into syllables, the syllable.
- White lines lead to up to three similar and three opposite words, with the kind of relation written near the word you are pointing at. A related word that is not on the map appears in grey for as long as the line is there. A few words have no lines.
- Move away and the word closes, and its neighbours go back to their places.
- Click a word to keep it as it is, lines included, while you move around. Click an empty part of the map, or press Escape, to let it go. Clicking another word keeps that one instead.
- On a touch screen, tap a word to open and keep it, tap another of its pieces to read that one, and tap an empty part of the map to let it go. Two fingers on a word take it apart.
- There are three sounds: a tick when you reach a word or another of its pieces, a step that is higher the further a word is taken apart and lower as it closes, and a two-note lock when you click to keep a word. Browsers allow sound only after the first click, tap or key press.
- Where the system asks for reduced motion, every change is immediate.
- D shows and hides the live values of the motion.
- Without a connection to Google Fonts, the map opens after a moment in the system's own typeface.
