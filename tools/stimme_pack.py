# THE SPEAKING VOICE, PACKED SMALL (after tools/stimme_build.py): the build writes the voice as raw 16-bit samples
# (stimme.bin: the samples, then the pitch marks; stimme.json: its units) -- 4 to 14 MB a language. This writes it as
# the app loads it: the samples at 16 kHz (speech has next to nothing above 8 kHz: 0.02 % of German's energy), coded
# as Opus (stimme.ogg, ffmpeg's libopus) -- about a tenth of the size, the speaker's own waveform kept, the browser
# decoding it once when the voice loads (engine/stimme.js loadStimme) -- and stimme.json with every sample count
# (the units' places and lengths, the pitch marks) rescaled to the new rate, the marks in it as a list.
# The raw voice stays where the build wrote it (../language/stimme_raw/LANG: not shipped), so that a voice is packed
# again from it -- never from the lossy .ogg.
#
#   python3 -I tools/stimme_pack.py RAW-DIR VOICE-DIR [KBPS]        (KBPS 32 by default; numpy, ffmpeg)
import json, os, subprocess, sys
import numpy as np

raw, out = sys.argv[1:3]
kbps = int(sys.argv[3]) if len(sys.argv) > 3 else 32
RATE = 16000

meta = json.load(open(os.path.join(raw, "stimme.json"), encoding="utf-8"))
blob = open(os.path.join(raw, "stimme.bin"), "rb").read()
n, nm, rate = meta["samples"], meta["marks"], meta["rate"]
x = np.frombuffer(blob, np.int16, n)
marks = np.frombuffer(blob, np.uint16, nm, offset=n * 2)
k = RATE / rate

# the samples: resampled and coded in one go (ffmpeg's soxr resampler: its delay made good, so a sample's place
# scales exactly -- checked by decoding it back)
os.makedirs(out, exist_ok=True)
ogg = os.path.join(out, "stimme.ogg")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
                "-af", f"aresample={RATE}:resampler=soxr:precision=28", "-c:a", "libopus", "-b:a", f"{kbps}k",
                "-vbr", "on", "-application", "audio", "-frame_duration", "20", "-f", "ogg", ogg + ".new"],
               input=x.tobytes(), check=True)
os.replace(ogg + ".new", ogg)

# the units: [at, len, a0, split, a1, first mark, marks] -- at in the whole stream, the rest within the unit
units, M = {}, []
for key, (at, ln, a0, split, a1, m0, cnt) in meta["units"].items():
    at2 = round(at * k); ln2 = round((at + ln) * k) - at2
    sc = lambda v: min(ln2 - 1, max(0, round(v * k)))
    units[key] = [at2, ln2, sc(a0), sc(split), sc(a1), len(M), cnt]
    M.extend(sc(int(v)) for v in marks[m0:m0 + cnt])
packed = {"rate": RATE, "f0": meta["f0"], "samples": round(n * k), "codec": "opus", "units": units, "marks": M,
          "source": meta.get("source", "")}
with open(os.path.join(out, "stimme.json.new"), "w", encoding="utf-8") as f: json.dump(packed, f, ensure_ascii=False, separators=(",", ":"))
os.replace(os.path.join(out, "stimme.json.new"), os.path.join(out, "stimme.json"))
for old in ("stimme.bin",):   # (the raw form gone from the app: it lives in RAW-DIR)
    p = os.path.join(out, old)
    if os.path.exists(p) and os.path.realpath(out) != os.path.realpath(raw): os.remove(p)
print(f"{out}: {os.path.getsize(ogg) / 1e6:.2f} MB Opus {kbps} kbps at {RATE} Hz (was {len(blob) / 1e6:.1f} MB), {len(units)} units, {len(M)} marks")
