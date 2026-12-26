---
kind: report
description: Word instrument's sounds are planned on paper as points and lines, then remade from eight synth tones into sixteen clean knocks and ticks.
project: dictionary
---

# Drawing sound before making it

## Summary
Word instrument is a dictionary where one word is shown through five lenses. Every control in it makes a very short sound. This round began as a gallery page for those sounds and turned into a new sound library: sixteen sounds where there were eight, planned by Alex in a notebook before any of them was made.

## Why
The ticket asked for a page that shows and plays the sounds. Before building it, Alex wanted to agree how a sound is drawn at all. They remembered a book in which designers sketch sound as lines, curves and steps. Drawing the sounds showed that the library itself had no plan: eight sounds had been added one at a time, and their melodies were plain synth notes.

## How
**Looking for the book.** The book was never identified. What turned up instead: Material Design's sound attributes, Manuella Blackburn's paper on composing from Denis Smalley's vocabulary (time across, pitch up, shape for loudness and timbre), Kandinsky's *Point and Line to Plane* and Woolman's *Sonic Graphics*.

**Four charts, rejected.** Claude first drew the eight sounds four ways, all taken from the real audio: drawn shapes, a dotted recording, a loudness wave and bars on a ruler. Alex rejected all four as too much like measurement.

![Four chart-like ways to draw the eight sounds](../captures/2026-12-26-1605-dictionary-sound-four-ideas.png)

**Pictures.** The second round dropped the rulers: line gestures, points and planes, and small icons of the action. Alex asked which one Claude would pick. Claude proposed a mix: knocks as solid points, melodies as strokes, no icons, and the drawing traced in mint while the sound plays. Alex said yes.

![Three more pictorial ways to draw the sounds](../captures/2026-12-26-1605-dictionary-sound-pictures.png)

![The eight sounds as points and lines](../captures/2026-12-26-1605-dictionary-sound-points-and-lines.png)

**The notebook.** Alex then planned the whole library by hand, on two pages. Each sound sits in a small frame, time across and pitch up, drawn with a vocabulary of their own: pitch as height and slope, weight as thickness, duration as dot or dash, speed as spacing, texture as line, triple line, outline or dots. The pages also named sounds the prototype did not have: typing, a riffle for moving through words, and a heart that fills as it is held.

**The gaps.** Some controls made a sound that the notebook did not mention: hovering, the ring, Tab and Escape, showing examples. Alex asked for them to be fitted into the plan. Each took the sound whose meaning it shared, and hovering went silent.

**Making them.** The melodies were rebuilt as struck objects: a knock with a short ring, not a held note. Claude cannot hear, so each sound was rendered to a file and measured for length and loudness, and a script pressed every control to confirm which sound it called. The riffle came out about 13 dB quieter than the rest and was raised. How they sound is Alex's to judge.

**The first listen.** Alex heard them and sent most of them back. Following the word "foley", Claude had built the knocks and the riffle out of noise, and the result was grainy where it should have been calm. The index and the sideways drag had lost the heavier click they had before. The favourite began with a low thump, the unfavourite rang like metal, and the favourites opened too high. In the second pass the grain came out: the riffle became three light ticks, the old step returned to the index and the drag, the thump was dropped, and the hover that shows a word's parts got its tick back. Only the held heart passed untouched.

## Decisions
- **Draw before building.** The gallery page waits until the library is settled.
- **Pictures, not charts.** No rulers, axes or measurements in the drawings.
- **One meaning per sound.** Tick is a control moving one value. Riffle is one word giving way to the next. Select and Deselect are opening and going back.
- **Hovering a row is silent, but a reveal ticks.** Claude first silenced all hovering. Alex wanted the tick back where resting on the word shows its parts.
- **Clean before foley.** When the two pull apart, minimal and calm wins over tactile.
- **The dial keeps its sound.** Claude read "Mode up" and "Mode down" in the notebook as new sounds. They were the dial's ticks as they already were.
- **The ring's current form plays Dull.** Choosing what is already chosen goes nowhere.

## Alex
- "I remember some book a while ago where creatives sketch sound like linear line, or curve, or stepped, or going upwards or downwards."
- "I'd rather have something a bit more pictoric than spectrograms and shit like that"
- "What do YOU think?", after being shown three options with a recommendation
- "mechanic, zen, minimal" and "tactile, precise, foley", the notebook's words for the character
- "mode up and down is the same we have. Rotating the dial in one direction or another"
- "It should be minimalistic and zen. And yeah, I know I wanted to do it tactile and foley, but you made it too grainy, and I don't like it."
- "The holding the heart to change modes is great."

## Output
- Sounds: 8 before, 16 after.
- The longest, saving a word, lasts under a fifth of a second.
- A first, playable draft of the gallery page was set aside and is not in the repository.

## Learned
- Claude's first drawings answered "how is sound measured" when the question was "how is sound sketched". Asking for the designer's opinion, not three options, ended the round in one message.
- Two notebook pages in the designer's own marks settled what the sounds are for. Adding them one at a time never had.
- The design guide said three notes for saving a word while four were played. Nobody had noticed, since no one place showed all the sounds.

- "Foley" was taken as an instruction to add noise. It was a word for how the sounds should feel, and the character line beside it, minimal and zen, was the stronger one.

## Sources
- Pull request: [#125](https://github.com/alexmacflai/lab/pull/125), branch `claude/project-thread-2cev3y`
- Tickets and thread: [#102](https://github.com/alexmacflai/lab/issues/102), project thread "Explore the dictionary's sound gallery"
- Name at the time: Word instrument
- Provenance: live
