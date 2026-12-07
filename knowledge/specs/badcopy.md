---
kind: spec
status: accepted
description: Badcopy's first version: an e-reader where each book makes copying text absurdly hard in its own way.
---

# Badcopy

Bucket: [#21](https://github.com/alexmacflai/lab/issues/21).

## Goal

Select and copy is a standard nobody questions. Badcopy asks how bad and unusable copying text can get, and pushes it somewhere ridiculous on every spread. A visitor tries to copy part of the text and discovers the absurdity of each method. It should be fun, absurd and playful, and easy to use in its own bad-UX terms: a method may be pointless, but never confusing about what to do next.

## Scope

### The reader ([#22](https://github.com/alexmacflai/lab/issues/22))

- An e-reader at `prototypes/badcopy/`. It shows a two-page spread when the window is at least 900px wide, otherwise one page.
- Each copy method is a different book. A spread shows the book title, chapter title, body and page numbers.
- Book content is written once, during the build, and stored in the prototype. It is AI-generated in the sense that an agent writes it; the piece makes no live AI calls. Each book's title, chapter or text hints at its method.
- No scrolling. The body may overflow the spread, cut off mid-sentence, or end early with blank space.
- Turning the page moves to the next book and its method. Pages turn with the arrow keys, by clicking or tapping the outer edge of a page, and by swiping. The last book turns back to the first.
- Each method has its own trigger. Command+C (Ctrl+C elsewhere) and the context menu still respond on every spread, but only to nudge the visitor towards that spread's method, never to copy normally.
- Methods are hinted, not explained. A short, clear instruction appears only after a failed attempt, such as pressing Command+C or selecting text the normal way.
- A successful copy writes the text to the system clipboard and shows it on a small slip, so the visitor can compare it with what they meant. If the clipboard is unavailable, the slip still appears and says the text could not reach the clipboard.
- The look follows Brand voice's [visual language](https://github.com/alexmacflai/Brand-voice/blob/main/knowledge/design/visual-language.md): calm, editorial, monochrome, Newsreader for book text, system sans for interface, no shadows or borders. Copy the values into the prototype; do not link to Brand voice's files.

### The methods

Each is one book, built and judged on its own.

| Book | Method | Ticket |
|---|---|---|
| 1 | Type the text you want to copy, then press Copy. | [#24](https://github.com/alexmacflai/lab/issues/24) |
| 2 | Draw around the text you want to copy with the pointer. | [#25](https://github.com/alexmacflai/lab/issues/25) |
| 3 | Pick the first character, then choose how many characters to copy from it. | [#26](https://github.com/alexmacflai/lab/issues/26) |
| 4 | Select the parts you don't want, as many as you like. Copy takes everything else on the spread. | [#27](https://github.com/alexmacflai/lab/issues/27) |
| 5 | Rub out what you don't want with an eraser, then copy what is left. | [#32](https://github.com/alexmacflai/lab/issues/32) |
| 6 | Click where the extract starts and enter how many "e"s it has. The copy runs to the end of the word holding the last of those "e"s. | [#28](https://github.com/alexmacflai/lab/issues/28) |
| 7 | Move the start and end points with an on-screen D-pad, one character per press. | [#29](https://github.com/alexmacflai/lab/issues/29) |

More methods are found in [#30](https://github.com/alexmacflai/lab/issues/30) and added later as books.

## Non-goals

- Live AI generation, accounts or saving progress.
- Making any method secretly easy, or offering a normal copy as an escape.
- Scrolling, search, bookmarks, font settings or other e-reader features.
- Touch-perfect versions of pointer-heavy methods; they must work on touch, not feel as good.

## Constraints

- Follow [prototypes.md](../product/prototypes.md): no build step, native modules, a README and an index entry.
- Each method lives in its own module, so books can be added, removed or reordered without touching the others.
- Instructions, controls and errors stay clear, as [voice and tone](../copywriting/voice-and-tone.md) requires; the absurdity is in the method, not in unclear copy.

## Acceptance criteria

- The reader shows two pages at 900px and wider, and one page below, with no scrolling at any size.
- Arrow keys, page-edge clicks and swipes move between books, and the last wraps to the first.
- On every spread, Command+C, Ctrl+C and the context menu never copy normally, and lead to that book's hint.
- Each method copies exactly what its rules produce, writes it to the clipboard and shows it on the slip.
- Each book's text hints at its method, and no spread states the method before a failed attempt.
- The piece loads with no console errors and passes `python3 tools/update-index.py --check` and `python3 knowledge/tools/adf.py check`.
- Alex tries every book and finds it absurd but usable.

## Decision

Chosen on 2026-12-07 by Alex: page turns move between methods, each with its own trigger; methods are hinted; the "e" count starts from a clicked point; "copy what you don't want" is built twice, as selecting and as rubbing out; and the note "una cruceta" means an on-screen D-pad.

## Open questions

- None.
