# THE SPEAKING VOICE'S UNITS (step 2 of 2, after tools/stimme_align.js): from one speaker's recordings, lined up sound by
# sound, every DIPHONE -- from the middle of one sound to the middle of the next, the glide between them as the speaker
# said it -- cut once, at its best: the instance whose two middles are most like those sounds' usual middles (so any
# two units meet where they join, in a sound's steady middle), at the speaker's usual pitch and loudness. Each unit
# keeps its PITCH MARKS (one a glottal cycle, where its voice is on) for engine/stimme.js, which re-times and re-pitches
# it by overlap-adding a grain a cycle. Writes OUT-DIR/stimme.bin (the samples, 16-bit, then the marks, 16-bit) and
# OUT-DIR/stimme.json (the units: key "A B" -> [first sample, samples, start, split, end, first mark, marks] -- 15 ms kept
# beyond each end where there is any, for the crossfade at the joins). OUT-DIR is ../language/stimme_raw/LANG: the app's
# voice is packed from it by tools/stimme_pack.py (16 kHz Opus, a tenth of the size).
#
#   python3 -I tools/stimme_build.py ALIGNED.tsv OUT-DIR ["SOURCE"]   (numpy, scipy: the map's .venv has them)
# (a corpus at 22.05 kHz or more is said at 22.05, one at 16 kHz at its own rate)
import json, os, sys, wave
import numpy as np

src, outdir = sys.argv[1:3]
SOURCE = sys.argv[3] if len(sys.argv) > 3 else "Thorsten-Voice (Thorsten Müller), CC0, openslr.org/95"
with wave.open(open(src, encoding="utf-8").readline().split("\t")[0]) as w: RATE = w.getframerate()
SR = 22050 if RATE >= 22050 else RATE                 # (the voice's rate: the corpus's, or 22.05 kHz from more)
HOP16, MARGIN = 160 / 16000, round(.015 * SR)        # (the aligner's frames: 10 ms, centred 12.5 ms in; 15 ms margins)
def frame_t(f): return f * HOP16 + 0.0125

def load(p):
    with wave.open(p) as w:
        rate = w.getframerate(); assert w.getnchannels() == 1 and w.getsampwidth() == 2
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if rate == SR: return x
    from math import gcd
    from scipy.signal import resample_poly
    g = gcd(SR, rate); return resample_poly(x, SR // g, rate // g).astype(np.float32)

# ---- pitch: each 10 ms frame's period by autocorrelation (60-260 Hz), voiced where it is clearly periodic -------------
def pitch(x):
    # (the normalised cross-correlation of 25 ms against the same lagged, on the wave low-passed to ~1 kHz; the shortest
    # lag nearly as good as the best -- no octave down)
    k = np.exp(-np.arange(-20, 21) ** 2 / 60.0); xl = np.convolve(x, k / k.sum(), "same")
    n, fr, lo, hi = len(x), int(SR * .025), int(SR / 260), int(SR / 60)
    hop = int(SR * .01); T = np.zeros(n // hop + 1); rms = np.zeros_like(T)
    for i in range(len(T)):
        a = xl[i * hop: i * hop + fr + hi]
        if len(a) < fr + hi: break
        a = a - a.mean(); rms[i] = np.sqrt((x[i * hop: i * hop + fr] ** 2).mean())
        w0 = a[:fr]; e0 = np.dot(w0, w0)
        if e0 <= 1e-9: continue
        sq = np.concatenate([[0], np.cumsum(a * a)])
        lags = np.arange(lo, hi); c = np.array([np.dot(w0, a[l:l + fr]) for l in lags]) / np.sqrt(e0 * (sq[lags + fr] - sq[lags]) + 1e-12)
        best = c.max()
        if best < .7: continue
        j = int(np.argmax(c >= .92 * best))
        while j + 1 < len(c) and c[j + 1] > c[j]: j += 1     # (up to that peak's top)
        T[i] = lags[j]
    loud = rms > rms.max() * .02
    T[~loud] = 0
    # (a single frame's octave jump smoothed by its neighbours' median)
    med = np.array([np.median([t for t in T[max(0, i - 2): i + 3] if t] or [0]) for i in range(len(T))])
    T = np.where((T > 0) & (np.abs(T - med) > .2 * med) & (med > 0), med, T)
    return T, hop

# ---- pitch marks: in a voiced stretch one a cycle, at the low-passed wave's peak (the same phase every cycle) ---------
def marks(x, T, hop):
    k = np.exp(-np.arange(-20, 21) ** 2 / 60.0); low = np.convolve(x, k / k.sum(), "same")   # (about 1 kHz down)
    if np.mean(low ** 3) < 0: low = -low                                                      # (the stronger side up)
    out, i, n = [], 0, len(x)
    while i < n:
        f = i // hop
        if f >= len(T): break
        if T[f] <= 0: i += hop; continue
        per = int(T[f]); a, b = i, min(n, i + per)
        m = a + int(np.argmax(low[a:b])) if b > a else a
        if out and m - out[-1] < .6 * per:
            w0 = out[-1] + int(.8 * per); w1 = min(n, out[-1] + int(1.2 * per))
            if w1 <= w0: i += per; continue
            m = w0 + int(np.argmax(low[w0:w1]))
        out.append(m); i = m + int(.8 * per)
        # (searched again from 0.8 of a period on: the next peak)
    return np.array(out, np.int64)

# ---- marks filled in where the voice must be on (a vowel, m n ŋ l j, as the aligner found them): the tracker misses
# a vowel's first cycles after a breath or a stop, and a missing cycle there would be said as hiss -- a cycle on from
# the nearest found, at its period (or the speaker's usual), each at the low-passed wave's peak near where it is due
VOWEL_LETTERS = set("aeiouyɪɛæɑɒɔʊʌəɐɜøœɨʉɯɤɵʏɘ")
SONORANT = lambda s: any(c in VOWEL_LETTERS for c in s) or s.rstrip("ʲ") in {"m", "n", "ŋ", "ɲ", "ɱ", "l", "ʎ", "j", "w", "ɥ", "ɹ", "ɻ"}
def fill(x, M, spans, F0):
    k = np.exp(-np.arange(-20, 21) ** 2 / 60.0); low = np.convolve(x, k / k.sum(), "same")
    if np.mean(low ** 3) < 0: low = -low
    M = sorted(int(m) for m in M); n = len(x)
    def snap(t, per):
        a, b = max(0, int(t - .2 * per)), min(n, int(t + .2 * per) + 1)
        return a + int(np.argmax(low[a:b])) if b > a else int(t)
    def period(t):
        near = [M[i + 1] - M[i] for i in range(len(M) - 1) if abs(M[i] - t) < SR * .06 and SR / 260 < M[i + 1] - M[i] < SR / 60]
        return float(np.median(near)) if near else SR / F0
    for a, b in spans:
        a, b = int(a * SR), int(b * SR)
        inside = [m for m in M if a <= m <= b]
        if not inside:
            per = period((a + b) / 2); t = snap(a + per / 2, per); inside = [t]; M.append(t)
        per = period(inside[0]); t = inside[0] - per        # (back to the sound's start)
        while t >= a: t = snap(t, per); M.append(t); t -= per
        inside = sorted(m for m in M if a <= m <= b)         # (gaps between, and on to its end)
        for i, m in enumerate(inside):
            nxt = inside[i + 1] if i + 1 < len(inside) else b + 1
            per = period(m); t = m + per
            while t < nxt - .6 * per and t <= b: t = snap(t, per); M.append(t); t += per
        M = sorted(set(M))
    return np.array(M, np.int64)

# ---- a short spectrum at a time: 24 log mel bands, the loudness apart ---------------------------------------------------
NF = 512; FREQ = np.fft.rfftfreq(NF, 1 / SR)
mel = lambda f: 2595 * np.log10(1 + f / 700)
edges = 700 * (10 ** (np.linspace(mel(80), mel(7600), 26) / 2595) - 1)
FB = np.array([np.clip(np.minimum((FREQ - edges[i]) / (edges[i + 1] - edges[i]), (edges[i + 2] - FREQ) / (edges[i + 2] - edges[i + 1])), 0, None) for i in range(24)])
WIN = np.hanning(NF)
def spec(x, t):
    c = int(t * SR); a = x[max(0, c - NF // 2): c + NF // 2]
    if len(a) < NF: a = np.pad(a, (0, NF - len(a)))
    p = np.abs(np.fft.rfft(a * WIN)) ** 2
    s = np.log(FB @ p + 1e-9); lvl = s.mean()
    return s - lvl, lvl

def key(sym): return sym.replace("ː", "").replace("'", "")

# ---- pass 1: every sound's middle (its spectrum, level, pitch), and the speaker's usual pitch ---------------------------
rows = []
for line in open(src, encoding="utf-8"):
    path, rest = line.rstrip("\n").split("\t")
    snd, initial = [], True
    for tok in rest.split():
        if tok == "_": initial = True; continue
        sym, a, b = tok.rsplit(":", 2) if tok.count(":") >= 2 else (tok.split(":")[0], "-", "-")
        if a == "-": snd = None; break           # (a sound the ear did not find: the recording is not used)
        # (its context: s a stressed vowel's, w a word's first sound)
        snd.append((key(sym), frame_t(int(a)) - .005, frame_t(int(b)) + .005, ("s" if "'" in sym else "") + ("w" if initial else "")))
        initial = False
    if snd:
        for i in range(len(snd) - 1, 0, -1):     # (espeak's ɔø is the dictionary's ɔʏ: one sound)
            if snd[i - 1][0] == "ɔ" and snd[i][0] == "ø": snd[i - 1:i + 1] = [("ɔʏ", snd[i - 1][1], snd[i][2], snd[i - 1][3])]
        rows.append((path, snd))
print(f"{len(rows)} recordings aligned in full")

mids, f0s, TRACK = {}, [], {}
for r, (path, snd) in enumerate(rows):
    x = load(path); T, hop = pitch(x); TRACK[r] = (T, hop)   # (each clip's pitch tracked once)
    for s, a, b, st in snd:
        m = (a + b) / 2; sp, lvl = spec(x, m); per = T[min(len(T) - 1, int(m * SR) // hop)]
        mids.setdefault(s, []).append((sp, lvl))
        if per > 0: f0s.append(SR / per)
    if r % 500 == 0: print(f"pass 1: {r}")
F0 = float(np.median(f0s))
MEAN = {s: (np.mean([v[0] for v in L], 0), np.median([v[1] for v in L]), np.mean([np.sum((v[0] - np.mean([u[0] for u in L], 0)) ** 2) for v in L[:400]]) + 1e-6) for s, L in mids.items()}
print(f"usual pitch {F0:.0f} Hz; {len(MEAN)} sounds: " + " ".join(f"{s}{len(mids[s])}" for s in sorted(mids, key=lambda s: -len(mids[s]))))

# ---- pass 2: every diphone's instances scored; the best kept -------------------------------------------------------------
def score(x, T, hop, s, t, dur):
    sp, lvl = spec(x, t); m, l0, var = MEAN[s]
    c = np.sum((sp - m) ** 2) / var + abs(lvl - l0) * .5
    per = T[min(len(T) - 1, int(t * SR) // hop)]
    if per > 0: c += abs(12 * np.log2(SR / per / F0)) * .3
    if dur < .035: c += 2
    return c, lvl

best = {}
for r, (path, snd) in enumerate(rows):
    x = load(path); T, hop = TRACK[r]
    # silence ("_") only where there is some: 60 ms or more before the first sound, after the last, or a pause between
    # words -- and quiet (the corpus's clips are cut close: a word's onset from one of those would be clipped)
    peak = np.sqrt(np.max(np.convolve(x * x, np.ones(220) / 220, "valid")))
    quiet = lambda a, b: b - a >= .05 and np.sqrt(np.mean(x[int(a * SR): int(b * SR)] ** 2)) < .04 * peak
    seq = []
    if quiet(snd[0][1] - .06, snd[0][1]) and snd[0][1] >= .06: seq.append(("_", snd[0][1] - .06, snd[0][1], ""))
    for i, s in enumerate(snd):
        if i and s[1] - snd[i - 1][2] > .08 and quiet(snd[i - 1][2] + .01, s[1] - .01): seq.append(("_", snd[i - 1][2], s[1], ""))
        seq.append(s)
    end = min(len(x) / SR, snd[-1][2] + .06)
    if quiet(snd[-1][2], end): seq.append(("_", snd[-1][2], end, ""))
    for i in range(len(seq) - 1):
        (A, a0, a1, fa), (B, b0, b1, fb) = seq[i], seq[i + 1]
        if b0 - a1 > .03: continue                # (a pause between them: not a glide)
        ta = a0 if A == "_" else (a0 + a1) / 2; tb = b1 if B == "_" else (b0 + b1) / 2
        if tb - ta < .03: continue
        c = 0; ga = gb = None
        if A != "_": ca, ga = score(x, T, hop, A, ta, a1 - a0); c += ca
        if B != "_": cb, gb = score(x, T, hop, B, tb, b1 - b0); c += cb
        # the pair's best, and its best in two contexts a word said alone needs: a stressed vowel in it ("|s": not the
        # reduced vowel of a weak syllable), and its second sound a word's first ("|w": a word's onset, fully said)
        for k in [f"{A} {B}"] + ([f"{A} {B}|s"] if "s" in (fa or "") + (fb or "") else []) + ([f"{A} {B}|w"] if "w" in (fb or "") else []):
            if k not in best or c < best[k][0]: best[k] = (c, r, ta, tb, (a1 + b0) / 2, ga, gb)
    if r % 500 == 0: print(f"pass 2: {r}, {len(best)} diphones")

# ---- the units written: each cut, its loudness evened to its sounds' usual, its pitch marks -------------------------------
by_rec = {}
for k, v in best.items():   # (a context's best kept only where it is not the pair's best anyway)
    if "|" in k and best[k.split("|")[0]][1:4] == v[1:4]: continue
    by_rec.setdefault(v[1], []).append((k, v))
samples, mk, units = [], [], {}
at = mat = 0
for r, items in sorted(by_rec.items()):
    path = rows[r][0]; x = load(path); T, hop = TRACK[r]; M = fill(x, marks(x, T, hop), [(a, b) for s, a, b, _ in rows[r][1] if SONORANT(s)], F0)
    for k, (c, _, ta, tb, split, ga, gb) in items:
        A, B = k.split("|")[0].split()
        i0, i1 = int(ta * SR), int(tb * SR)
        pre, post = min(MARGIN, i0), min(MARGIN, len(x) - i1)          # (a little beyond each end: the joins crossfade)
        seg = x[i0 - pre: i1 + post].copy()
        # (gain: each end to its sound's usual level -- in dB, from the band levels -- ramped between)
        g0 = np.exp((MEAN[A][1] - ga) / 2) if ga is not None else None
        g1 = np.exp((MEAN[B][1] - gb) / 2) if gb is not None else None
        g0 = g0 if g0 is not None else g1; g1 = g1 if g1 is not None else g0
        seg *= np.clip(np.interp(np.arange(len(seg)), [pre, pre + i1 - i0], [g0, g1]), .25, 4)
        mm = M[(M >= i0 - pre) & (M < i1 + post)] - (i0 - pre)
        q = np.clip(np.round(seg * 32767), -32768, 32767).astype(np.int16)
        units[k] = [at, len(q), pre, int(split * SR) - i0 + pre, pre + i1 - i0, mat, len(mm)]   # (the unit proper: pre..its end)
        samples.append(q); mk.append(mm.astype(np.uint16)); at += len(q); mat += len(mm)
os.makedirs(outdir, exist_ok=True)
S, Mk = np.concatenate(samples), np.concatenate(mk)
with open(os.path.join(outdir, "stimme.bin.new"), "wb") as f: f.write(S.tobytes()); f.write(Mk.tobytes())
os.replace(os.path.join(outdir, "stimme.bin.new"), os.path.join(outdir, "stimme.bin"))
meta = {"rate": SR, "f0": round(F0, 1), "samples": int(len(S)), "marks": int(len(Mk)), "units": units,
        "source": SOURCE}
with open(os.path.join(outdir, "stimme.json.new"), "w") as f: json.dump(meta, f, ensure_ascii=False, separators=(",", ":"))
os.replace(os.path.join(outdir, "stimme.json.new"), os.path.join(outdir, "stimme.json"))
print(f"{len(units)} diphones, {len(S) / SR:.0f} s of speech, {len(Mk)} pitch marks, {os.path.getsize(os.path.join(outdir, 'stimme.bin')) / 1e6:.1f} MB")
