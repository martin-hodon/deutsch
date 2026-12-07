// pictures.js -- PICTURES of a concept, in the dictionary's entry (engine/dictionary.js): small fixed 3-D scenes for the
// words of place, of what hands and bodies do, of time -- and of the abstract ones: how many (count, a share, a fraction),
// in what order, how big or heavy compared, what shape, what state a thing is in, what balls and boxes do (meet, swap,
// follow, appear), how often and how long (never: the time line crossed out; often: dots crowding it), no and with and
// or -- and the concrete and the felt (engine/pictworld.js: a face's feelings, speech and thought bubbles, the
// weather, the family, buying and giving; engine/pictdaily.js: relatives, doing, animals, how things feel; THINGS as
// flat 2-D boards, engine/pictflat.js + pictboards.js: a whole field drawn once -- the laid table, the room, the
// street, the country, the body -- and the word's part glowing (still, unless its move is the word), the rest grey; engine/pictflags.js: a country's flag, the map's, and its people; engine/pictbeasts.js: the
// animals, the game's own species from ../multiverse, with their coats). Keyed by CONCEPT (`POS|ID`, data.js: the first
// Slovak word), so a picture is every language's. Which concept has which scene: concepts/pictures.txt, a line each
// (`POS ID = spec`: the scene's name, its arguments -- `AV nikdy = tl never`, `NUM sedem = count 7`); the scenes:
// engine/pictscenes.js (+ pictworld.js, pictdaily.js, pictflags.js, pictbeasts.js, pictboards.js), built of
// engine/pictkit.js's things (a board paints itself flat: its scene has flat(g, W, H, t, P)). No library:
// flat-shaded faces, balls and limbs, sorted far to near and painted on a canvas from one camera that does not move; a
// scene that moves plays its recorded motion in a loop -- only while it is on the screen; still for whoever asked for
// less motion; a click starts it again.
//
//   await loadPictures()               concepts/pictures.txt, flags.txt and beasts.json read (once; the dictionary's start)
//   const fig = pictureFor(entry)      a <figure> with the canvas, or null (no picture for that concept)
//   pictureFor(entry, { at: 0.5 })     still, at that point of its motion (tools/pictures.html: every scene on a sheet)
//   (an entry with a pictured opposite: the two side by side, its own framed -- oppositeOf(entry))
//   MAP                                 the concepts that have one (`POS|ID` -> spec)
// (the scenes' code -- the boards, the kit, the flags, the animals: some 0.7 MB -- imported only by loadPictures, so the
//  page starts and the words are looked up before it arrives; until then pictureFor gives null)
let camera, palette, paint, underwater, sceneOf = () => null, useFlags, useBeasts, BOARDS = {};

export const MAP = new Map();
let loading = null;
// (`POS concept words = spec`: the concept may have spaces -- "na (navrchu)" --, so split at the last " = "; # a comment)
export function parsePictures(txt, into = MAP) {
  for (const raw of txt.split("\n")) {
    const s = raw.replace(/\s+#.*$/, "").trim(); if (!s || s[0] === "#") continue;
    const i = s.lastIndexOf(" = "), sp = s.indexOf(" "); if (i < 0 || sp < 0 || sp > i) continue;
    into.set(`${s.slice(0, sp)}|${s.slice(sp + 1, i).trim()}`, s.slice(i + 3).trim());
  }
  return into;
}
// (and beside it the flags, concepts/flags.txt -- the countries' pictures wave them, pictflags.js -- and the animals,
// concepts/beasts.json: the game's species baked to parts, pictbeasts.js)
export function loadPictures(url = "concepts/pictures.txt") {
  const text = (u) => fetch(u).then((r) => r.ok ? r.text() : "").catch(() => "");
  return loading ??= Promise.all([text(url), text(url.replace(/pictures\.txt$/, "flags.txt")), text(url.replace(/pictures\.txt$/, "beasts.json")),
    import("./pictkit.js"), import("./pictscenes.js"), import("./pictflags.js"), import("./pictbeasts.js"), import("./pictboards.js")])
    .then(([t, f, b, kit, sc, fl, be, bo]) => {
      ({ camera, palette, paint, underwater } = kit); ({ sceneOf } = sc); ({ useFlags } = fl); ({ useBeasts } = be); ({ BOARDS } = bo);
      useFlags(f); useBeasts(b); return parsePictures(t);
    });
}

// ---- the picture in the page ----------------------------------------------------------------------------------------
// A word with an OPPOSITE that has a picture of its own (the dictionaries' `opposite` column, concepts/opposites.txt:
// leer <> voll, groß <> klein) shows BOTH, side by side -- the pair always in one order, whichever word is looked up
// (the specs' order: `fill 0` left of `fill 1`) -- its own side framed in the accent colour, the other grey and faded.
const W = 340, H = 200;
const specOf = (pos, concept) => MAP.get(`${pos}|${concept}`);
// (the opposite shown beside it: one with a picture unlike its own, of the same scene family first -- dim size small
//  for dim size big, not some other picture of an opposite)
// (not where its own scene already holds both, its word's thing lit: `dim size big` -- the small box grey beside the
//  big one --, the balance's two pans; and two parts of one BOARD: the prince and the princess on the throne board,
//  the other one there already, grey)
const BOTH = new Set(["dim", "scale"]);
export function oppositeOf(entry) {
  const mine = specOf(entry.pos, entry.concept), fam = (s) => s.split(" ")[0];
  if (!mine || !entry.opposite || BOTH.has(fam(mine))) return null;
  const list = entry.opposite.split(" | ").map((k) => { const i = k.indexOf(" "); return { pos: k.slice(0, i), concept: k.slice(i + 1) }; })
    .map((o) => ({ ...o, spec: specOf(o.pos, o.concept) })).filter((o) => o.spec && o.spec !== mine && sceneOf(o.spec));
  if (BOARDS[fam(mine)] && list.some((o) => fam(o.spec) === fam(mine))) return null;
  return list.find((o) => fam(o.spec) === fam(mine)) ?? list.find((o) => !BOTH.has(fam(o.spec))) ?? null;
}
// ---- SCENES: the concepts that share one picture (the dictionary's side-by-side table, a picture beside their rows) --
// a BOARD's parts (`orchard apple`, `orchard pear`: the orchard), a scene's words told apart by its last argument only
// (`dim size big`, `dim size small`: dim size), else the concepts of the very same spec
//   sceneKey(pos, concept)   the scene's name, or null (no picture)
//   scenes()                 name -> [`POS|ID`, ...] (the file's order), built once
export function sceneKey(pos, concept) {
  const spec = specOf(pos, concept); if (!spec) return null;
  const w = spec.split(" ");
  return BOARDS[w[0]] || WHOLE.has(w[0]) ? w[0] : w.length >= 3 ? w.slice(0, -1).join(" ") : spec;
}
// (families drawn as one scene, its word's thing lit -- the solids, the ranks of the living: like a board)
const WHOLE = new Set(["solids", "taxa", "colour", "spectrum"]);
//   sceneSpec(name)          the whole scene at once, nothing lit (a board: `orchard all`), or null
export const sceneSpec = (k) => (BOARDS[k] || WHOLE.has(k) ? `${k} all` : null);
let sceneIndex = null;
export function scenes() {
  if (sceneIndex?.size === MAP.size) return sceneIndex.groups;
  const groups = new Map();
  for (const k of MAP.keys()) { const i = k.indexOf("|"), s = sceneKey(k.slice(0, i), k.slice(i + 1)); (groups.get(s) ?? groups.set(s, []).get(s)).push(k); }
  sceneIndex = { size: MAP.size, groups }; return groups;
}

const drawScene = (g, S, w, h, t, P) => {
  g.clearRect(0, 0, w, h);
  if (S.bg) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, S.bg[0]); gr.addColorStop(1, S.bg[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  if (S.bg?.water) underwater(g, w, h);                        // (under water: shafts of light, the surface waving -- pictkit deep())
  if (S.stars) { g.fillStyle = "#ffffffcc"; for (let i = 0; i < 40; i++) { const x = (i * 97.3) % w, y = (i * 53.7) % (h * 0.55); g.fillRect(x, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2); } }
  if (S.flat) S.flat(g, w, h, t, P); else paint(g, camera(w, h, S.cam), S.draw(t), P);   // (a flat board, pictflat.js: drawn, not painted from a camera)
  if (S.sign) sexSign(g, w - 30, 30, S.sign);
};
// (♀ / ♂ in a round badge -- `beast lion f`: the lioness; drawn as strokes, not a font's glyph)
function sexSign(g, x, y, s) {
  const f = s === "f", r = 7;
  g.save(); g.fillStyle = f ? "#d9467a" : "#3f7fd8"; g.beginPath(); g.arc(x, y, 20, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath();
  if (f) { g.arc(x, y - 4, r, 0, Math.PI * 2); g.moveTo(x, y + 3); g.lineTo(x, y + 13); g.moveTo(x - 5, y + 8.5); g.lineTo(x + 5, y + 8.5); }
  else { const c = [x - 3, y + 3], d = Math.SQRT1_2; g.arc(c[0], c[1], r, 0, Math.PI * 2); g.moveTo(c[0] + r * d, c[1] - r * d); g.lineTo(x + 9, y - 9);
    g.moveTo(x + 2, y - 9); g.lineTo(x + 9, y - 9); g.lineTo(x + 9, y - 2); }
  g.stroke(); g.restore();
}
// WHAT IS WHERE in a scene (the scenes view: the thing pointed at lit, its row with it): each word's picture drawn
// still, small, offscreen; a pixel belongs to the word whose picture there differs most from the scene's usual look
// (the per-pixel median of them all) and is the more colourful there -- its thing lit, where the others have it grey
// --; a pixel no word changes is the scene's ground (-1). Built once per scene, on the first pointing.
//   hitMap(entries) -> (u, v) => the index of the entry there, or -1   (u, v: 0..1 across, down)
const HK = 0.5;
export function hitMap(entries) {
  const w = Math.round(W * HK), h = Math.round(H * HK), P = { ...palette(), whole: true }, imgs = [];
  for (const e of entries) {
    const spec = specOf(e.pos, e.concept), S = spec && sceneOf(spec);
    if (!S) { imgs.push(null); continue; }
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const g = cv.getContext("2d", { willReadFrequently: true }); g.setTransform(HK, 0, 0, HK, 0, 0);
    drawScene(g, S, W, H, S.still ?? 0.999, P);
    imgs.push(g.getImageData(0, 0, w, h).data);
  }
  const live = []; imgs.forEach((d, i) => d && live.push(i));
  const n = live.length, own = new Int16Array(w * h).fill(-1);
  if (n >= 2) {
    const r = new Float32Array(n), gr = new Float32Array(n), b = new Float32Array(n), tmp = new Float32Array(n);
    const med = (a) => { tmp.set(a); tmp.sort(); const m = n >> 1; return n % 2 ? tmp[m] : (tmp[m - 1] + tmp[m]) / 2; };
    const sat = (R, G, B) => Math.max(R, G, B) - Math.min(R, G, B);
    for (let p = 0; p < w * h; p++) {
      const o = p * 4;
      for (let j = 0; j < n; j++) { const d = imgs[live[j]]; r[j] = d[o]; gr[j] = d[o + 1]; b[j] = d[o + 2]; }
      const mr = med(r), mg = med(gr), mb = med(b), ms = sat(mr, mg, mb);
      let best = 40, who = -1;
      for (let j = 0; j < n; j++) {
        const s = sat(r[j], gr[j], b[j]), dist = Math.abs(r[j] - mr) + Math.abs(gr[j] - mg) + Math.abs(b[j] - mb);
        const score = dist * (s >= ms ? 1 : 0.3) + (s - ms) * 0.5;
        if (score > best) { best = score; who = live[j]; }
      }
      own[p] = who;
    }
  }
  return (u, v) => own[Math.min(h - 1, Math.max(0, Math.floor(v * h))) * w + Math.min(w - 1, Math.max(0, Math.floor(u * w)))];
}
//   pictureFor(entry, { pair: false })  its own picture alone, never the pair
//   pictureFor(entry, { spec })         that spec's picture instead (a scene's whole board: sceneSpec)
//   pictureFor(entry, { open })         a click on it calls open() (the entry's picture: its scene in the scenes view)
//   pictureFor(entry, { whole: true })  a board never closes in on a small part (where a scene's words are compared)
export function pictureFor(entry, { at = null, pair = true, spec: given = null, open = null, whole = false } = {}) {
  const spec = given ?? specOf(entry.pos, entry.concept), S = spec && sceneOf(spec);
  if (!S) return null;
  const opp = pair && !given ? oppositeOf(entry) : null;
  const sides = [{ S, me: true, spec }];
  if (opp) { sides.push({ S: sceneOf(opp.spec), me: false, spec: opp.spec }); if (opp.spec < spec) sides.reverse(); }
  const fig = document.createElement("figure"), cv = document.createElement("canvas"), dpr = Math.min(3, (devicePixelRatio || 1) * 1.4);   // (drawn finer than its 340 x 200: shown bigger -- style.css .entry-picture)
  const CW = W * sides.length;
  fig.className = "entry-picture" + (opp ? " pair" : ""); cv.width = CW * dpr; cv.height = H * dpr; fig.append(cv);
  const g = cv.getContext("2d"), P = whole ? { ...palette(), whole: true } : palette();
  for (const s of sides) if (opp) { s.cv = document.createElement("canvas"); s.cv.width = W * dpr; s.cv.height = H * dpr; s.g = s.cv.getContext("2d"); }
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#2a9d8f";
  const frame = (tOf) => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, CW, H);
    if (!opp) return drawScene(g, S, W, H, tOf(S), P);
    sides.forEach((s, i) => {
      s.g.setTransform(dpr, 0, 0, dpr, 0, 0); drawScene(s.g, s.S, W, H, tOf(s.S), P);
      g.save();
      if (!s.me) { g.filter = "grayscale(1)"; g.globalAlpha = 0.35; }
      g.drawImage(s.cv, i * W, 0, W, H); g.restore();
      if (s.me) { g.strokeStyle = accent; g.lineWidth = 3; g.beginPath(); g.roundRect?.(i * W + 3, 3, W - 6, H - 6, 10) ?? g.rect(i * W + 3, 3, W - 6, H - 6); g.stroke(); }
    });
    g.strokeStyle = "#8888"; g.lineWidth = 1; g.beginPath(); g.moveTo(W, 14); g.lineTo(W, H - 14); g.stroke();   // (the line between the two)
  };
  const moving = sides.some((s) => s.S.dur), still = (Sx) => Sx.still ?? 0.999;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (open) { cv.style.cursor = "pointer"; cv.onclick = open; }
  if (!moving || calm || at != null) { frame((Sx) => at ?? still(Sx)); return fig; }   // (still: a moving one at its end, or its `still`)
  let t0 = performance.now(), raf = 0;
  const loop = (now) => {
    if (!cv.isConnected) return io.disconnect();               // (the entry left: the loop with it)
    frame((Sx) => (Sx.dur ? ((now - t0) / 1000 / Sx.dur) % 1 : still(Sx))); raf = requestAnimationFrame(loop);
  };
  const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(loop); });
  io.observe(cv); frame((Sx) => (Sx.dur ? 0 : still(Sx)));
  if (!open) { cv.title = "▶"; cv.onclick = () => { t0 = performance.now(); }; }   // (a click: from the start again)
  return fig;
}
