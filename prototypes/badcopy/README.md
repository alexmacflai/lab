---
title: Badcopy
description: An e-reader where every book makes copying text absurdly hard in its own way.
date: 2026-12-07
status: published
tags: Pointer, Usability, Anti-patterns
---

# Badcopy

An exploration of bad UX: how bad and unusable can copying text get? Select and copy is a standard nobody questions. Here, every book in an e-reader copies text in its own ridiculous way, and you find out how by trying to copy something. Each method is pointless, but never unclear about what to do next.

The decisions behind it are in the [spec](../../knowledge/specs/badcopy.md).

## How to use

- **Turn the page** with the left and right arrow keys, by clicking near the outer edge of a page, or by swiping. Each turn opens the next book and its way of copying. After the seventh book it starts again.
- **Try to copy** something. Command+C, Ctrl+C, right-clicking and double-clicking never copy normally, and nor does dragging across the text on books that don't use dragging. Each shows a hint for that book instead. The book's own text hints first.
- **The books:**
  1. *Fair Copy*: click the text, type what you want to copy, then press Copy.
  2. *The Boundary Commission*: draw a loop around the text you want, finishing where you started. A line that doesn't close copies nothing.
  3. *Paces*: click the first character you want, then choose how many characters to copy from it.
  4. *The Red Pencil*: click words or drag across text you don't want. Click a crossed-out part to bring it back. Copy the rest takes everything else on the spread.
  5. *Everything That Isn't the Horse*: drag to rub out what you don't want, then press Copy what's left. Restore page brings everything back.
  6. *The Fifth Letter*: click where your extract starts and enter how many e's it holds. The copy runs to the end of the word with the last of them.
  7. *The Lift Operator*: use the on-screen pad to move the start and end one character or one line at a time. The middle button switches between start and end.
- **What you copied** appears on a slip at the bottom, so you can compare it with what you meant. If the browser blocks the clipboard, the slip says so and the text is only on the slip.

Text that doesn't fit on the spread is cut off; there is no scrolling. To open a book directly, add `?book=` and its number to the address.
