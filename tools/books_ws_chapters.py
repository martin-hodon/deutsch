# fetch a book from ru.wikisource chapter by chapter: python3 -I wsbook.py "PREFIX/" OUT.txt
# leaf pages only (a page with subpages is a contents page), /ДО (pre-1918 spelling) and /Версия skipped;
# the text of <p> elements only, footnote marks dropped
import json, sys, time, urllib.parse, urllib.request, html.parser, re

API = "https://ru.wikisource.org/w/api.php"
UA = {"User-Agent": "book-fetch/1.0 (personal language-learning app)"}
prefix, out = sys.argv[1:3]

def get(**q):
    q["format"] = "json"; q["formatversion"] = "2"
    r = urllib.request.Request(API, data=urllib.parse.urlencode(q).encode(), headers=UA)
    return json.load(urllib.request.urlopen(r, timeout=60))

titles, cont = [], {}
while True:
    d = get(action="query", list="allpages", apprefix=prefix, aplimit="500", **cont)
    titles += [p["title"] for p in d["query"]["allpages"]]
    if "continue" not in d: break
    cont = {"apcontinue": d["continue"]["apcontinue"]}
titles = [t for t in titles if not re.search(r"/(ДО|Версия \d+)$", t) and "/ДО/" not in t and "/Версия" not in t]
leaves = [t for t in titles if not any(o.startswith(t + "/") for o in titles)]

class P(html.parser.HTMLParser):
    def __init__(s): super().__init__(); s.out, s.cur, s.inp, s.skip = [], [], 0, 0
    def handle_starttag(s, tag, a):
        cls = dict(a).get("class") or ""
        if tag == "p": s.inp += 1
        if tag in ("sup", "style", "script") or "reference" in cls or "noprint" in cls: s.skip += 1
    def handle_endtag(s, tag):
        if tag in ("sup", "style", "script") and s.skip: s.skip -= 1
        if tag == "p" and s.inp:
            s.inp -= 1; t = " ".join("".join(s.cur).split())
            if t: s.out.append(t)
            s.cur = []
    def handle_data(s, d):
        if s.inp and not s.skip: s.cur.append(d)

# natural order: by the API's sort the chapters are alphabetical; keep the page order of the contents pages instead
def order(t):
    nums = {"первая":1,"вторая":2,"третья":3,"четвёртая":4,"четвертая":4,"пятая":5,"шестая":6,"седьмая":7,"восьмая":8,"девятая":9,"десятая":10,"одиннадцатая":11,"двенадцатая":12}
    roman = lambda r: sum({"I":1,"V":5,"X":10,"L":50}[c] * (-1 if i + 1 < len(r) and {"I":1,"V":5,"X":10,"L":50}[c] < {"I":1,"V":5,"X":10,"L":50}[r[i+1]] else 1) for i, c in enumerate(r))
    key = []
    for part in t[len(prefix):].split("/"):
        w = part.split()
        if part.startswith("Эпилог"): key.append(900)
        elif w and w[-1] in nums: key.append(nums[w[-1]])
        elif w and re.fullmatch(r"[IVXL]+", w[-1]): key.append(roman(w[-1]))
        elif w and w[-1].isdigit(): key.append(int(w[-1]))
        elif part.startswith("От автора"): key.append(0)
        else: key.append(500)
        if part.startswith("Эпилог") and len(w) > 1 and w[-1].isdigit(): key[-1] = 900 + int(w[-1])
    return key
leaves.sort(key=order)
print(len(leaves), "chapters:", leaves[0], "...", leaves[-1], flush=True)

def get2(**q):
    for k in range(8):
        try: return get(**q)
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            w = int(e.headers.get("Retry-After") or 0) or 15 * (k + 1); print("429, waiting", w, flush=True); time.sleep(w)
    raise SystemExit("rate limited")
import urllib.error

def brace(t, a="{{", b="}}"):            # drop {{...}} (nested)
    o, d, i = [], 0, 0
    while i < len(t):
        if t.startswith(a, i): d += 1; i += 2; continue
        if d and t.startswith(b, i): d -= 1; i += 2; continue
        if not d: o.append(t[i])
        i += 1
    return "".join(o)
def clean(w):
    w = re.sub(r"<ref[^>/]*/>|<ref[^>]*>.*?</ref>", "", w, flags=re.S)
    w = re.sub(r"<!--.*?-->", "", w, flags=re.S)
    w = re.sub(r"\{\{(?:razr|разр|nobr|sc|i|b|выдел|lang|lang-\w+)\|([^{}|]*)(?:\|[^{}]*)?\}\}", r"\1", w, flags=re.I)
    w = brace(w); w = brace(w, "{|", "|}")
    w = re.sub(r"\[\[(?:Файл|File|Image|Изображение|Категория|Category):[^\]]*\]\]", "", w)
    w = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", w)
    w = re.sub(r"'{2,}", "", w); w = re.sub(r"<[^>]+>", "", w)
    w = re.sub(r"^\s*(=+).*?\1\s*$", "", w, flags=re.M)
    w = w.replace("&nbsp;", " ").replace("&#160;", " ")
    paras = [" ".join(p.split()) for p in re.split(r"\n\s*\n", w)]
    return [p for p in paras if p and not p.startswith(("__", "*", ":", "#", "|", "!"))]

text = {}
for i in range(0, len(leaves), 50):
    d = get2(action="query", prop="revisions", rvprop="content", rvslots="main", titles="|".join(leaves[i:i + 50]))
    for pg in d["query"]["pages"]:
        if "revisions" in pg: text[pg["title"]] = pg["revisions"][0]["slots"]["main"]["content"]
    print(i + 50, "fetched", flush=True); time.sleep(3)
with open(out + ".new", "w", encoding="utf-8") as f:
    for t in leaves:
        if t in text: f.write(f"## {t[len(prefix):]}\n\n" + "\n\n".join(clean(text[t])) + "\n\n")
import os; os.replace(out + ".new", out)
print(out, os.path.getsize(out), len(text), "of", len(leaves))
