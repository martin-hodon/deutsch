# rendered text of whole ru.wikisource pages (<p> only, footnote marks and notes dropped): python3 -I wsparse.py OUT.txt TITLE...
import json, sys, time, urllib.parse, urllib.request, html.parser, os
API = "https://ru.wikisource.org/w/api.php"; UA = {"User-Agent": "book-fetch/1.0 (personal language-learning app)"}
class P(html.parser.HTMLParser):
    def __init__(s): super().__init__(); s.out, s.cur, s.inp, s.skip, s.h = [], [], 0, [], None
    def handle_starttag(s, tag, a):
        cls = dict(a).get("class") or ""
        if s.skip: s.skip.append(tag); return
        if tag in ("sup", "style", "script") or "reference" in cls or "noprint" in cls or "ws-noexport" in cls: s.skip.append(tag); return
        if tag == "p": s.inp += 1
        if tag in ("h2", "h3", "h4"): s.h = []
    def handle_endtag(s, tag):
        if s.skip:
            if s.skip[-1] == tag: s.skip.pop()
            return
        if tag in ("h2", "h3", "h4") and s.h is not None:
            t = " ".join("".join(s.h).split()); s.h = None
            if t: s.out.append("## " + t)
        if tag == "p" and s.inp:
            s.inp -= 1; t = " ".join("".join(s.cur).split())
            if t: s.out.append(t)
            s.cur = []
    def handle_data(s, d):
        if s.skip: return
        if s.h is not None: s.h.append(d)
        elif s.inp: s.cur.append(d)
out = sys.argv[1]
with open(out + ".new", "w", encoding="utf-8") as f:
    for t in sys.argv[2:]:
        q = urllib.parse.urlencode({"action": "parse", "page": t, "prop": "text", "format": "json", "formatversion": "2", "disablelimitreport": "1"}).encode()
        for k in range(6):
            try: d = json.load(urllib.request.urlopen(urllib.request.Request(API, data=q, headers=UA), timeout=300)); break
            except urllib.error.HTTPError as e:
                if e.code != 429: raise
                time.sleep(int(e.headers.get("Retry-After") or 0) or 20 * (k + 1))
        p = P(); p.feed(d["parse"]["text"])
        f.write(f"# {t}\n\n" + "\n\n".join(p.out) + "\n\n"); print(t, len(p.out), flush=True); time.sleep(3)
os.replace(out + ".new", out); print(out, os.path.getsize(out))
