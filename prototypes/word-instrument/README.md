---
title: Word instrument
description: A dictionary entry for one word, read through five lenses: compare it, define it, transform it, dissect it and pronounce it.
date: 2026-12-16
listed: false
tags: Typography, Pointer, Sound
---

# Word instrument

The definitive version of the one-word dictionary explorations, for *introspection*. Each lens shows the word as that lens sees it, and only its own content, right under the word:

- **Compare** (synonymy): the nearest words growing to the left of a centre line and the opposite ones to the right.
- **Define** (semantics): its senses. An example and common phrases open under them.
- **Transform** (grammar): the same word as noun, verb, adjective and adverb. Under the word, a wheel of its forms turns past a fixed mark, and the form you stop on becomes the word in every lens.
- **Dissect** (morphology): its prefix, root and suffix standing apart, each over its kind and meaning. Under the picked one, a wheel of the words that share it: the piece stands still and the rest of each word turns past it.
- **Pronounce** (phonology): the syllables standing apart, sized and coloured by their stress, each over its sounds and an arrow for its stress. The word is spoken by two existing programs in a row. eSpeak NG reads the written word, any word, and says which sounds it is made of and how long each lasts. Klatt's formant synthesiser of 1980 then makes the sound, from one plain target per sound and a pitch that stays flat, apart from a step up on stressed syllables. Each syllable turns mint as it is spoken, and a wireframe mouth, drawn in coarse dots like the small display of a synthesiser, snaps to one of fifteen positions for each sound.

Every lens reads open data. The dictionary holds 22,456 words: the 3,563 of Princeton's core WordNet list, the 31 words first picked to be awkward in different ways, the other forms of all of them, such as *happily* and *happiness* for *happy*, 8,233 words added so that Compare's synonyms and antonyms are words the dictionary holds, and 3,086 added so that more words have at least three other forms in Transform. `tools/build-lexicon.js` builds them from five sources: WordNet for meanings, examples, synonyms, antonyms and related forms; Wiktionary, through Kaikki, for the words WordNet lacks, the pieces of a word and what each prefix and suffix means; Datamuse for the words most often found beside a word; the TeX hyphenation patterns for where the spelling breaks; and eSpeak NG for the sounds. A lens leaves out what the sources do not have, and that is often the antonyms. [tools/README.md](tools/README.md) says how to build and whom to credit.

The page loads the list of words first, `lexicon-index.js`, so that Find works at once. What the lenses show of a word is in `data/`, in alphabetical sections of 200 words. The page loads the section a word is in when the word is selected or opened, along with the sections before and after it.

## How to use

- The page opens on the dictionary: one line, waiting for a word. Type, and the index moves to the nearest entry. What you typed stays white, the rest of the word on offer is grey, and the entries before and after it show above and below. Nothing is filtered: the up and down arrows, the wheel, the tall dial or a click on a neighbour move through the whole index, and the word you land on becomes the text. Enter, or a click on the word, opens it in Define. A word with no entry takes its alphabetical place with its letters adrift, and cannot be opened. Tab takes the rest of a word on offer. A word that stands selected takes the same drag and right-click as the main word of a lens.
- Escape steps back: it closes an open control, then takes the keyboard off the words or the definition it was on, then returns from a word to the dictionary, then empties the dictionary's line.
- From a word, the top of the lens dial or a drag upwards past Compare returns to the dictionary, standing at that word.
- Backspace in the dictionary takes the last letter and no more, also from a word that stands selected whole, and brings the keyboard back to the line when it was elsewhere.
- A drag on the lens dial catches at each lens: it takes a short pull to leave one, and the dial rests a moment on arriving. One drag can pass several lenses but stops at Compare; Find takes a pull of its own.
- Favourites: a kept word has a heart to its left, outside the column of words: large and mint on the entry being read, middle-sized and grey on the entry either side, small beyond, and grey beside the word in a lens. Rest the pointer on a word that is not kept and a faint heart is offered; on a phone the word being read always has one. Click the heart to keep the word, and again to let it go: it fills one square at a time, in a snake from the tip up to the two lobes, and empties the same way back. Press and hold the heart and it fills in white from under the pointer outwards, ticking, until the index changes places with the favourites alone, where the hearts are pink. Shift and Enter keeps or lets go of the selected word, in the dictionary or in any lens; Shift and Space, in the dictionary, changes places with the favourites and back. A kept word's heart travels with it between the index and a lens. Favourites are kept in the browser's storage, so they are there on the next visit in the same browser.

- The word is the control. A quick click or tap goes to Pronounce. Rest on a piece in the middle of the word, or press and hold on a phone, and it lights up; click to open Dissect on it. Rest low on the stem (introspect) for a line under it; click to open Transform. From any lens, a click on the word returns to Define. In Dissect, a click picks a piece, and a click on the picked one returns to Define.
- Drag on the word, in any lens. Sideways compares: left towards the same meaning, right towards the opposite, with three levels a side and a label at the pointer. The line leans a little with the pointer. Push towards upright and the control becomes the levels: up zooms out, down zooms in, one step a lens. Let go past a step to go there.
- Right-click the word, or press and hold it for a moment on a phone, for a ring of its forms around the word, each with its word class, and the needle on the current one. Point towards another and click, or slide to it and let go.
- The dial beside the word shows the current lens and its neighbours. Turn it with a drag, the wheel or a trackpad, one lens at a time, or tap a neighbour.
- The up and down arrow keys step through the lenses. Up from Compare goes back to the dictionary; down stops at Pronounce. An address that ends in a word, such as `#cat`, opens that word on Define.
- A bar along the bottom lists the keys that do something where you are, and nothing else: it changes with the lens, with what the keyboard is on, and with whether the word is kept. A screen that is only touched does not show it.
- At rest the arrows act at once and nothing is marked: up and down change the lens, and in Dissect left and right change the piece. Tab puts the keyboard on the lens's list of words, in Compare, Transform and Dissect, and a mint box shows the word it is on: up and down select and Enter opens; in Transform the arrows only look, and Enter takes the form. In Define, when the definition runs past the page, Tab shows a bar beside it with a mint handle, and up and down scroll. Tab again or Escape leaves, and so does a click, a scroll or a drag; moving the pointer does not.
- Define: E shows and hides the examples. Pronounce: Space plays and pauses, S changes the speed.
- Compare: hover a word on the scale to read its meaning, or tap it on a phone. Click the word to open it; on a phone, tap it again once its meaning shows.
- Opening a word keeps you in the same lens. A word outside the collection answers with the dull thud and stays where it is. The browser's Back returns to the word before, and the address ends in the current word, so `#cat` opens *cat*.
- Define: Show examples opens the example and the phrases.
- Transform: scroll anywhere, drag a finger up or down under the word, or tap a form, and the wheel turns.
- Dissect: tap a piece of the word. One piece is always selected. Scroll anywhere, or drag up or down, to turn the wheel of words. The meaning of the word in the middle shows under it. Click the word in the middle to open it.
- Pronounce: Play speaks the word and turns into Pause, which stops it where it is. The lever beside it switches between full and half speed. Rest on an arrow to read the kind of stress. Move the pointer along the word to scrub through its sounds, one at a time, in either direction; it stops when you start a drag or open the ring.
- Sound starts on the first tap. There are eight sounds: a tick when the pointer crosses or reveals something, a heavier step when a control changes value, a two-note lock when a choice is made, three metallic steps up in pitch, or down and slower, when the speed changes, a dull thud when there is nowhere to go, three bright notes climbing when a word is kept, two soft notes falling when it is let go, and two quick hollow notes when the index and the favourites change places, rising on the way in and falling on the way back.
- The voice lives in `vendor/espeak-ng` (GPL-3.0) and `vendor/klatt-syn` (MIT); see the notes in each. `formant.js` holds the targets for each sound.
- The speed lever flips on a click, or drag it down for half speed and up for full speed.
