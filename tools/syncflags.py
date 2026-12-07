#!/usr/bin/env python3
"""THE FLAGS, BORROWED FROM THE MAP: the map app (../map) draws every country's flag and coat of arms from a line of text
(flags.js, its language; data/flags/*.txt, ~1300 definitions in six files). The dictionary's pictures wave the same flags, so they are
copied here, not drawn a second time -- the two apps are separate sites, so a copy, not a link:

    engine/flaglib.js      ../map/flags.js as an ES module (the library itself, unchanged but for its wrapper)
    concepts/flags.txt     only the definitions concepts/pictures.txt uses (`flag XX`, `nation XX`) and the parts they
                           name (@castile, @SK-arms ...): a few dozen kilobytes of the map's half megabyte

    python3 tools/syncflags.py [more files of `... = flag XX` lines]     (again after the map's flags change, or new
                                                                       countries are given pictures; then tools/offline.py)
"""
import os, re, sys

TOP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP = os.path.join(TOP, "..", "map")


def module():
    src = open(os.path.join(MAP, "flags.js"), encoding="utf-8").read()
    head = "// flaglib.js -- COPIED from ../map/flags.js by tools/syncflags.py (do not edit here: edit the map's and copy again);\n" \
           "// the map's flag language, made an ES module for the dictionary's pictures (engine/pictflags.js)\n"
    for old, new in [("(function (root) {", "const Flags = (function () {"),
                     ("root.Flags = Flags;\n", ""),
                     ('if (typeof module === "object" && module.exports) module.exports = Flags;\n', ""),
                     ('})(typeof self !== "undefined" ? self : this);', "return Flags;\n})();\nexport default Flags;")]:
        if old not in src: raise SystemExit(f"syncflags: ../map/flags.js changed its wrapper -- no {old!r}")
        src = src.replace(old, new, 1)
    open(os.path.join(TOP, "engine", "flaglib.js"), "w", encoding="utf-8").write(head + src)


def definitions(extra):
    rows, cur = {}, None                                       # code -> its whole entry (continuation lines joined)
    files = re.search(r"FILES: \[([^\]]*)\]", open(os.path.join(MAP, "flags.js"), encoding="utf-8").read()).group(1)   # (Flags.FILES: data/flags/NAME.txt, in order)
    lines = [l for f in re.findall(r'"([\w-]+)"', files) for l in open(os.path.join(MAP, "data", "flags", f + ".txt"), encoding="utf-8")]
    colours = []
    for line in lines:
        if not line.strip() or line.startswith("#"): continue
        if re.match(r"^[a-z][a-z0-9-]*\s+#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?\b", line): colours.append(re.sub(r"\s+#\s.*$", "", line.rstrip("\n"))); continue
        if line[0].isspace() and cur: rows[cur] += line; continue
        m = re.match(r"([\w.-]+)(?:\s+[^:]*?)?\s*:", line)
        if m: cur = m.group(1); rows[cur] = line
    used = set()
    for f in [os.path.join(TOP, "concepts", "pictures.txt"), *extra]:
        used |= set(re.findall(r"=\s*(?:flag|nation)\s+([\w-]+)", open(f, encoding="utf-8").read()))
    need, todo = set(), sorted(used)
    while todo:                                               # (and every part they name, and theirs)
        c = todo.pop()
        if c in need: continue
        if c not in rows: raise SystemExit(f"syncflags: no flag {c} in ../map/data/flags/*.txt")
        need.add(c); todo += re.findall(r"@([\w.-]+)", rows[c].split(":", 1)[1])
    out = ["# FLAGS for the dictionary's pictures: COPIED from ../map/data/flags/*.txt by tools/syncflags.py -- only those",
           "# concepts/pictures.txt waves and the parts they name. Edit the map's and copy again.", ""]
    out += colours + [""]                                     # (every colour by name: colors.txt's lines, first -- the definitions name them)
    out += [rows[c].rstrip("\n") for c in rows if c in need]  # (the map's own order)
    open(os.path.join(TOP, "concepts", "flags.txt"), "w", encoding="utf-8").write("\n".join(out) + "\n")
    print(f"syncflags: engine/flaglib.js, concepts/flags.txt ({len(used)} flags, {len(need)} definitions)")


if __name__ == "__main__":
    module(); definitions(sys.argv[1:])
