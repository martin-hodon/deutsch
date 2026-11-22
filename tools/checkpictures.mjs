// checkpictures.mjs -- CHECKS concepts/pictures.txt: every spec names a scene that draws (at the start, the middle and the
// end of its motion), every concept is one some language has (`POS|first Slovak word`, from */dict.tsv), none twice.
// Prints what is wrong and how many concepts have a picture; exits 1 on a fault.   node tools/checkpictures.mjs [file]
// (another file: checked the same way, and its concepts also against concepts/pictures.txt -- a draft to be merged)
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { sceneOf } from "../engine/pictscenes.js";
import { useFlags } from "../engine/pictflags.js";
import { useBeasts } from "../engine/pictbeasts.js";

const root = new URL("..", import.meta.url).pathname, concepts = new Set();
useFlags(readFileSync(`${root}concepts/flags.txt`, "utf8"));   // (the flags the countries wave: tools/syncflags.py)
useBeasts(readFileSync(`${root}concepts/beasts.json`, "utf8"));   // (the game's animals: tools/syncbeasts.mjs)
for (const d of readdirSync(root)) {
  const f = `${root}${d}/dict.tsv`; if (!existsSync(f)) continue;
  const [head, ...rows] = readFileSync(f, "utf8").split("\n"), H = head.split("\t"), P = H.indexOf("pos"), K = H.indexOf("sk");
  for (const r of rows) { const c = r.split("\t"); if (c[K]) concepts.add(`${c[P]}|${c[K].split(" | ")[0]}`); }
}
let bad = 0, n = 0;
const seen = new Map(), specs = new Set(), file = process.argv[2], main = `${root}concepts/pictures.txt`, have = new Set();
if (file) for (const raw of readFileSync(main, "utf8").split("\n")) { const s = raw.replace(/\s+#.*$/, "").trim(), at = s.lastIndexOf(" = "), sp = s.indexOf(" "); if (s && s[0] !== "#" && at > sp && sp > 0) have.add(`${s.slice(0, sp)}|${s.slice(sp + 1, at).trim()}`); }
readFileSync(file ?? main, "utf8").split("\n").forEach((raw, i) => {
  const s = raw.replace(/\s+#.*$/, "").trim(); if (!s || s[0] === "#") return;
  const at = s.lastIndexOf(" = "), sp = s.indexOf(" ");
  if (at < 0 || sp < 0 || sp > at) { console.log(`${i + 1}: not "POS concept = spec": ${raw}`); bad++; return; }
  const key = `${s.slice(0, sp)}|${s.slice(sp + 1, at).trim()}`, spec = s.slice(at + 3).trim();
  if (!concepts.has(key)) { console.log(`${i + 1}: no such concept: ${key}`); bad++; }
  if (have.has(key)) { console.log(`${i + 1}: ${key} is in concepts/pictures.txt already`); bad++; }
  if (seen.has(key)) { console.log(`${i + 1}: ${key} again (line ${seen.get(key)})`); bad++; }
  seen.set(key, i + 1); specs.add(spec); n++;
  const sc = sceneOf(spec);
  if (!sc) { console.log(`${i + 1}: no scene: ${spec}`); bad++; return; }
  for (const t of [0, 0.5, 0.999]) try { sc.draw(t); } catch (e) { console.log(`${i + 1}: ${spec} at ${t}: ${e.message}`); bad++; break; }
});
console.log(`${n} concepts (of ${concepts.size}, ${(100 * n / concepts.size).toFixed(1)} %), ${specs.size} scenes, ${bad} faults`);
process.exit(bad ? 1 : 0);
