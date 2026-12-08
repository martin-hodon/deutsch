# THE BOOKS (2026-12-06): public-domain novels in each language, a source of example sentences for the dictionary
# (engine/books.js). Reads ../language/books/LANG/*.txt (README.md there: where each comes from) and writes
# LANG/books/STEM.txt, a plain text file a book (its volumes joined) -- cleaned, ONE SENTENCE A LINE, opened by a line
# "#<TAB>title<TAB>author" -- and LANG/books/list.txt, the stems in order. No index: the page searches the text for a word's forms.
#
#   python3 -I tools/books.py [LANG ...]          (all of BOOKS by default; then tools/offline.py)
import glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TOP = os.path.join(HERE, "..")
SRC = os.path.join(TOP, "..", "language", "books")
# per language, the files in order: file stem (volumes: stem-1, stem-2 ...) -> title, author
BOOKS = {
    "de": [("grimm-maerchen", "Kinder- und Hausmärchen", "Brüder Grimm"), ("winnetou-1", "Winnetou I", "Karl May")],
    "en": [("treasure-island", "Treasure Island", "R. L. Stevenson"), ("jungle-book", "The Jungle Book", "Rudyard Kipling"),
           ("wizard-of-oz", "The Wonderful Wizard of Oz", "L. Frank Baum"), ("peter-pan", "Peter Pan", "J. M. Barrie"),
           ("time-machine", "The Time Machine", "H. G. Wells"), ("lost-world", "The Lost World", "Arthur Conan Doyle"),
           ("king-solomons-mines", "King Solomon's Mines", "H. Rider Haggard"), ("dracula", "Dracula", "Bram Stoker")],
    "fr": [("tour-du-monde", "Le tour du monde en quatre-vingts jours", "Jules Verne"),
           ("trois-mousquetaires", "Les trois mousquetaires", "Alexandre Dumas"), ("monte-cristo", "Le comte de Monte-Cristo", "Alexandre Dumas")],
    "es": [("don-quijote", "Don Quijote de la Mancha", "Miguel de Cervantes")],
    "it": [("pinocchio", "Le avventure di Pinocchio", "Carlo Collodi")],
    "ru": [("prestuplenie-i-nakazanie", "Преступление и наказание", "Ф. М. Достоевский"), ("bratya-karamazovy", "Братья Карамазовы", "Ф. М. Достоевский"),
           ("evgeniy-onegin", "Евгений Онегин", "А. С. Пушкин")],
}
# words before a full stop that end no sentence (lower-cased, the stop left off)
ABBR = {"mr", "mrs", "dr", "st", "mt", "messrs", "capt", "col", "gen", "lieut", "sr", "jr", "vs", "etc", "no", "m", "mm", "mme", "mlle",
        "z", "b", "bzw", "usw", "vgl", "ca", "hr", "fr", "nr", "s", "d", "h", "u", "sra", "sres", "ud", "uds", "vd", "dña", "sig", "sigg", "ecc",
        "т", "г", "гг", "др", "пр", "см", "т.е", "им", "ул", "e", "i", "a", "c", "p", "v"}


def paragraphs(text):
    """the text's paragraphs, each one line: Gutenberg's hard-wrapped lines joined (a blank line between paragraphs);
    a file with a paragraph a line (Winnetou, Wikisource) taken line by line; then page numbers and footnotes left out
    and a paragraph a page cut joined again"""
    lines = text.split("\n")
    longs = sum(1 for l in lines if len(l) > 200)
    if longs > len([l for l in lines if l.strip()]) * .3: raw = [l.strip() for l in lines]
    else:
        raw, cur = [], []
        for l in lines:
            if not l.strip() or l.startswith("\t"):
                if cur: raw.append(" ".join(cur)); cur = []
            if l.strip(): cur.append(l.strip())
        if cur: raw.append(" ".join(cur))
    out = []
    for l in raw:
        if not l or re.fullmatch(r"- ?\d+ ?-( ?\[unpag\.\])?", l) or l.startswith("*)"): continue   # (page numbers, footnotes)
        if out and re.search(r"\w-$", out[-1]) and l[:1].islower():      # (a word cut at a page's end: Friedens- / richter [Friedensrichter])
            m = re.match(r"\S+ \[(\w+)\]", l)
            out[-1] = re.sub(r"\S+-$", m.group(1), out[-1]) + l[m.end():] if m else out[-1][:-1] + l
        elif out and l[:1].islower() and not re.search(r"[.!?…:»\"”]$", out[-1]): out[-1] += " " + l   # (a sentence going on over a page)
        else: out.append(l)
    return out


def clean(p):
    p = re.sub(r"\[(Illustr|Chromotafel|Footnote|Anmerkung|Fußnote|Nota|Grabado|Gravure)[^\]]*\]", "", p)
    p = re.sub(r"- ?\d+ ?- ?(\[unpag\.\])?", " ", p)              # (Winnetou's page numbers: - 12 -)
    p = re.sub(r"\[\d+\]|\{\d+\}|\s?\*+\)", "", p)                # (footnote marks: [1], *))
    p = re.sub(r"\[([^\]\w]*)\]", "", p)                           # (an editor's [,] [?] [ ])
    p = re.sub(r"\[(\w[^\]\[]{0,40})\]", r"\1", p)                  # (an editor's word put in: [dem] -> dem)
    p = re.sub(r"(?<!\w)_(.+?)_(?!\w)", r"\1", p)                    # (_italic_)
    p = p.replace("«", "«").replace("­", "")
    return " ".join(p.split())


SPLIT = re.compile(r"(?<=[.!?…])([»\"”’)]*)\s+(?=[«\"“‘(¿¡—–-]?\s*[\p{Lu}\d—–«\"“¿¡])".replace(r"\p{Lu}", "A-ZÀ-ÞĀ-ŽА-ЯЁ"))


def sentences(p):
    """a paragraph's sentences: cut after . ! ? … (and a closing quote) before a capital or a dash; not after an
    abbreviation or an initial"""
    out, start = [], 0
    for m in SPLIT.finditer(p):
        end = m.start() + len(m.group(1)) if m.group(1) else m.start()
        head = p[start:end]
        last = re.search(r"(\S+)\.[»\"”’)]*$", head)
        if last and last.group(1).lower().strip("«\"“(") in ABBR: continue
        out.append(head.strip()); start = m.end()
    out.append(p[start:].strip())
    return [s for s in out if s]


def heading(p):
    """a chapter heading, a title page line, a table of contents: no sentence's end and short"""
    words = p.split()
    return len(words) <= 30 and not re.search(r"[.!?…:;,»\"”’)]$", p) or p.isupper() and len(words) <= 16 or p.startswith("#")   # (Quijote's chapter titles: long)


PLATT = {"dat", "un", "wat", "ick", "ik", "nich", "hett", "sik", "sick", "wier", "dar", "een", "mien", "dien", "Fru", "Fro", "lütt", "de", "di", "he", "se",
         "to", "nu", "wöören", "aver", "bi", "siener", "sienem", "hest", "kumm", "dohn", "up", "un", "em", "ehren", "nah", "gung", "nicks", "ook", "mi"}
def foreign(lang, s):
    """a sentence not in the language: Low German in Grimm (two of its marker words), French in War and Peace (more
    Latin letters than Cyrillic)"""
    if lang == "de": return sum(1 for w in re.findall(r"\w+", s) if w in PLATT) >= 2
    if lang == "ru": return bool(re.search(r"[A-Za-zÀ-ÿ’']+[\s,]+[A-Za-zÀ-ÿ’']+[\s,]+[A-Za-zÀ-ÿ’']+", s))
    return False


def write(path, text):
    with open(path + ".new", "w", encoding="utf-8") as f: f.write(text)
    os.replace(path + ".new", path)


def build(lang):
    out = os.path.join(TOP, lang, "books")
    os.makedirs(out, exist_ok=True)
    stems, total, size = [], 0, 0
    for stem, title, author in BOOKS[lang]:
        files = sorted(glob.glob(os.path.join(SRC, lang, f"{stem}.txt")) + glob.glob(os.path.join(SRC, lang, f"{stem}-[0-9].txt")))
        if not files: print(f"{lang}: {stem} missing"); continue
        lines = [f"#\t{title}\t{author}"]
        for f in files:
            for p in paragraphs(open(f, encoding="utf-8").read()):
                p = clean(p)
                if not p or heading(p): continue
                for s in sentences(p):
                    if re.search(r"\w", s) and not foreign(lang, s): lines.append(s.replace("\t", " "))
        write(os.path.join(out, f"{stem}.txt"), "\n".join(lines) + "\n")
        stems.append(stem); total += len(lines) - 1; size += os.path.getsize(os.path.join(out, f"{stem}.txt"))
        print(f"  {lang}/books/{stem}.txt: {len(lines) - 1:,} sentences")
    for f in glob.glob(os.path.join(out, "*.txt")):   # (a book no longer in BOOKS: gone)
        if os.path.basename(f)[:-4] not in stems + ["list"]: os.remove(f)
    write(os.path.join(out, "list.txt"), "".join(s + "\n" for s in stems))
    print(f"{lang}/books: {len(stems)} books, {total:,} sentences, {size / 1e6:.1f} MB")

for lang in sys.argv[1:] or BOOKS:
    build(lang)
