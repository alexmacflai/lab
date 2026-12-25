#!/usr/bin/env python3
"""Write the list of prototypes in the root index.html, and lab.json, from each prototype's README.

    python3 tools/update-index.py           # regenerate both
    python3 tools/update-index.py --check   # exit 1 if either is out of date or metadata is invalid

The index shows published prototypes, and those in progress with a label. It leaves out hidden ones.

lab.json is what other sites read, such as alexcruz.design/lab: every prototype with its metadata, tags, `status`
and the path of its preview still, when its folder has one. `listed` is true only for published prototypes, for sites
that do not read `status` yet.
"""
import datetime
import html
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PROTOTYPES = ROOT / "prototypes"
INDEX = ROOT / "index.html"
MANIFEST = ROOT / "lab.json"
PREVIEW = "preview.jpg"
START = "<!-- prototypes:start (generated, do not edit) -->"
END = "<!-- prototypes:end -->"
FIELDS = ("title", "description", "date", "status")
STATUSES = ("published", "in progress", "hidden")


def read_front_matter(path):
    lines = path.read_text(encoding="utf-8").splitlines()
    if not lines or lines[0].strip() != "---" or "---" not in lines[1:]:
        return None
    fields = {}
    for line in lines[1 : lines.index("---", 1)]:
        key, _, value = line.partition(":")
        fields[key.strip()] = value.strip().strip("\"'")
    return fields


def read_prototype(folder):
    """Return (metadata, problems) for one prototype folder."""
    readme = folder / "README.md"
    if not (folder / "index.html").is_file():
        return None, ["has no index.html"]
    if not readme.is_file():
        return None, ["has no README.md"]
    meta = read_front_matter(readme)
    if meta is None:
        return None, ["README.md has no front-matter"]
    problems = []
    for field in FIELDS:
        value = meta.get(field, "")
        if not value or "<!--" in value:
            problems.append(f"README.md needs a value for '{field}'")
    try:
        datetime.date.fromisoformat(meta.get("date", ""))
    except ValueError:
        problems.append("README.md 'date' must be YYYY-MM-DD")
    if meta.get("status") and meta["status"] not in STATUSES:
        problems.append(f"README.md 'status' must be one of: {', '.join(STATUSES)}")
    tags = [t.strip() for t in meta.get("tags", "").strip("[]").split(",") if t.strip()]
    preview = f"prototypes/{folder.name}/{PREVIEW}" if (folder / PREVIEW).is_file() else None
    return {**meta, "folder": folder.name, "tags": tags, "preview": preview}, problems


def collect():
    prototypes, problems = [], []
    if PROTOTYPES.is_dir():
        for folder in sorted(p for p in PROTOTYPES.iterdir() if p.is_dir() and not p.name.startswith(".")):
            meta, found = read_prototype(folder)
            problems += [f"prototypes/{folder.name}: {p}" for p in found]
            if not found:
                prototypes.append(meta)
    # Newest first, then by title. Sorting twice keeps the title order within a date.
    prototypes.sort(key=lambda m: m["title"].lower())
    prototypes.sort(key=lambda m: m["date"], reverse=True)
    return prototypes, problems


def render(prototypes):
    rows = []
    for m in prototypes:
        if m["status"] == "hidden":
            continue
        label = '<span class="status"> In progress</span>' if m["status"] == "in progress" else ""
        rows.append(
            # Name index.html in full: over file:// a link to the folder opens a directory listing.
            f'      <li><a href="prototypes/{html.escape(m["folder"])}/index.html">'
            f'<time datetime="{html.escape(m["date"])}">{html.escape(m["date"])}</time>'
            f'<span class="title">{html.escape(m["title"])}{label}</span>'
            f'<span class="description">{html.escape(m["description"])}</span></a></li>'
        )
    return "\n".join(rows)


def manifest(prototypes):
    """lab.json: every prototype, newest first. Paths are relative to the lab's root."""
    items = [
        {
            "slug": m["folder"],
            "title": m["title"],
            "description": m["description"],
            "date": m["date"],
            "status": m["status"],
            "listed": m["status"] == "published",
            "tags": m["tags"],
            "url": f"prototypes/{m['folder']}/index.html",
            "preview": m["preview"],
        }
        for m in prototypes
    ]
    return json.dumps({"prototypes": items}, ensure_ascii=False, indent=2) + "\n"


def main():
    check = "--check" in sys.argv[1:]
    prototypes, problems = collect()
    for problem in problems:
        print(f"error: {problem}", file=sys.stderr)
    if problems:
        return 1
    page = INDEX.read_text(encoding="utf-8")
    if START not in page or END not in page:
        print(f"error: index.html is missing the {START} markers", file=sys.stderr)
        return 1
    before = page[: page.index(START) + len(START)]
    after = page[page.index(END) :]
    outputs = {
        INDEX: f"{before}\n{render(prototypes)}\n      {after}",
        MANIFEST: manifest(prototypes),
    }
    stale = [path for path, text in outputs.items() if not path.is_file() or path.read_text(encoding="utf-8") != text]
    if not stale:
        print(f"Index and lab.json are up to date: {len(prototypes)} prototypes.")
        return 0
    names = " and ".join(path.name for path in stale)
    if check:
        print(f"error: {names} out of date. Run: python3 tools/update-index.py", file=sys.stderr)
        return 1
    for path in stale:
        path.write_text(outputs[path], encoding="utf-8")
    print(f"Updated {names}: {len(prototypes)} prototypes.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
