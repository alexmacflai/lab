---
title: Daisy Bell choir
description: An exploration of voice synthesis and mouth articulation: fifteen wireframe mouths sing Daisy Bell in close harmony, each holding one position of the lips.
date: 2026-12-20
status: published
tags: Pointer, Sound, Motion
---

# Daisy Bell choir

An exploration of voice synthesis and mouth articulation. Fifteen wireframe mouths fill the screen. Fourteen hold one position each of the lips, teeth and tongue, and the one in the middle is at rest. Together they sing the chorus of Daisy Bell, the first song a computer sang, with a synthesised voice in late-fifties close harmony.

The middle mouth sings the tune. The four around it sing the words with it in harmony. The other ten keep the rhythm, each on a syllable of its own position ("bom", "doo", "la"), mostly during the words that contain its sound.

## How to use

- The page opens under a veil with these instructions. Click or tap it to start: a browser plays no sound before that.
- Hover over the middle mouth to hear the choir. The label under it shows the word being sung.
- Move away and the song pauses, and every mouth returns to its own position. Hover again and it carries on from the same place. Reloading the page starts the song from the beginning.
- Hover over any other mouth to hear it sing its own sound once.
- On a touch screen, tap a mouth instead of hovering. Tap it again, or tap elsewhere, to stop.
- Press `D` for live debug values.

On an upright screen the grid is three across and five down. If a sound file fails to load, the mouths still move but stay silent, and the error is in the console.

The voice is rendered ahead of time into `choir.wav` and `solos.wav`; `song.js` holds when each mouth sings. [tools/](tools/README.md) describes how they are made.
