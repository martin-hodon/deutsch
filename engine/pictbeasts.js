// pictbeasts.js -- ANIMALS from the game's own (../multiverse: assets/creatures, ~180 species with SCULPTED bodies -- a
// field of ellipsoids, tubes, horns, cones, fins and feathers, painted with bellies, stripes and spots): tools/
// syncbeasts.mjs stands each species in its rest pose and writes those shapes as concepts/beasts.json (its header has
// the format). Here an ellipsoid is drawn as the ellipse it is seen as, lit like a ball; a tube or a feather as tapered
// PILLS (the silhouette the game's banner engine draws); a fin or a triangle a flat face; a paint patch over the body it
// is on; the far side a little darker. The field's smooth blending is not here -- the shapes overlap instead, which at
// this size reads as one body. Metres, x the way it faces, y up, z its left (the side the camera sees).
//
//   useBeasts(json)        the baked species (pictures.js loads concepts/beasts.json; the checks read the file)
//   BEASTS                 family name -> builder:
//     beast dog              the animal
//     beast lion f           the female (m: the male) -- the animal (a lioness without the mane, a hind without antlers: SHE), and the sign ♀ / ♂ in the picture's corner
//     beast fox tail         one BODY PART lit (the rest grey): tools/syncbeasts.mjs tags
//                            each shape -- tail wing beak horn antler tusk teeth trunk mane whiskers quills udder teat
//                            hump hoof claw paw snout fin ear head antenna elytra -- and here coat (all but the hard parts), feathers
//     cry dog loud           the animal and a SOUND's bubble from its mouth: loud (!), call, song (♪), soft (~), hiss
//                            (sss), buzz (zzz), growl (grr), whine (…) -- the animal tells which sound, the bubble how
//     young cow+ox f         a FAMILY, mother, father and young, the one meant lit (y the young, f, m), the others grey
//     herd wolf 5            a GROUP of one kind, small (a pack, a herd; fish a shoal in the water; dragonflies in the air)
//     herd lion+wolf+bear    one each of several kinds (a class of animals: mammals, rodents, beasts of prey)
//     group africa zebra     ANIMALS THAT GO TOGETHER (a habitat, a kin: GROUPS), the word's one lit, the others grey
//     taxa genus             the RANKS of a living thing, the highest to the lowest -- Regnum Animalia down to the
//                            species Panthera leo, in Latin (every language's names for them), the word's rank lit
//   BEAST_SPECS            its arguments' words (filled by useBeasts)
import { add, sub, mul, mix, cross, unit, floor, shade, text, deep, Z, TAU } from "./pictkit.js";
import { still, moving, bubble } from "./pictworld.js";

let LIB = {};
const NAMES = [];
export function useBeasts(json) {
  LIB = typeof json === "string" ? (json.trim() ? JSON.parse(json) : {}) : json ?? {};
  NAMES.length = 0; NAMES.push(...Object.keys(LIB));            // (in place: pictscenes' SPECS holds this very list)
}

// ---- one animal's items, its size, where its head is --------------------------------------------------------------
function body(name) {
  const B = LIB[name]; if (!B) return null;
  const one = evenColours(B.parts), items = [], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], see = (p) => p.forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); });
  for (const q of B.parts) {                                   // (concepts/beasts.json: tools/syncbeasts.mjs has the format)
    const g = q.g, extra = { ...(q.pat ? { pat: q.pat } : {}), ...(q.t ? { t: q.t } : {}) };
    if (q.k === "e") {
      const c = g.slice(0, 3), ax = [g.slice(3, 6), g.slice(6, 9), g.slice(9, 12)], R = Math.max(...ax.map((a) => Math.hypot(...a)));
      if (q.paint && c[2] < -0.3 * R) continue;                 // (paint on the far side: not seen)
      if (!q.paint && !q.eye) ax.forEach((a) => { see(c.map((v, i) => v + a[i])); see(c.map((v, i) => v - a[i])); });
      items.push({ k: "ell", c, ax, col: one(q), even: true, dim: c[2] < -0.45 * R && !q.paint && !q.eye, paint: !!q.paint, flat: !!q.eye, over: q.eye ? R * 3 : q.paint ? R * 1.2 : 0, ...extra, ...(q.eye ? { t: "eye" } : {}) });
    } else if (q.k === "p") {
      const a = g.slice(0, 3), b = g.slice(3, 6); if (!q.paint) { see(a); see(b); }
      items.push({ k: "pill", a, b, r1: g[6], r2: g[7], col: one(q), dim: (a[2] + b[2]) / 2 < -0.8 * Math.max(g[6], g[7]) && !q.paint, over: q.paint ? Math.max(g[6], g[7]) * 1.2 : 0, ...extra });
    } else if (q.k === "f") {
      const pts = []; for (let i = 0; i + 2 < g.length; i += 3) pts.push(g.slice(i, i + 3)); pts.forEach(see);
      items.push({ k: "face", n: unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))), col: q.c, two: true, smooth: true, soft: true, p: pts, ...extra });
    }
  }
  // (stood on the floor: a bird the game models aloft and the bake sets down -- syncbeasts.mjs perched -- has its feet above it)
  const up = !B.swim && !AIR.has(name) && lo[1] > 0 ? lo[1] : 0;
  if (up) { lo[1] -= up; hi[1] -= up; }
  if (SNAKE.has(name)) return { ...coil(up ? place(items, { d: [0, -up, 0] }) : items), swim: false, air: false, snake: true };
  return { items: up ? place(items, { d: [0, -up, 0] }) : items, lo, hi, swim: !!B.swim, air: AIR.has(name), bug: !!B.bug };
}
// ONE COLOUR A PART (2026-12-04): the bake gives a body's shapes shades a little apart (a horse's #8a5a33, #7a4a28,
// #a0703f) -- drawn flat they read as a set of balls; each shade near a commoner one (summed channels within 60) takes
// its colour. A coat's paint and the eyes keep theirs
function evenColours(parts) {
  const n = new Map(), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  for (const q of parts) if (!q.paint && !q.eye && /^#[0-9a-f]{6}$/i.test(q.c)) n.set(q.c, (n.get(q.c) ?? 0) + 1);
  const by = [...n.keys()].sort((a, b) => n.get(b) - n.get(a)), to = new Map();
  for (const c of by) {
    const x = rgb(c), home = by.find((d) => to.get(d) === d && n.get(d) >= n.get(c) && rgb(d).reduce((t, v, i) => t + Math.abs(v - x[i]), 0) < 60);
    to.set(c, home ?? c);
  }
  return (q) => (q.paint || q.eye ? q.c : to.get(q.c) ?? q.c);
}
// (a snake the game lays out straight: on the ground in an S, each piece turned along the curve -- seen from higher up)
const SNAKE = new Set(["snake", "anaconda", "python", "boa", "cobra", "grass-snake", "viper", "rattlesnake", "slowworm"]);
function coil(items) {
  const b0 = bounds(items), L = b0.hi[0] - b0.lo[0], amp = L * 0.16, waves = 1.5, fat = 1.5;   // (and thicker: a picture's snake is not a line)
  const at = (x) => { const u = (x - b0.lo[0]) / L, ph = u * waves * TAU; return { z: amp * Math.sin(ph) * (0.4 + 0.6 * (1 - u)), th: Math.atan(amp * waves * TAU / L * Math.cos(ph)) }; };
  const P = ([x, y, z]) => { const { z: dz, th } = at(x), c = Math.cos(th), s = Math.sin(th); return [x * 0.8, y, dz + z * c]; };
  const R = (x0) => { const { th } = at(x0), c = Math.cos(th), s = Math.sin(th); return ([x, y, z]) => [(x * c - z * s) * fat, y * fat, (x * s + z * c) * fat]; };
  const out = items.map((it) => {
    const x0 = it.c ? it.c[0] : it.a ? (it.a[0] + it.b[0]) / 2 : it.p ? it.p.reduce((a, q) => a + q[0], 0) / it.p.length : 0, r = R(x0);
    return { ...it, ...(it.c && { c: P(it.c) }), ...(it.ax && { ax: it.ax.map(r) }), ...(it.a && { a: P(it.a), b: P(it.b), r1: it.r1 * fat, r2: it.r2 * fat }), ...(it.p && { p: it.p.map(P), n: r(it.n) }),
      ...(it.pat && { pat: [it.pat[0], ...P(it.pat.slice(1, 4)), ...r(it.pat.slice(4, 7)), ...r(it.pat.slice(7, 10)), ...r(it.pat.slice(10, 13)), it.pat[13], it.pat[14]] }) };
  });
  const b = bounds(out); return { items: out, lo: b.lo, hi: b.hi };
}
const AIR = new Set(["dragonfly"]);                             // (in flight, its pose: drawn in the air)
// (an item's points: its bounds)
const ptsOf = (it) => it.k === "ell" ? it.ax.flatMap((a) => [add(it.c, a), sub(it.c, a)]) : it.k === "pill" ? [it.a, it.b] : it.p ?? [];
function bounds(items) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const it of items) for (const p of ptsOf(it)) p.forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); });
  return { lo, hi, c: mix(lo, hi, 0.5), size: Math.max(...hi.map((v, i) => v - lo[i])) };
}
// (moved, scaled by k, turned by `yaw` about the upright through `o` -- its coat's frame with it)
function place(items, { k = 1, yaw = 0, d = [0, 0, 0], o = [0, 0, 0] } = {}) {
  const cs = Math.cos(yaw), sn = Math.sin(yaw), R = ([x, y, z]) => [x * cs + z * sn, y, -x * sn + z * cs];
  const P = (q) => add(add(o, mul(R(sub(q, o)), k)), d);
  return items.map((it) => ({ ...it, ...(it.c && { c: P(it.c) }), ...(it.ax && { ax: it.ax.map((a) => mul(R(a), k)) }),
    ...(it.a && { a: P(it.a), b: P(it.b), r1: it.r1 * k, r2: it.r2 * k }), ...(it.p && { p: it.p.map(P), n: R(it.n) }),
    ...(it.over && { over: it.over * k }),
    ...(it.pat && { pat: [it.pat[0], ...P(it.pat.slice(1, 4)), ...R(it.pat.slice(4, 7)), ...R(it.pat.slice(7, 10)), ...R(it.pat.slice(10, 13)), it.pat[13], it.pat[14] * k] }) }));
}
// (shade() sets its shadow a fixed 4 cm aside: for a small animal -- an insect a centimetre long -- that offset scaled down)
const ground = (lo, hi, span, s = 1, k = Math.min(1, span / 1.5)) => [floor(span * 1.6, span), shade([(lo[0] + hi[0]) / 2 - 0.04 * (1 - k), 0, (lo[2] + hi[2]) / 2 + 0.03 * (1 - k)], (hi[0] - lo[0]) * 0.42 * s, ((hi[2] - lo[2]) * 0.5 + (hi[0] - lo[0]) * 0.05) * s, 0, 0.16 * s)];
const WATER = deep("#dcebf4", "#b9d4e6"), SKY = ["#e4eefa", "#cfe0f4"];
// THE WATER'S EDGE (2026-11-22): the animals of the water that are not drawn IN it -- the duck and the swan afloat, the
// flamingo wading, the otter, the beaver, the hippo, the crocodile and the frog on a bank, the penguin on the ice -- seen
// against a pale blue (the water behind them), on rippled water (pictkit waterFace), the bank or the ice a patch under
// them; never on the near-white card a land animal stands on
const SHORE = ["#e2eef8", "#c4dcee"];
const WET = { duck: "float", swan: "float", pelican: "float", coot: "float", cormorant: "float", flamingo: "wade", heron: "wade",
              otter: "bank", beaver: "bank", hippo: "bank", crocodile: "bank", frog: "bank", penguin: "ice", "polar-bear": "ice" };
const BANK = { bank: "#b9a27a", ice: "#eef4f9" };
function shore(kind, lo, hi, span) {
  const water = { ...floor(span * 1.6, span), col: "water" }, out = [water];
  if (BANK[kind]) {                                             // (the bank: an irregular patch round its feet, a little wider than it)
    const cx = (lo[0] + hi[0]) / 2, cz = (lo[2] + hi[2]) / 2, rx = (hi[0] - lo[0]) * 0.75 + span * 0.06, rz = (hi[2] - lo[2]) * 0.9 + span * 0.08;
    out.push({ k: "flat", col: BANK[kind], p: Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, w = 1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 7);
      return [cx + Math.cos(a) * rx * w, 0.004, cz + Math.sin(a) * rz * w]; }) });
  }
  const k = Math.min(1, span / 1.5);
  out.push(shade([(lo[0] + hi[0]) / 2 - 0.04 * (1 - k), 0.006, (lo[2] + hi[2]) / 2 + 0.03 * (1 - k)], (hi[0] - lo[0]) * 0.42, (hi[2] - lo[2]) * 0.5 + (hi[0] - lo[0]) * 0.05, 0.006, kind === "float" ? 0.1 : 0.16));
  return out;
}

// ---- the animal, and one of its parts lit ---------------------------------------------------------------------------
const HARD = new Set(["beak", "claw", "hoof", "horn", "antler", "tusk", "teeth", "whiskers", "teat", "eye", "quills"]);
const LIT = {
  coat: (it) => !HARD.has(it.t),                                // (the fur, the feathers, the scales: all of it but the hard parts)
  feathers: (it) => it.t === "wing" || it.t === "tail",
};
const grey = (it) => (it.t === "eye" ? it : { ...it, col: "dim", pat: undefined });
// (what only the male has -- a mare keeps her mane, a reindeer cow her antlers)
const SHE = { lion: "mane", deer: "antler", moose: "antler" };
function beast(name, part) {
  const sex = part === "f" || part === "m" ? part : null; if (sex) part = null;   // (the female, the male: its sign in the corner -- pictures.js drawScene)
  const A = body(name); if (!A) return null;
  let { items, lo, hi } = A;
  if (sex === "f" && SHE[name]) items = items.filter((it) => it.t !== SHE[name]);   // (a lioness: no mane; a hind: no antlers)
  const w = hi[0] - lo[0], cx = (lo[0] + hi[0]) / 2, cz = (lo[2] + hi[2]) / 2;
  const h = A.swim ? hi[1] - lo[1] : hi[1] - Math.min(0, lo[1]), whole = A.swim ? Math.max(w * 1.4, h / 0.42) : A.bug ? Math.max(w * 1.3, (hi[2] - lo[2]) * 1.45, h / 0.4) : Math.max(w * 1.3, h / 0.4);   // (a neon tetra fills its picture as a whale does)
  let at = A.swim ? [cx, (lo[1] + hi[1]) / 2, cz] : [cx, h * 0.5, cz], span = whole;
  if (part) {
    const lit = LIT[part] ?? ((it) => it.t === part);
    const on = items.filter(lit); if (!on.length) return null;  // (that animal has none: no picture)
    items = items.map((it) => (lit(it) ? (it.t === "whiskers" && it.k === "pill" ? { ...it, r1: it.r1 * 2.5, r2: it.r2 * 2.5 } : it) : grey(it)));
    // (a small part -- whiskers, teeth, a claw, a beak -- the camera nearer it: the animal round it cut by the frame)
    const b = bounds(on); if (b.size < whole * 0.22) { at = b.c; span = Math.max(b.size * 3.2, whole * 0.5); }
  }
  if (A.swim) return still(() => [items], { at, span, yaw: 0.3, pitch: 0.34, bg: WATER }, sex ? { sign: sex } : {});
  if (WET[name]) return still(() => [shore(WET[name], lo, hi, whole), items], { at, span, yaw: 0.3, pitch: 0.2, bg: SHORE }, sex ? { sign: sex } : {});
  return still(() => [A.snake ? floor(whole * 1.6, whole) : ground(lo, hi, whole, A.bug ? 0.6 : 1), items], { at, span, yaw: 0.3, pitch: A.snake ? 0.75 : A.bug ? 0.55 : 0.16 }, sex ? { sign: sex } : {});
}

// ---- its SOUND: a bubble from its mouth -----------------------------------------------------------------------------
// (the animal set to one size, 1.2 long or high -- the bubble's own sizes then as the talking figures' are)
const SAY = { loud: ["!", 0.36], call: ["!", 0.26], song: ["♪ ♫", 0.24], soft: ["~", 0.36], hiss: ["sss", 0.2], buzz: ["zzz", 0.2], growl: ["grr", 0.2], whine: ["…", 0.3] };
function cry(name, how = "loud") {
  const A = body(name), say = SAY[how]; if (!A || !say) return null;
  const k = 1.2 / Math.max(A.hi[0] - A.lo[0], A.hi[1] - Math.min(0, A.lo[1])), items = place(A.items, { k });
  const H = bounds(items.filter((it) => ["head", "beak", "snout", "eye", "ear", "whiskers"].includes(it.t)));
  const B = bounds(items), head = H.size < 1e8 ? H : { lo: [B.hi[0] - 0.2, B.hi[1] - 0.2, 0], hi: B.hi, c: [B.hi[0] - 0.1, B.hi[1] - 0.1, 0] };
  const mouth = [head.hi[0], head.c[1] - 0.03, 0.3], big = how === "loud" ? 1.15 : how === "whine" || how === "soft" ? 0.8 : 1;
  const c = [head.hi[0] + 0.26 * big, head.hi[1] + 0.2 * big, 0.3];
  const span = Math.max(B.hi[0], c[0] + 0.4 * big) - Math.min(B.lo[0], 0) + 0.5, mid = (Math.max(B.hi[0], c[0] + 0.4 * big) + B.lo[0]) / 2;
  const top = Math.max(B.hi[1], c[1] + 0.25 * big), ylo = A.swim ? B.lo[1] : 0;
  const cam = { at: [mid, (top + ylo) / 2, 0], span: Math.max(span, (top - ylo) / 0.5), yaw: 0.0001, pitch: A.swim ? 0.1 : 0.12, ...(A.swim && { bg: WATER }), ...(WET[name] && { bg: SHORE }) };
  return moving(1.2, (t) => {
    const s = big * (1 + 0.07 * Math.sin(t * TAU * (how === "loud" ? 3 : 1)));
    return [A.swim ? [] : WET[name] ? shore(WET[name], B.lo, B.hi, cam.span * 1.2) : ground(B.lo, B.hi, cam.span * 1.2), items, bubble(c[0], c[1], 0.28 * s, 0.18 * s, "say", { to: mouth }), text(say[0], [c[0], c[1] - (how === "whine" ? 0 : say[1] * 0.25) * s, 0.31], say[1] * 0.8 * s, how === "loud" ? "ball" : "hi", 3)];
  }, cam, { still: 0.25 });
}

// ---- a GROUP: one kind, several, or one of each of several kinds --------------------------------------------------
function herd(kinds, n) {
  const names = kinds.split("+"); if (!names.every((x) => LIB[x])) return null;
  const one = names.length === 1, many = one ? Math.max(2, Math.min(12, +n || 5)) : names.length, A0 = body(names[0]);
  const swim = A0.swim, air = A0.air, free = swim || air, out = [];
  let rnd = 7; const r = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
  const sizeOf = (A) => Math.max(A.hi[0] - A.lo[0], A.hi[1] - Math.min(0, A.lo[1]));
  // (several kinds: side by side, each its own size softened -- a frog smaller than a horse, but seen; one kind: in rows,
  //  the far ones a little higher on the page)
  const bodies = Array.from({ length: many }, (_, i) => (one ? A0 : body(names[i]))), big = Math.max(...bodies.map(sizeOf));
  const ks = bodies.map((A) => (one ? (0.8 + 0.25 * r()) / sizeOf(A) : Math.pow(sizeOf(A) / big, 0.35) / sizeOf(A)));
  const cols = one ? Math.ceil(Math.sqrt(many * 1.4)) : many, rows = Math.ceil(many / cols);
  let x0 = 0;
  bodies.forEach((A, i) => {
    const k = ks[i], row = Math.floor(i / cols), col = i % cols, w = (A.hi[0] - A.lo[0]) * k;
    const x = one ? (col - (Math.min(cols, many - row * cols) - 1) / 2) * 1.1 + (row % 2) * 0.4 + (r() - 0.5) * 0.2 : x0 + w / 2;
    x0 += w + 0.18;
    const z = one ? (row - (rows - 1) / 2) * -0.85 + (r() - 0.5) * 0.2 : 0, y = free ? (r() - 0.5) * 0.5 + row * 0.2 : 0;
    const base = [-(A.lo[0] + A.hi[0]) / 2 * k, free ? -(A.lo[1] + A.hi[1]) / 2 * k : -A.lo[1] * k, -(A.lo[2] + A.hi[2]) / 2 * k];   // (on the floor: a parrot's perching feet too)
    out.push(place(A.items, { k, yaw: (r() - 0.5) * (one ? 0.7 : 0.25), d: add(base, [x, y, z]) }));
  });
  const B = bounds(out.flat()), w = B.hi[0] - B.lo[0], h = B.hi[1] - (free ? B.lo[1] : 0);
  const cam = { at: [(B.lo[0] + B.hi[0]) / 2, free ? (B.lo[1] + B.hi[1]) / 2 : h * 0.45, (B.lo[2] + B.hi[2]) / 2], span: Math.max(w * 1.12, h / 0.45), yaw: 0.15, pitch: free ? 0.2 : 0.32,
    ...(swim && { bg: WATER }), ...(air && { bg: SKY }) };
  const shadows = free ? [] : out.map((it) => { const b = bounds(it); return shade([b.c[0], 0, b.c[2]], (b.hi[0] - b.lo[0]) * 0.42, (b.hi[2] - b.lo[2]) * 0.55, 0, 0.14); });
  return still(() => [free ? [] : floor(cam.span * 1.6, cam.span * 1.1, [cam.at[0], 0, cam.at[2]]), shadows, out], cam);
}

// ---- ANIMALS THAT GO TOGETHER: one SET -- a habitat's, a kin's -- each word lighting its own animal (in its colours, on a
// lit patch of floor; the others grey), so the words of a set are one scene (pictures.js sceneKey: `group africa`):
//   group africa elephant     the big African mammals, the elephant lit (Elefant); `group africa zebra` the zebra (Zebra)
// (more than five: two rows, the bigger ones behind; sizes softened -- a meerkat seen beside an elephant)
const GROUPS = {
  africa: ["elephant", "giraffe", "rhinoceros", "hippo", "lion", "zebra", "wildebeest"],
  savanna: ["cheetah", "leopard", "hyena", "jackal", "impala", "baboon", "ostrich", "meerkat", "aardvark"],
  farm: ["cow", "ox", "horse", "donkey", "pig", "sheep", "ram", "goat", "llama"],
  poultry: ["turkey", "goose", "duck", "rooster", "chicken", "guineafowl", "quail", "pigeon"],
  forest: ["moose", "bear", "deer", "boar", "wolf", "lynx", "fox", "badger"],
  woodland: ["hare", "squirrel", "hedgehog", "marmot", "weasel", "polecat", "mole", "shrew", "vole", "dormouse"],
  polar: ["walrus", "polar-bear", "muskox", "reindeer", "seal", "penguin", "puffin"],
  apes: ["gorilla", "orangutan", "chimpanzee", "baboon", "gibbon", "macaque", "guenon"],
  australia: ["kangaroo", "emu", "cassowary", "koala", "platypus", "echidna"],
  americas: ["bison", "puma", "tapir", "llama", "capybara", "anteater", "sloth", "armadillo", "raccoon", "opossum", "skunk"],
  asia: ["tiger", "bactrian", "water-buffalo", "giantpanda", "orangutan"],
  pets: ["shepherd-dog", "dog", "cat", "guinea-pig", "hamster", "gerbil", "budgie", "canary"],
  rodents: ["capybara", "beaver", "porcupine", "marmot", "muskrat", "squirrel", "rat", "hamster", "guinea-pig", "jerboa"],
  reptiles: ["crocodile", "monitor", "green-iguana", "turtle", "chameleon", "gecko", "wall-lizard", "skink"],
  raptors: ["condor", "vulture", "eagle", "osprey", "buzzard", "falcon", "harrier", "tawny-owl", "little-owl"],
  waterbirds: ["pelican", "swan", "flamingo", "heron", "stork", "crane", "goose", "duck", "cormorant", "coot"],
  songbirds: ["raven", "crow", "magpie", "jay", "starling", "blackbird", "thrush", "sparrow", "robin", "chaffinch", "tit", "wren"],
  sea: ["sperm-whale", "humpback", "orca", "shark", "dolphin", "swordfish", "ray", "octopus", "sea-turtle"],
  fish: ["sturgeon", "catfish", "pike", "carp", "zander", "trout", "perch", "eel"],
};
const GROUP_BG = { sea: WATER, fish: WATER, waterbirds: SHORE };
function group(set, name) {
  const kinds = GROUPS[set]; if (!kinds || !kinds.includes(name) || !kinds.every((x) => LIB[x])) return null;
  const bodies = kinds.map(body), swim = bodies.every((A) => A.swim);
  const sizeOf = (A) => Math.max(A.hi[0] - A.lo[0], A.hi[1] - Math.min(0, A.lo[1]));
  const big = Math.max(...bodies.map(sizeOf)), ks = bodies.map((A) => Math.pow(sizeOf(A) / big, 0.32) / sizeOf(A));
  // (the rows: in the set's order -- biggest first -- the first half behind)
  const two = kinds.length > 5, nBack = two ? Math.ceil(kinds.length / 2) : kinds.length, out = [], spots = [];
  const rows = two ? [[...kinds.keys()].slice(0, nBack), [...kinds.keys()].slice(nBack)] : [[...kinds.keys()]];
  rows.forEach((row, ri) => {
    const ws = row.map((i) => (bodies[i].hi[0] - bodies[i].lo[0]) * ks[i]), gap = 0.12, all = ws.reduce((a, b) => a + b, 0) + gap * (row.length - 1);
    let x = -all / 2 + (two && ri ? 0.25 : 0);
    const z = two ? (ri ? 0.55 : -0.55) : 0;
    row.forEach((i, j) => {
      const A = bodies[i], k = ks[i], cx = x + ws[j] / 2; x += ws[j] + gap;
      const y = swim ? (ri ? -0.25 : 0.25) + (j % 2 ? 0.08 : -0.08) : 0;
      const base = [-(A.lo[0] + A.hi[0]) / 2 * k, swim ? -(A.lo[1] + A.hi[1]) / 2 * k : -A.lo[1] * k, -(A.lo[2] + A.hi[2]) / 2 * k];
      const items = kinds[i] === name ? A.items : A.items.map(grey);
      out.push(place(items, { k, yaw: 0.12 * (j % 2 ? 1 : -1), d: add(base, [cx, y, z]) }));
      spots.push([cx, z, ws[j] * 0.55]);
    });
  });
  const B = bounds(out.flat()), w = B.hi[0] - B.lo[0], h = B.hi[1] - (swim ? B.lo[1] : 0);
  const me = kinds.indexOf(name), sp = spots[me];
  const cam = { at: [(B.lo[0] + B.hi[0]) / 2, swim ? (B.lo[1] + B.hi[1]) / 2 : h * 0.45, (B.lo[2] + B.hi[2]) / 2], span: Math.max(w * 1.08, h / 0.5), yaw: 0.1, pitch: swim ? 0.18 : 0.3,
    ...(GROUP_BG[set] && { bg: GROUP_BG[set] }) };
  const lit = swim ? [] : { k: "flat", col: "hi", a: 0.35, p: Array.from({ length: 24 }, (_, i) => [sp[0] + Math.cos(i / 24 * TAU) * sp[2], 0.003, sp[1] + Math.sin(i / 24 * TAU) * sp[2] * 0.5]) };
  const shadows = swim ? [] : out.map((it) => { const b = bounds(it); return shade([b.c[0], 0, b.c[2]], (b.hi[0] - b.lo[0]) * 0.42, (b.hi[2] - b.lo[2]) * 0.55, 0, 0.14); });
  return still(() => [swim ? [] : floor(cam.span * 1.6, cam.span * 1.2, [cam.at[0], 0, cam.at[2]]), lit, shadows, out], cam);
}

// ---- A FAMILY: the mother, the father and the young one small in front of them -- ONE scene per species, each of its
// words lighting its own member (in its colours, on a lit patch of floor; the other two grey, their sign grey):
//   young dog            a puppy: a bitch and a dog, the pup between them in front -- the pup lit (Welpe)
//   young dog f          the same three, the mother lit (Hündin); `m` the father (Rüde)
//   young cow+ox         mother + father of other names (the cow and the bull: Kalb; `f` Kuh, `m` Stier); the young one is
//                        the mother's kind, without what only grown ones carry (antlers, horns, tusks, a mane)
// (the dictionary's scenes gather `young cow+ox f` with `young cow+ox`: its last argument told apart -- pictures.js sceneKey)
const GROWN = new Set(["antler", "horn", "tusk", "mane"]), CHILD = 0.45;
// (a young one in its own down: a chick yellow, no comb -- its brown feathers yellow, its red comb gone, beak and legs kept)
const rgb = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c) ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : null;
const DOWN = { chicken: "#f4d03c" };
const downy = (items, col) => items.flatMap((it) => {
  const c = rgb(it.col); if (!col || !c || it.t === "beak" || it.t === "eye") return [it];
  if (c[0] > 150 && c[1] < 90) return [];                       // (the comb, the wattles)
  return c[1] / c[0] < 0.62 ? [{ ...it, col, pat: undefined }] : [it];
});
function young(kinds, who = "y") {
  const [mom, dad = mom] = kinds.split("+"); if (!LIB[mom] || !LIB[dad] || !"yfm".includes(who)) return null;
  const M = body(mom), F = body(dad), k = 1 / Math.max(M.hi[0] - M.lo[0], M.hi[1] - Math.min(0, M.lo[1]));
  const her = SHE[mom] ? M.items.filter((it) => it.t !== SHE[mom]) : M.items, kid = downy(M.items.filter((it) => !GROWN.has(it.t)), DOWN[mom]);
  const wM = (M.hi[0] - M.lo[0]) * k, wF = (F.hi[0] - F.lo[0]) * k, gap = 0.12;
  const P = (A, items, kk, x, z, yaw) => place(items, { k: kk, yaw, d: [x - (A.lo[0] + A.hi[0]) / 2 * kk, -A.lo[1] * kk, z - (A.lo[2] + A.hi[2]) / 2 * kk] });
  const xM = -(wM + gap) / 2, xF = (wF + gap) / 2, zKid = 0.55;
  // (the one the word means in its colours, the other two grey -- each word of the family its own picture of one scene)
  const as = (me, items) => (who === me ? items : items.map(grey));
  const mother = P(M, as("f", her), k, xM, -0.15, 0.25), father = P(F, as("m", F.items), k, xF, -0.25, 0.1), child = P(M, as("y", kid), k * CHILD, 0.05, zKid, 0.35);
  const B = bounds([...mother, ...father, ...child]), top = B.hi[1];
  const hM = (M.hi[1] - M.lo[1]) * k, hF = (F.hi[1] - F.lo[1]) * k;
  // (a lit patch of floor under the meant one)
  const spot = { y: [0.05, zKid, wM * CHILD * 0.62], f: [xM, -0.15, wM * 0.5], m: [xF, -0.25, wF * 0.5] }[who];
  const lit = { k: "flat", col: "hi", a: 0.35, p: Array.from({ length: 24 }, (_, i) => [spot[0] + Math.cos(i / 24 * TAU) * spot[2], 0.003, spot[1] + Math.sin(i / 24 * TAU) * spot[2] * 0.55]) };
  const w = B.hi[0] - B.lo[0], sizeS = Math.max(w, top) * 0.075, high = top + sizeS * 1.8;   // (the signs over the parents' heads)
  const cam = { at: [(B.lo[0] + B.hi[0]) / 2, high * 0.44, 0.15], span: Math.max(w * 1.15, high / 0.5), yaw: 0.12, pitch: 0.3 };
  return still(() => [floor(cam.span * 1.6, cam.span * 1.1, [cam.at[0], 0, 0.1]), lit,
    [mother, father].map((it) => { const b = bounds(it); return shade([b.c[0], 0, b.c[2]], (b.hi[0] - b.lo[0]) * 0.42, (b.hi[2] - b.lo[2]) * 0.55, 0, 0.14); }),
    mother, father, child,
    text("\u2640", [xM, hM + sizeS * 0.9, -0.15], sizeS, who === "f" ? "#d9467a" : "dim", 3), text("\u2642", [xF, hF + sizeS * 0.9, -0.25], sizeS, who === "m" ? "#3f7fd8" : "dim", 3)], cam);
}

// ---- THE RANKS, Regnum to Species: a ladder of boxes narrowing down, the word's rank lit ----------------------------
// (Latin -- the names every language uses; the lion, the one most know)
const TAXA = [["kingdom", "Regnum", "Animalia"], ["phylum", "Phylum", "Chordata"], ["class", "Classis", "Mammalia"],
  ["order", "Ordo", "Carnivora"], ["family", "Familia", "Felidae"], ["genus", "Genus", "Panthera"], ["species", "Species", "Panthera leo"]];
function taxa(rank = "all") {
  const me = TAXA.findIndex((x) => x[0] === rank); if (me < 0 && rank !== "all") return null;
  const flat = (g, W, H, t, P) => {
    const n = TAXA.length, top = 10, rowH = (H - 20) / n;
    TAXA.forEach(([, rk, name], i) => {
      const lit = rank === "all" || i === me, wd = W * (0.94 - i * 0.08), x = (W - wd) / 2, y = top + i * rowH;
      g.fillStyle = lit ? P.hi : P.tile; g.globalAlpha = lit ? 1 : 0.9;
      g.beginPath(); g.roundRect ? g.roundRect(x, y + 1, wd, rowH - 3, 5) : g.rect(x, y + 1, wd, rowH - 3); g.fill(); g.globalAlpha = 1;
      if (!lit) { g.strokeStyle = P.dim; g.lineWidth = 1; g.stroke(); }
      g.textBaseline = "middle"; g.textAlign = "left"; g.font = `500 ${Math.round(rowH * 0.42)}px system-ui, sans-serif`;
      g.fillStyle = lit ? "#ffffffcc" : P.mute; g.fillText(rk, x + 8, y + rowH / 2);
      g.textAlign = "right"; g.font = `${i >= 5 ? "italic " : ""}700 ${Math.round(rowH * 0.5)}px system-ui, sans-serif`;
      g.fillStyle = lit ? "#ffffff" : P.ink; g.fillText(name, x + wd - 8, y + rowH / 2);
    });
  };
  return { draw: () => [], cam: {}, flat };
}

export const BEASTS = { beast, cry, herd, young, taxa, group };
export const BEAST_SPECS = { beast: NAMES, cry: [...Object.keys(SAY)], herd: ["NAME n", "NAME+NAME+..."], young: ["NAME", "MOTHER+FATHER", "NAME f", "NAME m"], taxa: ["all", ...TAXA.map((x) => x[0])], group: Object.entries(GROUPS).map(([g, k]) => `${g} ${k.join("|")}`) };
