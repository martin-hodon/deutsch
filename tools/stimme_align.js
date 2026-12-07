// THE SPEAKING VOICE'S CORPUS, LINED UP (step 1 of 2; tools/stimme_build.py is step 2): one speaker's recordings with
// what they read (LIST.tsv: wav path, IPA -- espeak-ng's reading in speak.js's symbols, tools/stimme_list.py) aligned by
// the engine's own ear (engine/listen.js forceAlignSounds): where every sound begins and ends, in 10 ms frames.
// Writes OUT.tsv: wav path, then each sound as symbol:first frame:last frame (a space between words is "_").
//
//   gjs -m tools/stimme_align.js LIST.tsv OUT.tsv [NET.json] [LANG]      (LANG: whose speech.txt parses the IPA; de)
import Gio from "gi://Gio";
const L = await import("../engine/listen.js");
const { readWav } = await import("./listen_corpus.js");
const { loadProsody, parse } = await import("../engine/speak.js");
const TOP = import.meta.url.replace(/^file:\/\//, "").replace(/\/tools\/[^/]*$/, "");
const read = (p) => Gio.File.new_for_path(p).load_contents(null)[1];
globalThis.fetch ??= async (url) => { const b = read(TOP + "/" + url.replace(/^\.?\//, "")); return { text: async () => new TextDecoder().decode(b), json: async () => JSON.parse(new TextDecoder().decode(b)) }; };
await L.loadProfiles("engine/listen.json");
const [input, out, net, lang = "de"] = ARGV;
if (net && net !== "-") L.setNet(JSON.parse(new TextDecoder().decode(read(net))));
const P = await loadProsody(`${lang}/rules/speech.txt`);
const o = Gio.File.new_for_path(out).replace(null, false, Gio.FileCreateFlags.NONE, null), enc = new TextEncoder();
let done = 0, skipped = 0;
for (const line of new TextDecoder().decode(read(input)).trim().split("\n")) {
  const [path, ipa] = line.split("\t");
  const w = readWav(path), F = L.frames(w.samples, w.rate, { margin: 1e6 }), at = L.forceAlignSounds(F, ipa, P);
  if (!at) { skipped++; continue; }
  const sounds = parse(ipa, P), span = new Map();
  at.forEach((k, f) => { if (k < 0) return; const s = span.get(k); if (s) s[1] = f; else span.set(k, [f, f]); });
  const parts = sounds.map((x, k) => x.gap ? "_" : `${x.s}${x.pal ? "ʲ" : ""}${x.long ? "ː" : ""}${x.stress ? "'" : ""}:${span.get(k)?.join(":") ?? "-"}`);
  o.write_all(enc.encode(`${path}\t${parts.join(" ")}\n`), null);
  if (++done % 200 === 0) print(`${done} aligned, ${skipped} not`);
}
o.close(null);
print(`${out}: ${done} aligned, ${skipped} not`);
