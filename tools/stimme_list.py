# THE SPEAKING VOICE'S CORPUS -> LIST.tsv for tools/stimme_align.js: each recording's wav and the IPA of what it reads
# (espeak-ng's reading in the language, in engine/speak.js's symbols -- as the language's dictionary writes them, so that
# the units are found under the names the app asks for). The corpus: one speaker reading sentences into a good
# microphone, LJSpeech layout (metadata*.csv "id|text[|text]", wavs/ID.wav) -- de Thorsten-Voice (openslr.org/95), en
# CMU ARCTIC bdl, pl MC Speech, it M-AILABS, es fr ru zh CSS10 (../language/*, tools in DESIGN.md). Recordings not there are left out.
#
#   python3 -I tools/stimme_list.py CORPUS-DIR LIST.tsv [MAX] [LANG]      (LANG de by default)
import os, re, subprocess, sys

top, out = sys.argv[1:3]
most = int(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3] else 10 ** 9
lang = sys.argv[4] if len(sys.argv) > 4 else "de"
# per language: espeak's voice, then its symbols rewritten to the dictionary's (strings, longest first; "" drops one)
LANGS = {
    "de": ("de", {"ɔø": "ɔʏ", "ɾ": "ʁ", "ɜ": "ɐ", "ɑ": "a", "r": "ʁ"}),        # (the dictionary's ɔʏ: heute)
    # (an American speaker, the dictionary British: his vowels under its names -- oʊ as əʊ, ɛ as e, the short ɔ of
    # "want" as ɒ; the flapped t and the glottal stop as t; ɚ ɐ ᵻ the weak vowels)
    "en": ("en-us", {"oʊ": "əʊ", "ɔː": "ɔː", "ɔɪ": "ɔɪ", "ɔ": "ɒ", "ɛ": "e", "ɚ": "ə", "ɐ": "ə", "ᵻ": "ɪ", "ɾ": "t", "ʔ": "t", "o": "ɔː", "̩": ""}),
    "pl": ("pl", {"ʃ": "ʂ", "ʒ": "ʐ", "ɣ": "x", "ç": "x", "ʲ": "", "̃": ""}),
    "es": ("es", {"ɛ": "e", "eɪ": "ej", "aɪ": "aj", "oɪ": "oj", "aʊ": "aw", "eʊ": "ew", "ɪ": "i", "ʊ": "u"}),   # (its falling diphthongs with a glide, as the dictionary mostly writes them: reino, aire)
    "fr": ("fr-fr", {"yˈi": "ɥˈi", "yˌi": "ɥˌi", "yi": "ɥi"}),     # (lui, nuit, huit: the glide before i, as the dictionary has it)
    "it": ("it", {"aʊ": "au", "eɪ": "ei", "aɪ": "ai", "oʊ": "ou", "ɪ": "i", "ʊ": "u", "ɾ": "r", "h": ""}),   # (its diphthongs as two
    # vowels, as the dictionary writes them; espeak's reduced unstressed i u as i u)
    "ru": ("ru", {"y": "ɨ", "ʃ": "ʂ", "ʒ": "ʐ", "ʑ": "ʐ", "ʌ": "ɐ", "ɑ": "a", "ɭ": "l", "tʃʲ": "tɕ", "ʃʲ": "ɕ", "ɕ": "ɕː"}),   # (ы as ɨ; ш ж retroflex; the unstressed о а as ɐ;
    # espeak's hard ɭ the dictionary's l, its ч tʃʲ the dictionary's tɕ, its щ ɕ the dictionary's ɕː)
}
VOICE, SYMBOLS = LANGS.get(lang, ("", {}))
KEYS = sorted(SYMBOLS, key=len, reverse=True)

# CHINESE (zh): espeak cannot give the dictionary's syllables and tones, so the text (characters) is read here: the longest word
# the dictionary (zh/dict.tsv, its ipa) or HSK (../language/chinese/HSK19, pinyin) knows at each place, else the
# character's first reading (../language/chinese/dictionary, pinyin with tone digits) -- tools/pinyin.py making the IPA
ZH = None
def zh_ipa(text):
    global ZH
    if ZH is None:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import pinyin, unicodedata
        here = os.path.dirname(os.path.abspath(__file__)); data = os.path.join(here, "..", "..", "language", "chinese")
        def marked(num):        # di4 -> dì (the mark on a or e, on o of ou, else on the last vowel; 5: none)
            num = num.replace("u:", "ü").replace("v", "ü"); t = int(num[-1]) if num[-1].isdigit() else 5; b = num.rstrip("012345")
            if t in (0, 5): return b
            i = b.find("a") if "a" in b else b.find("e") if "e" in b else b.find("o") if "ou" in b else max(b.rfind(v) for v in "aeiouü")
            return unicodedata.normalize("NFC", b[:i + 1] + "\u0304\u0301\u030c\u0300"[t - 1] + b[i + 1:])
        words, chars = {}, {}
        for line in open(os.path.join(here, "..", "zh", "dict.tsv"), encoding="utf-8"):
            c = line.rstrip("\n").split("\t")
            if len(c) > 9 and c[5] and c[9] and c[5] != "word": words.setdefault(c[5], c[9].replace(" ", ""))
        for line in open(os.path.join(data, "HSK19"), encoding="utf-8"):
            c = line.rstrip("\n").split("\t")
            if len(c) > 2 and c[1] not in words:
                try: words[c[1]] = pinyin.to_ipa(c[2].replace(" ", ""))
                except Exception: pass
        for line in open(os.path.join(data, "dictionary"), encoding="utf-8"):
            c = line.rstrip("\n").split("\t")
            if len(c) > 4 and len(c[1]) == 1 and c[1] not in chars:
                try: chars[c[1]] = pinyin.to_ipa(marked(c[4].split("/")[0]))
                except Exception: pass
        ZH = (words, chars, max(map(len, words)))
    words, chars, most = ZH
    out, cur, i = [], [], 0
    while i < len(text):
        for k in range(min(most, len(text) - i), 0, -1):
            w = text[i:i + k]
            if w in words or (k == 1 and w in chars): cur.append(words.get(w) or chars[w]); i += k; break
        else:                                    # (not a character known: punctuation, a letter -- a word ends there)
            if cur: out.append("".join(cur)); cur = []
            i += 1; continue
        out.append(cur.pop())                     # (each word the dictionary knows a word of its own)
    if cur: out.append("".join(cur))
    return " ".join(out)

def ipa(text):
    if lang == "zh": return zh_ipa(text)
    said = subprocess.run(["espeak-ng", "-v", VOICE, "-q", "--ipa"], input=text, capture_output=True, text=True, errors="replace", timeout=30).stdout   # (on stdin: a text starting with - is no option)
    said = re.sub(r"\([a-z]+\)", "", " ".join(said.split())).replace("-", "")   # (espeak's language switches, its liaison marks)
    o, i = [], 0
    while i < len(said):
        k = next((k for k in KEYS if said.startswith(k, i)), None)
        if k is None: o.append(said[i]); i += 1
        else: o.append(SYMBOLS[k]); i += len(k)
    return "".join(o)
rows = 0
with open(out, "w") as f:
    for name in sorted(n for n in os.listdir(top) if n.startswith("metadata") and n.endswith(".csv")):
        for line in open(os.path.join(top, name), encoding="utf-8"):
            parts = line.rstrip("\n").split("|")
            if len(parts) < 2 or rows >= most: continue
            wav = os.path.join(top, "wavs", parts[0] + ".wav")
            if not os.path.exists(wav) or os.path.getsize(wav) < 1000: continue
            text = parts[-1].strip()
            if any(c.isdigit() for c in text): continue      # (numbers: espeak's reading may not be the speaker's)
            f.write(f"{wav}\t{ipa(text)}\n"); rows += 1
print(f"{out}: {rows} recordings")
