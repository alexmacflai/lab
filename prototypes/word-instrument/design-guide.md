# Design guide

How to build Word instrument's interface, for anyone adding to it or changing it. What each mode does is in [README.md](README.md). The rules come from Alex's final designs and documentation of 24 December 2026. The colours and text styles exist as tokens at the top of [style.css](style.css).

## Typography

Four families, each with its own kind of content:

- **Instrument Serif:** the words being examined, and example sentences.
- **Instrument Sans:** definitions, labels and controls.
- **IBM Plex Mono:** word classes, names of parts, speeds and shortcuts.
- **Noto Sans:** phonetic notation.

There are 24 text styles. Sizes are size / line height in px, letter spacing is 0, and weight is Regular unless the table says otherwise. *Condensed* is the width axis of Instrument Sans at 90, never a horizontal scale.

| Style | Font | Size | Use |
|---|---|---|---|
| Display/XL | Serif | 96 / 96 | Headword, stressed syllable |
| Display/L | Serif | 72 / 80 | Heading of a full-page empty state |
| Display/M | Serif | 64 / 72 | Title of About |
| Display/M | Serif | 64 / 72 | Smaller syllables |
| Display/S | Serif | 40 / 48 | Words in a mode's list |
| Display/XS | Serif | 32 / 38 | Word shown by the drag or the ring |
| Display/Italic | Serif Italic | 24 / 34 | Example sentence |
| Body/L | Sans | 20 / 30 | Definition, running text in About |
| Body/L Italic | Serif italic | 22 / 30 | A highlighted sentence in About's running text, in Active |
| Body/M | Sans | 18 / 26 | Short definition, tooltip, empty-state message |
| Body/S | Sans | 17 / 24 | Common phrases |
| Body/XS | Sans Condensed | 14 / 21 | Meaning of a part in Dissect |
| Label/L | Sans Medium | 18 / 24 | Play and Pause |
| Label/M | Sans | 17 / 24 | Mode dial, all three positions |
| Label/S | Sans | 16 / 22 | Secondary action, stress legend |
| Label/Compact | Sans Condensed | 16 / 20 | Labels of the drag and the ring |
| Mono/L | Mono | 18 / 24 | Articulation codes, not shown in any mode yet |
| Mono/M | Mono | 16 / 24 | Word class, name of a part, speed |
| Mono/XS | Mono | 14 / 18 | Shortcuts, names of Compare's two sides |
| Index/Current | Serif | 96 / 125 | Input and current entry |
| Index/Near | Serif | 48 / 62 | First neighbour |
| Index/Middle | Serif | 36 / 47 | Second neighbour |
| Index/Far | Serif | 28 / 36 | Third neighbour |
| Instrument/Dial current | Sans Condensed | 18 / 25 | Open and Browse in the index |
| Instrument/Dial neighbour | Sans Medium Condensed | 15 / 21 | No entry |
| Instrument/IPA | Noto Sans | 20 / 28 | Sounds of a syllable |

- Add a style only for a job none of these does.
- Show a change of state with colour, not with another size or weight.
- A headword too long for its room gets smaller and keeps its baseline. Nothing else on the page changes size with it.
- The letters and question marks adrift when a word has no entry are an illustration, with sizes of their own. The letters are serif and the question marks sans.

## Colour

The page is near-black and grey. Colour says one of three things: this is live, this is what the letters mean, or this is part of the instrument.

| Colour | Hex | Use |
|---|---|---|
| Background/Canvas | `#0D0F10` | Page, and text on mint |
| Foreground/Primary | `#F6F6F5` | Headword, definitions, whatever is current |
| Foreground/Secondary | `#A3A6A7` | Supporting text, empty-state messages |
| Foreground/Hint | `#7C8487` | Placeholder, the rest of a word on offer, words in a list that are not current |
| Foreground/Disabled | `#565B5D` | What cannot be used, muted hearts |
| Interaction/Active | `#5DF6C1` | Needle, marks, keyboard focus, caret, shortcut keys, playback |
| Interaction/Favourite | `#FF608A` | Saved words |
| Instrument/Major tick | `#708BAD` | Long marks, and the needle while the keyboard is on a list |
| Instrument/Minor tick | `#4C6280` | Short marks |
| Instrument/Border | `#303D50` | Separators, button outline, mesh of the face |
| Instrument/Track | `#202934` | Empty bars, scrollbar track, tooltip background |
| Language/Prefix | `#73D6FF` | Prefix |
| Language/Root | `#FFE469` | Root |
| Language/Suffix | `#C2A0FF` | Suffix |
| Language/Stem | Foreground/Primary | The part of a word that stays the same between forms |
| Language/Transformation | `#A6F568` | The part that changes between forms, and word classes in tooltips |
| Language/Primary stress | `#FF893D` | Stressed syllable, syllable dividers |
| Language/Synonym | `#558EFF` | Synonyms |
| Language/Antonym | `#FF608A` | Antonyms |

- Mint is for what is live. Never use it for decoration or to mark a kind of word.
- Give each language colour its one meaning. The ending that changes in Transform is green even when it is a suffix, because Transform shows change.
- Favourite and Antonym share a value and stay separate colours. So do Stem and Primary.
- Text and lines are opaque. Opacity is for fading a dial towards its ends, stepping the page back behind a control, and transitions.

## Principles

- **A lab instrument.** Controls look and behave like measuring equipment: marks at even steps, a fixed needle, a scale that moves past it.
- **Calm.** One word leads the page. The rest stays quiet until it is touched.
- **Least copy.** Use a word where a mark cannot do the job. Labels name the thing or the action, and nothing explains the interface to the reader.
- **Every line has a job.** A line measures, separates what moves from what stays, or shows what is selected. If it does none of these, remove it.
- **The word is the control.** It answers to pointing, clicking, dragging and right-clicking before a button is added.

## Layout and spacing

The steps are 4, 8, 12, 16, 24, 32, 40 and 56 px. Use smaller gaps within controls and larger gaps between groups. Correct by eye where type needs it.

- Index and modes share one column, 720 wide. The heart sits outside it, on the left, and never moves the text.
- The headword's baseline and the mode dial stay in the same place in every mode.
- A long list scrolls away under a line below the headword. The line appears once the list has moved.
- Whatever the keyboard is on stays in view: never above that line, and never under the shortcuts.
- Lists in Transform and Dissect hold the current word in second place, so the one before it can be seen. Neither the mark nor the places of the words move when words turn out of sight. The tails of letters may show below the line, as a sign that there is more above.
- About & help is a line in Secondary at the top right of the index, after a mint question mark, and never in a mode. Its page covers the index down to the shortcuts, in the same column, and Back takes the line's place. Its four sections are named in square brackets under the title, the current one in Active. A link that leaves the page ends in a mint arrow. Each control in Controls is shown in a bordered picture of that control alone, with its own picture on a phone.
- A phone, up to 560 px wide, has a layout of its own. A tablet keeps the desktop one.
- On a phone the index is the list alone: no dial or hints beside it, and as many entries as the height holds, the far ones at one size.
- On a phone the mode dial lies along the bottom, the same ruler on its side, and the headword has the whole width. Its baseline is a little higher.
- On a phone, a tooltip opens under its word, the face goes under Play, each word in Compare stands above its bar, and only the selected part in Dissect shows its name and meaning.
- By touch, anything hover shows is reached with a tap, and the next tap acts. What the shortcuts do has a control on the page.
- Whatever a control writes stays inside the page: near an edge it moves in.

## Controls

| Control | Use it for | Where |
|---|---|---|
| Dial | Moving along an ordered set with one current place | Modes, the index |
| Wheel | Turning a list past a fixed mark, when the marked word is the result | Transform, Dissect |
| Scale | Placing words by how near or opposite they are | Compare |
| Drag on the word | Reaching a word or a mode without leaving the headword. Sideways compares, up and down changes mode | Every mode |
| Ring | Picking from a small set around the word | Forms of the word |
| Lever | Switching between two values | Speed |
| Button | One action with no mark or gesture that could stand for it | Play, Show examples |

- **Dial.** The scale moves, the needle does not. It fades towards its ends. A drag catches at each mode.
- **Drag.** Four arrows mark where it began, in the colour of its direction. Sideways, each step is one group: loosely, closely, nearly. A word belongs to one of them, and a group without words has no step. Letting go opens Compare with the keyboard on that word. The line is solid to the last step reached and dashed from there to the pointer. Marks already passed turn white.
- **Ring.** The needle points at the aimed form, which shows its word. The current form stays mint and keeps its place wherever the needle points.
- **Lever.** It changes the speed and never starts or stops playback.
- **Tooltip.** It opens beside its word, with the word class and a short definition. The row stays where it is, and in Compare every bar keeps its colour. The stress legend is mint, the same for every level.
- **Heart.** Three sizes: current, neighbour, distant. In the full index the current one is mint and the others muted. In the favourites they are all pink, dimmer with distance. Beside a headword it is muted.
- **Face.** Fifteen poses in smooth lines, with no movement between them. Lips are Primary at rest and mint while they articulate. Jaw and tongue are Secondary, teeth Primary, mesh Border. The tongue is a patch of dots, so it cannot be taken for teeth.
- **Icons.** One set for the whole prototype, in [icons.js](icons.js): the arrows, Shift, Return and the cross. They take the colour of the text around them. Never use a font's arrow instead.
- **Stress arrows.** Primary points up and right, secondary right, unstressed down and right.
- **Shortcuts.** The bar lists only what can be done now. Name keys in type (TAB, ESC, SPACE), and use the icons for arrows, Shift and Return. The empty start page has no bar until a word is saved.

## States

| State | How it looks |
|---|---|
| Rest | Current item in Primary, the others in Hint |
| Hover | One step brighter, or the item's own language colour. A tooltip if there is a meaning to show |
| Selected | Primary, with a mint mark beside it. A part in Dissect takes its language colour and a thicker line |
| Keyboard focus | Mint box with Canvas text. The dial's needle turns blue-grey, so only one place is mint |
| Playing | Mint: the syllable, the lips, the button |
| Disabled | Foreground/Disabled, in its usual place |

- Up and down change the mode while the keyboard is on the dial. In a list they preview, and Return opens.
- The dial and the parts in Dissect have no focus box. The needle and the colour already show the place.
- A click, scroll or drag takes the keyboard off a list. In Compare, moving the mouse does too, because the mouse opens words there.

## Empty states

Say what is missing in a few words and keep everything that still works. An empty result never changes the current word.

| Where | Example | Message | Behaviour |
|---|---|---|---|
| Compare | status | No antonyms | Synonym bars stay on the left |
| Compare | thrice | No synonyms | Antonym bars stay on the right |
| Compare | anthropology | No synonyms or antonyms listed. | No graph, no list to focus |
| Transform | status | No other forms listed. | Current form and definition stay |
| Dissect, one part | status | No other words share this root. | No list to focus, no part to select |
| Dissect, several parts | heavy | No other words share this root. | Parts can still be selected, and each has its own answer |
| Drag right | status | No antonyms | Stops at an end mark. Letting go changes nothing |
| Drag left | thrice | No synonyms | The same. Reverse to explore the other side |
| Ring | status | No other forms | Shows the current form only |
| Favourites | | No favourites yet | A full page, with the shortcut that saves a word |

Define has no message for missing examples: *Show examples* is left out when there is nothing to show. Pronounce always has something to show.

## Motion

- Motion shows where something went. The headword's letters travel to their next place, parting into parts or syllables and closing up again.
- Movement starts fast and settles softly. A change of mode takes about a third of a second, and a list turns in about a quarter.
- Instruments step. Hearts fill square by square and the face snaps from pose to pose, without fades.
- A new action takes over from wherever the last one had got to.
- With reduced motion set in the system, changes are immediate.

## Sound

Sounds are very short and feel like touch. Each has one meaning.

| Sound | What you hear | When |
|---|---|---|
| Type | A dry tap, lower for a deletion | A letter is typed or deleted |
| Tick | A short, high click | Something is crossed or shown: the dial's marks, the ring's needle, the parts of a word under the pointer |
| Step | A lower, heavier click | A control moves one value: the next entry in the index, a level passed in the drag |
| Riffle | Three light ticks falling away | One word gives way to the next in Transform, Dissect or Compare |
| Dull | A low, soft thud | There is nowhere to go |
| Select | Two knocks rising | Something opens or is chosen |
| Deselect | Two duller knocks falling | Going back, or closing |
| Favourite | Four bright knocks climbing | A word is saved |
| Unfavourite | A soft knock, then a tone that droops | A saved word is let go |
| Hold heart | Ticks rising, faster and faster | A heart is held down |
| Filter favs, Leave favs | Three bright knocks, rising or falling | The index and the favourites change places |
| Speed up, Speed down | Three metallic steps, up, or down and slowing | The speed changes |

A change of mode is the dial's ticks followed by Select, or by Deselect on the way back to the index.

Keep them clean. Grain and hiss make the dictionary feel busy.

Use one of these before making another. They are in [sound.js](sound.js).

## Copy

- British English, sentence case. Word classes are lower case in tooltips and lists, and capitalised in the ring. The drag's labels are lower case: *nearly the opposite*.
- Name an action with a verb and its object: *Show examples*, *Focus words*, *Back to index*.
- Messages in the page's text end with a full stop. Labels do not.
- Use the same name everywhere: the modes are Find, Compare, Define, Transform, Dissect and Pronounce.
- Say *listed* where the sources may simply lack something: *No other forms listed.*
