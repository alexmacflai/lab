---
kind: report
description: Escape in Word instrument took the keyboard away with it, because the page showing the dictionary was listening too.
project: dictionary
---

# An Escape that left the room

## Summary
Word instrument is a dictionary where one word is shown through five lenses. Escape goes from a word back to the index. It now leaves the keyboard ready to use there.

## Why
Alex pressed Escape to leave a lens and found that no key worked until they clicked on the page.

## How
The dictionary worked in a plain browser tab, in all five lenses. The fault appeared only in the viewer where Alex tries each version, which shows the dictionary in a frame. The viewer listens for Escape too. When the page inside doesn't say it has used the key, the viewer moves the keyboard to its own header.

## Decisions
- **The dictionary claims Escape only when it does something.** In an empty index there is nothing to step back from, so Escape still leaves the frame. Claiming it every time would leave someone using only a keyboard with no quick way out.

## Alex
- "the browser defocusses the screen, so you can't continue using keys until you click anywhere first"

## Learned
- A prototype can work alone and fail where it is shown. Keyboard changes need a check in the viewer as well as in a tab.

## Sources
- [Thread](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33gXyBVFCViL2f595n8cLLH9W)
- Name at the time: Word instrument
- Provenance: live
