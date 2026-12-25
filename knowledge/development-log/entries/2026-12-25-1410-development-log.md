---
kind: report
description: Why the lab keeps a development log, and how Project Finder's was adapted to many small projects whose names change.
project: repo
---

# A development log for the lab

## Summary
The lab gained a development log: a dated entry for every task, a register of subprojects, stories told in chapters and a skill that turns them into a piece of writing.

## Why
Alex keeps a log like this for Project Finder, an app of theirs, and wanted to be able to find stories in the lab too. The lab had fragments: tickets that quote Alex, pull requests that say what changed, and READMEs that describe only the present. Nothing recorded why, or what was rejected.

## How
Claude read Project Finder's log and proposed an adaptation. That log follows one app. The lab holds many small pieces, and some change name, or start as sketches outside the repository, before anyone sees them.

## Decisions
- **Every entry names its subproject**, or `repo` for the whole lab. The checker rejects an entry without one.
- **Subprojects have permanent IDs.** A rename changes one row in a register, and old entries keep the name used at the time. The checker reports a prototype folder the register doesn't know, so a rename can't slip through.
- **The log is public, in the lab's own repository.** Claude recommended a separate private one because the entries quote Alex. Alex chose public.
- **Stories are kept per subproject**, not as one line of chapters.
- **A missing entry stops the check.** At first it only gave a warning. Alex asked whether agents would really log by themselves, and a warning was too easy to pass over. A fix with nothing to tell needs an explicit flag.

## Alex
- "It's made so that later I can, if a project is interesting, find stories to write about (portfolio, article, etc)."
- "The difference with project finder is that here each log has to specify which subproject it belongs to (unless the changes are repo wide), and it also needs keep track of subprojects where the name might change along development before it's published"
- "Check if AIs will automatically log entries, per our instructions and skills and docs"

## Sources
- Thread: [Log the lab's development stories](https://claude.ai/code/project/chan_015rXb8xiGYhtBro26jqF33g?thread=cmsg_015rXb8xiGYhtBro26jqF33gQnvUZQW54vxdmCQa5XBSip)
- Provenance: live
