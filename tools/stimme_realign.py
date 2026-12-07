# THE SPEAKING VOICE'S CORPUS, LINED UP AGAIN (between tools/stimme_align.js and tools/stimme_build.py): the engine's ear
# is trained on German, so in another language its boundaries are rough (an English ð or ɹ heard as the nearest German
# sound). From that first alignment this learns the speaker's OWN sounds -- each a small hidden Markov model, two
# states, a diagonal Gaussian over 13 cepstra and their deltas a state, a pause model besides -- and lines every
# recording up again with them (Viterbi, the sounds in their order, a pause allowed between words and at the ends);
# then learns again from that, three times over. Recordings the ear could not line up in full are lined up too.
# Writes the same form as stimme_align.js: wav path, then each sound as symbol:first frame:last frame (10 ms frames,
# the n-th centred 12.5 ms + 10 n ms in), "_" between words.
#
#   python3 -I tools/stimme_realign.py ALIGNED.tsv OUT.tsv [ROUNDS]      (numpy; the map's .venv has it)
import sys, wave, os
import numpy as np

src, out = sys.argv[1:3]
ROUNDS = int(sys.argv[3]) if len(sys.argv) > 3 else 3
NS = 2                                  # states a sound
MIN_VAR = 1e-3

def load(p):
    with wave.open(p) as w:
        r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return x, r

_fb = {}
def features(x, r):
    """13 cepstra (of 26 mel bands, 80 Hz - 7.6 kHz) and their deltas, a 25 ms window every 10 ms, the mean taken off"""
    win, hop, nf = int(r * .025), int(r * .01), 512 if r <= 16000 else 1024
    if r not in _fb:
        f = np.fft.rfftfreq(nf, 1 / r); mel = lambda v: 2595 * np.log10(1 + v / 700)
        e = 700 * (10 ** (np.linspace(mel(80), mel(min(7600, r / 2 - 200)), 28) / 2595) - 1)
        fb = np.array([np.clip(np.minimum((f - e[i]) / (e[i + 1] - e[i]), (e[i + 2] - f) / (e[i + 2] - e[i + 1])), 0, None) for i in range(26)])
        k = np.arange(26); dct = np.cos(np.pi / 26 * (k + .5)[None, :] * np.arange(13)[:, None])
        _fb[r] = (fb, dct, np.hamming(win))
    fb, dct, hw = _fb[r]
    n = max(1, (len(x) - win) // hop + 1)
    idx = np.arange(win)[None, :] + hop * np.arange(n)[:, None]
    fr = np.pad(x, (0, max(0, idx.max() + 1 - len(x))))[idx] * hw
    p = np.abs(np.fft.rfft(fr, nf)) ** 2
    c = np.log(p @ fb.T + 1e-8) @ dct.T
    c -= c.mean(0)
    d = np.zeros_like(c); d[1:-1] = (c[2:] - c[:-2]) / 2
    return np.hstack([c, d]).astype(np.float64)

def key(sym): return sym.replace("ː", "").replace("'", "")

# ---- the corpus, its first alignment -------------------------------------------------------------------------------
rows = []
for line in open(src, encoding="utf-8"):
    path, rest = line.rstrip("\n").split("\t")
    toks = []
    for t in rest.split():
        if t == "_": toks.append(("_", None, None)); continue
        sym, *ab = t.rsplit(":", 2) if t.count(":") >= 2 else t.split(":")[:1] + ["-", "-"]   # (sym:- where the ear missed it)
        a, b = (ab + ["-", "-"])[:2]
        toks.append((sym, None if a == "-" else int(a), None if b == "-" else int(b)))
    rows.append((path, toks))
print(f"{len(rows)} recordings")
F = {}
for i, (path, _) in enumerate(rows):
    x, r = load(path); F[i] = features(x, r)
    if i % 500 == 0: print(f"features {i}")
D = F[0].shape[1]

# ---- the models: per sound NS states (mean, var); "#" the pause ----------------------------------------------------------
def estimate(assign):
    """assign: {state name: [frames]} -> {state: (mean, var, log norm)}"""
    allf = np.vstack([F[i] for i in list(F)[:300]]); gv = allf.var(0)
    M = {}
    for s, fl in assign.items():
        X = np.vstack(fl) if fl else None
        if X is None or len(X) < 3: continue
        m = X.mean(0); v = np.maximum(X.var(0), MIN_VAR * gv + 1e-6)
        if len(X) < 20: v = (len(X) * v + (20 - len(X)) * gv) / 20      # (a rare sound's spread borrowed from all)
        M[s] = (m, v, -.5 * np.sum(np.log(2 * np.pi * v)))
    return M

def first_assign():
    A = {}
    for i, (path, toks) in enumerate(rows):
        X = F[i]; T = len(X); last = 0; spans = [(t[0], t[1], t[2]) for t in toks if t[0] != "_"]
        if any(a is None for _, a, _ in spans): continue
        for s, a, b in spans:
            a, b = max(0, min(a, T - 1)), max(0, min(b, T - 1))
            if b < a: continue
            n = b - a + 1
            for k in range(NS):
                lo, hi = a + n * k // NS, a + n * (k + 1) // NS
                if hi > lo: A.setdefault((key(s), k), []).append(X[lo:hi])
        if spans:   # (the pause: before the first sound, after the last)
            a0, b1 = spans[0][1], spans[-1][2]
            if a0 > 3: A.setdefault(("#", 0), []).append(X[:a0 - 1])
            if b1 < T - 4: A.setdefault(("#", 0), []).append(X[b1 + 2:])
    return A

def loglik(X, st):
    m, v, c = st
    return c - .5 * np.sum((X - m) ** 2 / v, 1)

def align(X, toks, M):
    """Viterbi over the sounds in order: each NS states (stay or go on), a pause state optional at each "_" and at
    the ends. -> [(sym, first frame, last frame)] or None"""
    seq, opt = [], []          # states, and which are optional pauses
    seq.append(("#", 0)); opt.append(True)
    syms = []
    for t in toks:
        if t[0] == "_": seq.append(("#", 0)); opt.append(True); continue
        syms.append((t[0], len(seq)))
        for k in range(NS): seq.append((key(t[0]), k)); opt.append(False)
    seq.append(("#", 0)); opt.append(True)
    S, T = len(seq), len(X)
    if T < sum(1 for o in opt if not o): return None
    fallback = M.get(("#", 0))
    L = np.empty((T, S))
    cache = {}
    for j, s in enumerate(seq):
        if s not in cache:
            st = M.get(s) or M.get((s[0], 0)) or fallback
            cache[s] = loglik(X, st)
        L[:, j] = cache[s]
    NEG = -1e18; stay, go = np.log(.6), np.log(.4)
    V = np.full(S, NEG); V[0] = L[0, 0]
    if S > 1: V[1] = L[0, 1]           # (the first pause skipped)
    back = np.zeros((T, S), np.int32)
    optv = np.array(opt)
    for t in range(1, T):
        a = V + stay                                        # stay
        b = np.full(S, NEG); b[1:] = V[:-1] + go           # one on
        c = np.full(S, NEG); c[2:] = np.where(optv[1:-1], V[:-2] + go, NEG)   # over an optional pause
        best = np.maximum(np.maximum(a, b), c)
        back[t] = np.where(best == a, 0, np.where(best == b, 1, 2))
        V = best + L[t]
    end = S - 1 if V[S - 1] >= V[S - 2] else S - 2
    if V[end] < NEG / 2: return None
    path = np.empty(T, np.int32); j = end
    for t in range(T - 1, -1, -1):
        path[t] = j; j -= back[t, j]
    out = []
    for sym, j0 in syms:
        fr = np.nonzero((path >= j0) & (path < j0 + NS))[0]
        if not len(fr): return None
        out.append((sym, int(fr[0]), int(fr[-1])))
    return out, path, seq

M = estimate(first_assign())
print(f"{len(M)} states from the first alignment")
for rnd in range(ROUNDS):
    A, result, total = {}, {}, 0.0
    for i, (path, toks) in enumerate(rows):
        r = align(F[i], toks, M)
        if r is None: continue
        spans, pth, seq = r; result[i] = spans
        for t, j in enumerate(pth): A.setdefault(seq[j], []).append(F[i][t:t + 1])
    M = estimate(A)
    print(f"round {rnd + 1}: {len(result)} of {len(rows)} lined up")

with open(out + ".new", "w", encoding="utf-8") as f:
    for i, (path, toks) in enumerate(rows):
        if i not in result: continue
        it = iter(result[i]); parts = []
        for t in toks:
            if t[0] == "_": parts.append("_"); continue
            s, a, b = next(it); parts.append(f"{s}:{a}:{b}")
        f.write(f"{path}\t{' '.join(parts)}\n")
os.replace(out + ".new", out)
print(f"{out}: {len(result)} recordings")
