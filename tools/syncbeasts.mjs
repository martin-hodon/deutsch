// syncbeasts.mjs -- THE ANIMALS, BORROWED FROM THE GAME: ../multiverse builds ~180 species from assets/creatures/**.json
// (creatures.js, and bodyspec.js's sculptOf: plain data, no three.js) into SCULPTED bodies -- a field of ellipsoids,
// cones, tubes, boxes, triangles, fins, feathers and horns in the rest pose (metres, x the way it faces, y up, z its
// left), painted (`op: "paint"`: a belly, a blaze) and patterned (a tiger's stripes, a giraffe's patches: coatpat.js,
// laid in each shape's pattern frame at the body's pattern scale). Here each species is written as the few kinds of
// item the pictures' painter draws (engine/pictbeasts.js), into concepts/beasts.json -- only the species
// concepts/pictures.txt shows (`beast NAME`), and any named on the command line. An item:
//
//   { k: "e", g: [cx, cy, cz, ux, uy, uz, vx, vy, vz, wx, wy, wz], c: "#colour" }   an ellipsoid: centre, 3 semi-axes
//   { k: "p", g: [ax, ay, az, bx, by, bz, ra, rb], c }                              a tapered pill (a cone, a tube's span)
//   { k: "f", g: [x, y, z, x, y, z, ...], c }                                       a flat face (a triangle, a fin, a box side)
//   + paint: 1 (colour on the body, not a shape of it), eye: 1, t: "tail" (its body part: PARTS below), pat: [id, ox, oy, oz, ux, uy, uz, vx, vy, vz, wx, wy, wz,
//     r, S] (its coat: the frame's origin and axes, its radius, the pattern scale -- bodymesh.js patFrame, patternOf)
//
//   node tools/syncbeasts.mjs [more names, e.g. tawny-owl]     (again when the game's animals change; then tools/offline.py)
//   node tools/syncbeasts.mjs --list                            every species the game has, by its name here
//   a body's COAT (sculpt.coat: quills, spines, shaggy plumage) is the game's own quills, read from its built shape (coatOf)
//   a VARIANT is VARIANT-SPECIES (`beast polar-bear`: the bear in its `polar` variant -- the definition's `variants`)
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";

const TOP = new URL("..", import.meta.url).pathname, GAME = `${TOP}../multiverse/`;
const { buildCreature, dressed } = await import(`${GAME}creatures.js`);   // (dressed: a species' named VARIANT -- `polar-bear` is the bear's `polar`)
const { sculptOf, markSculpt } = await import(`${GAME}bodyspec.js`);   // (and KINDS.sculpt: the hedgehog)
const { dabsLaid, sheetsLaid } = await import(`${GAME}sculpt.js`);   // (a coat's `dabs` set: its marks laid on the skin as the paints they were; a `sheet`: its faces as the `tri` shapes they were)
const { buildShape } = await import(`${GAME}bodymesh.js`);   // (a body's COAT: the game's own quills, sown on its own surface -- coatOf below)
const bank = new Map(), NAMES = new Map();                     // (the game's definitions by their `use` path; ours: the file's name)
for (const d of readdirSync(`${GAME}assets/creatures`)) for (const f of readdirSync(`${GAME}assets/creatures/${d}`)) {
  const n = f.replace(/\.json$/, ""); bank.set(`creatures/${d}/${n}`, JSON.parse(readFileSync(`${GAME}assets/creatures/${d}/${f}`, "utf8")));
  if (d !== "frames") NAMES.set(n, `creatures/${d}/${n}`);
}
if (process.argv[2] === "--list") { console.log([...NAMES.keys()].sort().join(" ")); process.exit(0); }

// ---- the little geometry it needs ----------------------------------------------------------------------------------
const D = Math.PI / 180;
function rotM([x, y, z] = [0, 0, 0]) {                          // (Euler XYZ, three.js's order -- sculpt.js rotM -- its COLUMNS the axes)
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(x * D), Math.sin(x * D), Math.cos(y * D), Math.sin(y * D), Math.cos(z * D), Math.sin(z * D)];
  return [[cy * cz, -cy * sz, sy], [sx * sy * cz + cx * sz, -sx * sy * sz + cx * cz, -sx * cy], [-cx * sy * cz + sx * sz, cx * sy * sz + sx * cz, cx * cy]];
}
const col = (R, i) => [R[0][i], R[1][i], R[2][i]];
const num = (v) => typeof v === "number" && isFinite(v);
const hex = (c) => typeof c === "number" ? "#" + (c >>> 0).toString(16).padStart(6, "0") : typeof c === "string" && c[0] === "#" ? c : null;
const r4 = (v) => Math.round(v * 1e4) / 1e4;

// ---- a shape's PATTERN FRAME (bodymesh.js frameOf / patFrame, as the game lays its coats) ---------------------------
const nrm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const SOLID = new Set([5, 7, 17, 18, 21, 22, 25, 27, 28, 29, 32, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 63, 64, 65]);
const COAT_PATS = new Set([3, 4, 5, 18, 21, 22, 26, 35, 63]);
const { COATS: PORTED } = await import(`${TOP}engine/coatpat.js`);   // (the coats engine/coatpat.js paints: the rest keep their shape's colour)
function frameOf(p) {
  let o, u;
  const ends = (pts) => { o = pts[0].slice(0, 3); u = nrm(pts[pts.length - 1].slice(0, 3).map((v, k) => v - o[k])); };
  if (p.type === "cone") { o = p.a; u = nrm(p.b.map((v, k) => v - p.a[k])); }
  else if (p.type === "tube" || p.type === "sweep" || p.type === "horn") ends(p.pts);
  else if (p.type === "tri") { o = p.a; u = nrm(p.b.map((v, k) => v - p.a[k])); }
  else if (p.type === "ell" && p.axes) { o = p.c; u = p.axes[p.r.indexOf(Math.max(...p.r))]; }
  else if (p.type === "fin") ends(p.root);
  else { o = p.c ?? [0, 0, 0]; u = [1, 0, 0]; }
  const ref = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let w = nrm(crs(ref, u)), v = crs(u, w);
  const cz = p.type === "cone" ? (p.a[2] + p.b[2]) / 2 : p.type === "tube" || p.type === "sweep" ? o[2] : p.c?.[2] ?? 0;
  if (Math.abs(u[1]) > 0.7 && Math.abs(cz) > 1e-3) {             // (a limb: measured round from its outer side)
    const sz = Math.sign(cz), d = u[2] * sz; v = nrm([-u[0] * d, -u[1] * d, sz - u[2] * d]); w = crs(u, v);
  }
  const r = p.type === "cone" ? (p.ra + p.rb) / 2 : p.pts ? p.pts.reduce((s, q) => s + q[3], 0) / p.pts.length
    : p.type === "fin" ? p.thick ?? 0.02 : p.type === "ell" ? Math.min(...p.r) : p.r ?? 0.05;
  return { o, u, v, w, r };
}
function patOf(p, S) {
  if (!PORTED.has(p.pat)) return undefined;
  let F;
  if (p.patFrame) { const { o, u, v, r } = p.patFrame; F = { o, u, v, w: crs(u, v), r }; }
  else { const G = frameOf(p);
    F = p.animalFrame ? { o: p.animalFrame.o, u: p.animalFrame.u, v: [0, 1, 0], w: [p.animalFrame.u[2], 0, -p.animalFrame.u[0]], r: p.animalFrame.r ?? G.r }
      : SOLID.has(p.pat) ? { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1], r: G.r } : G; }
  const s = COAT_PATS.has(p.pat) ? S : 1;
  return [p.pat, ...F.o, ...F.u, ...F.v, ...F.w, (Array.isArray(F.r) ? Math.min(...F.r) : F.r) / s, s].map(r4);
}

// a shape's BODY PART (`t`: the pictures light it -- `beast fox tail`), told from the game's bone and the shape's id;
// the rest of the head `head` (where a sound's bubble starts), anything else none (the coat)
const PARTS = [
  ["fin", (b, i) => /^(dorsal|dorsalC|anal|pect|pectC|pectoral|pelv|pelvic|caud|caudal|caudC[lsu])[LR]?\d*$/.test(i) || /^(pect|fflip|hflip)/.test(b)],
  ["wing", (b, i) => /^(wing|hand|wpad|wf|foreW|hindW)/.test(b) || /^(prim|primU|sec|secU|tert|cov|gcov|pcov|greater|lesser|ulesser|ugreater|sp(sec|cov|gcov|prim|pcov)|wing|wingTip)$/.test(i)],
  ["beak", (b, i) => /^(upperBill|lowerBill|beak|bill|cere|gape)$/.test(i) || (b === "head" && /^(upper|lower)$/.test(i))],
  ["antler", (b, i) => b === "head" && /^(beam|bez|trez|brow|crown[A-Z]|tine\w*|antler\w*|palm\w*)$/.test(i) && ANTLERED],
  ["antenna", (b) => /^ant[LR]$/.test(b)],
  ["elytra", (b, i) => /^(elytra\d*|elytraSuture|elytraBelly)$/.test(i)],
  ["horn", (b, i) => /^horn/.test(i)],
  ["tusk", (b, i) => /^tusk/.test(i)],
  ["teeth", (b, i) => /^(sabre|fang|canine|tooth)/.test(i)],
  ["trunk", (b, i) => b === "trunk" || /^trunk(Root|Tip)$/.test(i)],
  ["mane", (b, i) => /^mane/.test(i) || (/^(neck|head)$/.test(b) && /^(lk[A-Z]|lock|tuftC?)\d*$/.test(i))],
  ["whiskers", (b, i) => /^whiskers/.test(i)],
  ["quills", (b, i) => /^(bristle|quill)/.test(i) || /^crest[HN]$/.test(i)],
  ["udder", (b, i) => /^udder/.test(b)],
  ["teat", (b, i) => /^teat/.test(b) || i === "teats"],
  ["hump", (b, i) => /^hump/.test(i)],
  ["hoof", (b, i) => /^h?hoof$/.test(i) || (/^foot/.test(b) && /^h?(toe[io]|nail[io])$/.test(i))],
  ["claw", (b, i) => /^h?claw/.test(i)],
  ["paw", (b, i) => /^foot/.test(b) && /^(h?paw|h?toe|carpal|carpalPad|pastern)$/.test(i)],
  ["snout", (b, i) => b === "head" && /^(muzzle|muzzleBase|nose|nosePad|nostril|snout|snoutU|snoutLow|disc|flew|lip|lipU|jaw|underjaw|chin|mouth)$/.test(i)],
  ["tail", (b, i) => /^tai/.test(b) || /^(tail|tailC|undertail|sickle[A-Z]|tailDock|tailhead|dock|stub)$/.test(i)],
  ["ear", (b) => /^ear/.test(b)],
  ["head", (b) => b === "head"],
];
let ANTLERED = false;                                            // (a deer's head: its `brow` is a tine, not a brow)
const partOf = (s) => { const b = String(s.bone ?? ""), i = String(s.id ?? ""); for (const [t, f] of PARTS) if (f(b, i)) return t; return null; };

// (a fish's trunk -- trunk0..19, ellipsoids the game blends smooth -- in a picture would show every one's outline, a
//  ribbed body: drawn instead as one tapering tube through their centres, its girth their height, a third as many pieces)
function smoothTrunk(shapes) {
  const run = shapes.filter((s) => s.type === "ell" && /^trunk\d+$/.test(String(s.id ?? "")) && !s.rot && !s.axes)
    .sort((a, b) => +a.id.slice(5) - +b.id.slice(5));
  if (run.length < 6 || new Set(run.map((s) => String(s.color))).size > 1) return shapes;
  const pick = run.filter((_, i) => i % 3 === 0 || i === run.length - 1), fur = run.find((s) => s.pat) ?? run[0];
  const tube = { ...fur, id: "trunk", type: "tube", r: undefined, pts: pick.map((s) => [...s.c, s.r[1]]) };
  const set = new Set(run); return [tube, ...shapes.filter((s) => !set.has(s))];
}
// (a whisker, a mane's lock: three points are enough in a picture -- root, middle, tip; a strand's first point is in the skin)
const thin = (pts, buried) => { const q = buried && pts.length > 3 ? pts.slice(1) : pts; return q.length > 3 ? [q[0], q[q.length >> 1], q[q.length - 1]] : q; };
// (an insect's bands and spots are PAINT ellipsoids larger than the body they colour -- the game shows only where they
//  meet its surface; drawn whole they stand out as discs. For the `parts` creatures (insects, spiders) each is made the
//  patch of its host's surface inside it: the host ellipsoid -- the same bone's, the one it covers most -- in cells, a
//  hair outside it, those cells whose middle is in the paint, as faces)
function fitPaints(shapes) {
  const R3 = (s) => (Array.isArray(s.r) ? s.r : [s.r, s.r, s.r]);
  const frame = (s) => { const R = s.axes ? null : rotM(s.rot); return [0, 1, 2].map((i) => (s.axes ? s.axes[i] : col(R, i))); };
  const inside = (s, F, r, p) => { const d = p.map((v, k) => v - s.c[k]); return F.reduce((a, ax, i) => a + ((d[0] * ax[0] + d[1] * ax[1] + d[2] * ax[2]) / r[i]) ** 2, 0) < 1; };
  // (a host's surface as a grid of points, a hair outside it: an ellipsoid's in latitude and longitude, a sweep's or a
  //  tube's in rings along its chain -- each ring its point's radius across, `aspect` (the 5th number) of it high)
  const N = 24, K = 1.015;
  const gridOf = (h) => {
    if ((h.type === "ell" || h.type === "sphere") && h.c && h.r != null) {
      const F = frame(h), r = R3(h), M = 14;
      return Array.from({ length: M + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, i) => {
        const a = i / N * 2 * Math.PI, b = -Math.PI / 2 + Math.PI * j / M, w = [Math.sin(b), Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a)];
        return h.c.map((v, q) => v + K * (F[0][q] * r[0] * w[0] + F[1][q] * r[1] * w[1] + F[2][q] * r[2] * w[2])); }));
    }
    if ((h.type === "sweep" || h.type === "tube") && h.pts?.length > 1) {
      const P = h.pts, rows = [], S = 3;
      for (let s = 0; s < P.length - 1; s++) for (let k = 0; k < (s === P.length - 2 ? S + 1 : S); k++) {
        const f = k / S, a = P[s], b = P[s + 1], c = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * f), r = a[3] + (b[3] - a[3]) * f;
        const asp = (a[4] ?? 1) + ((b[4] ?? 1) - (a[4] ?? 1)) * f, d = unit3([0, 1, 2].map((q) => b[q] - a[q]));
        let side = unit3(cross3(d, [0, 1, 0])); if (!side.every(Number.isFinite)) side = [0, 0, 1];
        const up = cross3(side, d);
        rows.push(Array.from({ length: N + 1 }, (_, i) => { const t = i / N * 2 * Math.PI;
          return c.map((v, q) => v + K * r * (Math.cos(t) * side[q] + Math.sin(t) * asp * up[q])); }));
      }
      return rows;
    }
    return null;
  };
  const hosts = shapes.filter((s) => s.op !== "paint" && s.op !== "sub").map((h) => ({ h, G: gridOf(h) })).filter((x) => x.G);
  return shapes.map((s) => {
    if (s.op !== "paint" || (s.type !== "ell" && s.type !== "sphere") || s.r == null || s.pat) return s;
    const F = frame(s), r = R3(s); let best = null, most = 0;
    const own = hosts.filter(({ h }) => h.bone === s.bone || h.bones?.includes(s.bone));
    for (const { h, G } of [...own, ...hosts.filter((x) => !own.includes(x))]) {   // (its own bone's first; else any it lies on)
      if (best && !own.some((x) => x.h === h) && own.length && most) break;
      const quads = [], D = 2;                                   // (each cell cut 3 x 3 where the paint reaches it: a spot round, not square)
      const lerp = (q, u, v) => [0, 1, 2].map((k) => (q[0][k] * (1 - u) + q[1][k] * u) * (1 - v) + (q[3][k] * (1 - u) + q[2][k] * u) * v);
      for (let j = 0; j + 1 < G.length; j++) for (let i = 0; i < N; i++) {
        const q = [G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]];
        const sub = [];
        for (let a = 0; a < D; a++) for (let b = 0; b < D; b++) if (inside(s, F, r, lerp(q, (a + 0.5) / D, (b + 0.5) / D))) sub.push([a, b]);
        if (sub.length === D * D) quads.push(q);
        else for (const [a, b] of sub) quads.push([lerp(q, a / D, b / D), lerp(q, (a + 1) / D, b / D), lerp(q, (a + 1) / D, (b + 1) / D), lerp(q, a / D, (b + 1) / D)]);
      }
      if (quads.length > most) { most = quads.length; best = quads; best.hc = h.c ?? h.pts?.[Math.floor(h.pts.length / 2)].slice(0, 3); }
    }
    if (!best) return { ...s, type: "none" };                 // (on no surface at all: not drawn -- a disc in the air otherwise)
    // (a SPOT -- the patch small beside its host, not round it -- is one flat ellipse lying on the surface: its middle, its
    //  normal (the patch's flattest way), its two widths (a filled disc's spread: twice the deviation); a band stays cells)
    const pts = best.map((q) => [0, 1, 2].map((k) => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4)), n = pts.length;
    const m = [0, 1, 2].map((k) => pts.reduce((a, p) => a + p[k], 0) / n);
    const C = [0, 1, 2].map((a) => [0, 1, 2].map((b) => pts.reduce((z, p) => z + (p[a] - m[a]) * (p[b] - m[b]), 0) / n));
    const E = eig3(C), wide = 2 * Math.sqrt(Math.max(E[0].val, 0)), flat = 2 * Math.sqrt(Math.max(E[2].val, 0));
    const nsum = [0, 0, 0]; for (const q of best) { const c = unit3(cross3(q[2].map((v, k) => v - q[0][k]), q[3].map((v, k) => v - q[1][k]))); if (c.every(Number.isFinite)) c.forEach((v, k) => (nsum[k] += v)); }
    const facing = Math.hypot(...nsum) / best.length;         // (1: all its cells face one way -- a spot; near 0: a ring round the body)
    if (best.length < 3 || flat > wide * 0.35 || facing < 0.75) return { ...s, type: "patch", faces: best };
    const nrm = E[2].vec, out = unit3(m.map((v, k) => v - (hostC(best) ?? m)[k])), sg = nrm[0] * out[0] + nrm[1] * out[1] + nrm[2] * out[2] < 0 ? -1 : 1;
    const th = Math.max(wide, 1e-9) * 0.04;
    return { ...s, type: "ell", rot: undefined, axes: [E[0].vec, E[1].vec, nrm.map((v) => v * sg)], c: m.map((v, k) => v + nrm[k] * sg * th), r: [2 * Math.sqrt(Math.max(E[0].val, 0)), 2 * Math.sqrt(Math.max(E[1].val, 0)), th] };
  });
}
const hostC = (q) => q.hc;
// (a paint WIDER than the tube it colours -- a dormouse's pale tail tip, a marmot's dark one: an ellipsoid round the end
//  of a thin tail, which the game shows only where it meets the tail -- drawn whole it was a ball on the tail's end. The
//  tube is coloured instead where it runs inside it -- a BAND on its chain, as a caterpillar's rings (banded below) --
//  and the paint dropped; a belly's, a blaze's paint, over a body of ellipsoids, stays)
function tipBands(shapes) {
  const R3 = (q) => (Array.isArray(q.r) ? q.r : [q.r, q.r, q.r]), drop = new Set(), extra = new Map();
  for (const p of shapes) {
    if (p.op !== "paint" || (p.type !== "ell" && p.type !== "sphere") || p.r == null || p.pat || p.rot || p.axes) continue;
    const tubes = shapes.filter((h) => h.op !== "paint" && (h.type === "tube" || h.type === "sweep") && h.pts?.length > 1 && (h.bone === p.bone || h.bones?.includes(p.bone)));
    if (!tubes.length || shapes.some((h) => h.op !== "paint" && h.type === "ell" && h.bone === p.bone)) continue;
    const r = R3(p); if (Math.max(...r) <= 1.3 * Math.max(...tubes.flatMap((h) => h.pts.map((q) => q[3])))) continue;
    for (const h of tubes) {
      const P = h.pts, cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(...[0, 1, 2].map((k) => P[i][k] - P[i - 1][k])));
      const L = cum[cum.length - 1] || 1, N = 200, ins = [];
      for (let n = 0; n <= N; n++) { const f = n / N; let i = 0; while (i < P.length - 2 && cum[i + 1] / L < f) i++;
        const u = Math.min(1, Math.max(0, (f * L - cum[i]) / ((cum[i + 1] - cum[i]) || 1))), x = [0, 1, 2].map((k) => P[i][k] + (P[i + 1][k] - P[i][k]) * u);
        ins.push(x.reduce((a, v, k) => a + ((v - p.c[k]) / r[k]) ** 2, 0) < 1); }
      const f0 = ins.indexOf(true), f1 = ins.lastIndexOf(true); if (f0 < 0) continue;
      extra.set(h, [...(extra.get(h) ?? h.bands ?? []), [f0 / N, Math.min(1, (f1 + 1) / N), p.color]]); drop.add(p);
    }
  }
  return shapes.filter((q) => !drop.has(q)).map((q) => (extra.has(q) ? { ...q, type: "sweep", bands: extra.get(q) } : q));
}
// (a symmetric 3 x 3's eigenpairs, largest first: Jacobi turns)
function eig3(A) {
  const a = A.map((r) => r.slice()), V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 30; it++) for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
    if (Math.abs(a[p][q]) < 1e-30) continue;
    const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]), c = Math.cos(th), s = Math.sin(th);
    for (let k = 0; k < 3; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
    for (let k = 0; k < 3; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
    for (let k = 0; k < 3; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x - s * y; V[k][q] = s * x + c * y; }
  }
  return [0, 1, 2].map((i) => ({ val: a[i][i], vec: [V[0][i], V[1][i], V[2][i]] })).sort((x, y) => y.val - x.val);
}
const unit3 = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// (a SWEEP with BANDS -- a caterpillar's rings, [from, to, colour] in shares of its length: its chain cut at every band's
//  edge, each piece in the colour at its middle)
function banded(s, put, extra, tiny) {
  const P = s.pts, cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(...[0, 1, 2].map((k) => P[i][k] - P[i - 1][k])));
  const L = cum[cum.length - 1] || 1, base = hex(s.color), cuts = new Set([0, 1]);
  for (const [a, b] of s.bands) { cuts.add(a); cuts.add(b); }
  P.forEach((_, i) => cuts.add(cum[i] / L));
  const at = (f) => { let i = 0; while (i < P.length - 2 && cum[i + 1] / L < f) i++; const u = Math.min(1, Math.max(0, (f * L - cum[i]) / ((cum[i + 1] - cum[i]) || 1)));
    return [0, 1, 2, 3].map((k) => P[i][k] + (P[i + 1][k] - P[i][k]) * u); };
  const F = [...cuts].filter((f) => f >= 0 && f <= 1).sort((a, b) => a - b);
  for (let i = 0; i + 1 < F.length; i++) {
    const m = (F[i] + F[i + 1]) / 2, band = s.bands.find(([a, b]) => a <= m && m < b), c = (band && hex(band[2])) || base, A = at(F[i]), B = at(F[i + 1]);
    if (F[i + 1] - F[i] < 1e-6 || !c) continue;
    out_push(put, c, extra, A, B);
  }
}
const out_push = (put, c, extra, A, B) => put("p", [...A.slice(0, 3), ...B.slice(0, 3), A[3], B[3]], c);
// a shape -> items
function itemsOf(s, out, tiny, S) {
  const c = hex(s.color); if (!c) return;
  const t = partOf(s); if (t === "teeth") tiny *= 0.3;   // (teeth: small, but a word's picture)
  const extra = { ...(s.op === "paint" ? { paint: 1 } : {}), ...(s.pat ? { pat: patOf(s, S) } : {}), ...(t ? { t } : {}) };
  if (!extra.pat) delete extra.pat;
  const put = (k, g, cc = c) => out.push({ k, g: g.map(r4), c: cc, ...extra });
  const ell = (cc, axes) => { if (Math.max(...axes.map((a) => Math.hypot(...a))) >= tiny) put("e", [...cc, ...axes.flat()]); };
  const pill = (a, b, ra, rb) => { if (Math.max(ra, rb, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2) >= tiny) put("p", [...a.slice(0, 3), ...b.slice(0, 3), ra, rb]); };
  const face = (pts) => put("f", pts.flatMap((p) => p.slice(0, 3)));
  const chain = (pts) => { for (let i = 0; i + 1 < pts.length; i++) pill(pts[i], pts[i + 1], pts[i][3], pts[i + 1][3]); };
  switch (s.type) {
    case "sphere": return ell(s.c, [[s.r, 0, 0], [0, s.r, 0], [0, 0, s.r]]);
    case "ell": {
      if (s.cutAt != null) {                                     // (its lower part carved away -- a turtle's shell over its plastron: the dome above, in faces)
        const [cx, cy, cz] = s.c, [rx, ry, rz] = s.r, n = 24, m = 7, b0 = Math.asin(Math.max(-1, Math.min(1, (s.cutAt - cy) / ry)));
        const P = (i, j) => { const a = i / n * Math.PI * 2, b = b0 + (Math.PI / 2 - b0) * j / m; return [cx + Math.cos(a) * Math.cos(b) * rx, cy + Math.sin(b) * ry, cz + Math.sin(a) * Math.cos(b) * rz]; };
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) face(j === m - 1 ? [P(i, j), P(i + 1, j), P(i, m)] : [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]);
        return;
      }
      const R = s.axes ? null : rotM(s.rot); return ell(s.c, [0, 1, 2].map((i) => (s.axes ? s.axes[i] : col(R, i)).map((v) => v * s.r[i]))); }
    case "box": { const R = s.axes ? null : rotM(s.rot), ax = [0, 1, 2].map((i) => (s.axes ? s.axes[i] : col(R, i)).map((v) => v * s.r[i]));   // (a rounded box: its six sides)
      const P = (w) => s.c.map((v, k) => v + w[0] * ax[0][k] + w[1] * ax[1][k] + w[2] * ax[2][k]);
      for (const [i, j, k] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) for (const sg of [1, -1]) {
        const q = (u, v) => { const w = [0, 0, 0]; w[i] = sg; w[j] = u; w[k] = v; return P(w); };
        face([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)]);
      }
      return; }
    case "cone": return pill(s.a, s.b, s.ra, s.rb);
    case "sweep": if (s.bands?.length) return banded(s, put, extra, tiny);   // (fall through: one colour)
    case "tube": case "horn": return chain(s.strand || t === "mane" ? thin(s.pts, s.strand) : s.pts);
    case "tri": return face([s.a, s.b, s.c]);
    case "patch": for (const q of s.faces) face(q); return;
    case "fin": return face([...s.root, ...[...s.edge].reverse()]);
    case "feathers": for (const r of s.rows) pill(r.at, r.to, r.w * 0.5, r.w * 0.35); return;
    case "membrane": if (s.pts?.length && s.tris?.length && !/^(wing|patag)/i.test(String(s.id ?? ""))) for (let i = 0; i + 2 < s.tris.length; i += 3) face([s.pts[s.tris[i]], s.pts[s.tris[i + 1]], s.pts[s.tris[i + 2]]]); return;
  }                                                            // (a fish's fins as membranes: their triangles; a bat's or a dragon's wing skin: not drawn)
}

// ---- THE FLIERS SAT DOWN (2026-11-21): the birds the game first drew only ALOFT (the eagle, the falcon, the buzzard, the
// eagle-owl, the macaw, the hornbill) are modelled with their wings spread -- the game folds them when they perch
// (skeleton.js PERCH, perchers.js PERCHERS). Here they are drawn the same way, standing: each wing bone turned by its
// `fold` (the arm's frame `squeeze`d), the tail drooped, the body tipped up `pitch` degrees (the perch legs' own,
// footL perchPitch) and the head turned back level. Every item rides its bone: posed * restInv (bodyspec.js's rest)
const { PERCHERS } = await import(`${GAME}perchers.js`);
const PERCH = { fold: [[80, -15, 10], [0, 0, 0], [15, -50, 0]], squeeze: [.7, 1, .35], tail: 15 };   // (skeleton.js PERCH: it imports three, so its numbers here)
const M4 = {
  mul: (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; },
  inv: (m) => {                                                   // (an affine one: its 3x3 inverted, the translation taken back)
    const a = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]];
    const d = a[0] * (a[4] * a[8] - a[5] * a[7]) - a[1] * (a[3] * a[8] - a[5] * a[6]) + a[2] * (a[3] * a[7] - a[4] * a[6]);
    const i = [(a[4] * a[8] - a[5] * a[7]) / d, (a[2] * a[7] - a[1] * a[8]) / d, (a[1] * a[5] - a[2] * a[4]) / d,
               (a[5] * a[6] - a[3] * a[8]) / d, (a[0] * a[8] - a[2] * a[6]) / d, (a[2] * a[3] - a[0] * a[5]) / d,
               (a[3] * a[7] - a[4] * a[6]) / d, (a[1] * a[6] - a[0] * a[7]) / d, (a[0] * a[4] - a[1] * a[3]) / d];
    const t = [m[12], m[13], m[14]], o = [i[0], i[3], i[6], 0, i[1], i[4], i[7], 0, i[2], i[5], i[8], 0, 0, 0, 0, 1];
    for (let r = 0; r < 3; r++) o[12 + r] = -(i[r * 3] * t[0] + i[r * 3 + 1] * t[1] + i[r * 3 + 2] * t[2]);
    return o;
  },
  rot: (x, y, z) => { const R = rotM([x, y, z]); return [R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, 0, 0, 0, 1]; },
  scale: ([x, y, z]) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  pt: (m, p) => [0, 1, 2].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r]),
  vec: (m, p) => [0, 1, 2].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2]),
};
const I4 = M4.scale([1, 1, 1]);
function perched(built, B, name) {                               // -> Map bone -> its matrix (rest to perched), or null: not a flier
  const parts = built.parts ?? [];
  if (built.flight || !parts.some((p) => p.anim?.wing) || !B.restInv) return null;
  const byId = new Map(parts.map((p) => [p.id, p])), at = new Map(B.bones.map((b, i) => [b, i]));
  const spec = PERCHERS[name] ?? {}, pitch = parts.find((p) => p.perchPitch != null)?.perchPitch ?? spec.pitch ?? 40;
  const fold = spec.fold ?? PERCH.fold, squeeze = spec.squeeze ?? PERCH.squeeze;
  const W = B.restInv.map(M4.inv), posed = [], out = new Map();
  for (const [i, id] of B.bones.entries()) {
    const p = byId.get(id), par = p?.parent != null && at.has(p.parent) ? at.get(p.parent) : -1;
    let D = I4;
    if (p?.anim?.wing) {
      let k = 0, q = p; while (q.parent && byId.get(q.parent)?.anim?.wing) { q = byId.get(q.parent); k++; }
      const side = Math.sign(q.pos?.[2] ?? 1) || 1, F = fold[Math.min(k, fold.length - 1)];
      D = M4.rot(side * F[0], side * F[1], F[2]);
      if (k === 0) D = M4.mul(D, M4.scale(squeeze));
    } else if (id === "head") D = M4.rot(0, 0, -pitch);
    else if (id === "tail" && par >= 0 && byId.get(B.bones[par])?.parent == null) D = M4.rot(0, 0, PERCH.tail);
    if (par < 0) D = M4.mul(M4.rot(0, 0, pitch), D);
    posed[i] = par >= 0 ? M4.mul(posed[par], M4.mul(M4.mul(B.restInv[par] && M4.inv(W[par]), W[i]), D)) : M4.mul(W[i], D);
    out.set(id, M4.mul(posed[i], B.restInv[i]));
  }
  return out;
}
function moved(it, m) {                                          // (an item carried by its bone's matrix)
  const g = it.g.slice();
  if (it.k === "e") { g.splice(0, 3, ...M4.pt(m, g.slice(0, 3))); for (const o of [3, 6, 9]) g.splice(o, 3, ...M4.vec(m, g.slice(o, o + 3))); }
  else if (it.k === "p") { g.splice(0, 3, ...M4.pt(m, g.slice(0, 3))); g.splice(3, 3, ...M4.pt(m, g.slice(3, 6))); }
  else for (let o = 0; o + 2 < g.length; o += 3) g.splice(o, 3, ...M4.pt(m, g.slice(o, o + 3)));
  const o = { ...it, g: g.map(r4) };
  if (it.pat) { const P = it.pat.slice(); P.splice(1, 3, ...M4.pt(m, P.slice(1, 4))); for (const q of [4, 7, 10]) P.splice(q, 3, ...M4.vec(m, P.slice(q, q + 3))); o.pat = P.map(r4); }
  return o;
}

// ---- THE COAT (2026-11-22): a sculpted body's `coat` -- a porcupine's quills, a hedgehog's spines, a lynx's ruff -- is
// not shapes but quills the game SOWS on the meshed surface (bodymesh.js sowCoat: each kept a gap from the rest, where
// the coat attribute holds, leaning back, longer where the coat says so). Here it is the very same quills: the body's
// shape built (buildShape, the game's seed), each quill read back from its mesh -- its root ring, its tip, its bands --
// as a tapered pill a band (an unbanded one: a root half and a tip half, the colours it runs between), as wide as the
// three-sided spine looks (three quarters of its corners' radius). The near coat
// when it has at most COAT_MAX quills, else the far one (a third as many, thicker), and past that every k-th, k wider.
const COAT_MAX = 1200, SPINES = new Set(["porcupine", "hedgehog", "echidna"]);   // (whose coat is its spines: `beast porcupine quills` lights it)
const srgb = (v) => { const c = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055; return Math.round(Math.max(0, Math.min(1, c)) * 255); };
const hexOf = (col, v) => "#" + [0, 1, 2].map((k) => srgb(col[3 * v + k]).toString(16).padStart(2, "0")).join("");
function coatOf(B, name) {
  const S = buildShape(B), near = S.quills[0], far = S.quills[1];
  const Q = near && near.n <= COAT_MAX ? near : far; if (!Q || !Q.n) return [];
  const ns = B.coat.sides ?? 3, nb = B.coat.bands?.length ?? 0, per = nb ? (2 * nb + 1) * ns + 1 : ns + 1;
  if (Q.pos.length / 3 !== Q.n * per) throw new Error(`syncbeasts: ${name}'s coat is not ${per} vertices a quill`);
  const step = Math.max(1, Math.ceil(Q.n / COAT_MAX)), wide = Math.sqrt(step), out = [], P = (v) => [0, 1, 2].map((k) => Q.pos[3 * v + k]);
  for (let i = 0; i < Q.n; i += step) {
    const v0 = i * per, tip = P(v0 + per - 1), L = Q.uv[2 * (v0 + per - 1) + 1] || 1;
    const root = [0, 1, 2].map((k) => { let a = 0; for (let m = 0; m < ns; m++) a += Q.pos[3 * (v0 + m) + k]; return a / ns; });
    const rr = Math.hypot(...P(v0).map((x, k) => x - root[k])) * 0.75 * wide, at = (f) => root.map((x, k) => x + (tip[k] - x) * f);
    const bone = B.bones[Q.si[4 * v0]];
    // (its pieces: [from, to, the vertex whose colour it is] -- a band's first ring; unbanded, the root's and the tip's)
    const cuts = nb ? Array.from({ length: nb + 1 }, (_, b) => [Q.uv[2 * (v0 + 2 * b * ns) + 1] / L, b < nb ? Q.uv[2 * (v0 + 2 * (b + 1) * ns) + 1] / L : 1, v0 + 2 * b * ns])
      : [[0, 0.5, v0], [0.5, 1, v0 + ns]];
    for (const [f0, f1, cv] of cuts) if (f1 - f0 > 0.02) out.push({ it: { k: "p", g: [...at(f0), ...at(f1), rr * (1 - f0 * 0.8), rr * (1 - f1 * 0.8)].map(r4), c: hexOf(Q.col, cv), ...(SPINES.has(name) ? { t: "quills" } : {}) }, bone });
  }
  return out;
}

function bake(path, variant = null) {
  const def0 = variant ? dressed(bank.get(path), { variant }) : bank.get(path), built = buildCreature(def0, bank);
  const def = sculptOf(markSculpt(built)), B = def.sculpted, out = [], boneOf = [];
  const pose = path.startsWith("creatures/birds/") && B ? perched(built, B, path.split("/").pop()) : null;
  if (!B) return null;
  const prims = sheetsLaid(dabsLaid(B.prims, B.mesh?.cell));
  const shapes = [...prims.filter((p) => p.op !== "sub" && p.op !== "paint"), ...B.details, ...prims.filter((p) => p.op === "paint")];
  // (a CARVING box from below, upright, wider than an ellipsoid it reaches into: that ellipsoid cut at the box's top)
  for (const q of B.prims) if (q.op === "sub" && q.type === "box" && !q.rot && !q.axes) {
    const top = q.c[1] + q.r[1];
    for (const e of shapes) if (e.type === "ell" && !e.rot && !e.axes && e.bone === q.bone && e.c[1] - e.r[1] < top && top < e.c[1]
      && Math.abs(e.c[0] - q.c[0]) + e.r[0] <= q.r[0] * 1.05 && Math.abs(e.c[2] - q.c[2]) + e.r[2] <= q.r[2] * 1.05 && q.c[1] < e.c[1]) e.cutAt = top;
  }
  ANTLERED = shapes.some((p) => p.bone === "head" && /^(beam|tine|antler|palm)/.test(String(p.id ?? "")));
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const s of shapes) for (const p of [s.c, s.a, s.b, ...(s.pts ?? [])]) if (p && p.slice(0, 3).every(num)) p.slice(0, 3).forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); });
  const tiny = Math.max(...hi.map((v, i) => v - lo[i])) * 0.006; // (what is under 0.6 % of the animal: a brow hair, a scale -- left out)
  for (const s of smoothTrunk(def0.kind === "parts" ? fitPaints(shapes) : tipBands(shapes))) { const n0 = out.length; try { itemsOf(s, out, tiny, B.patScale ?? 1); } catch { /* a shape this does not know: left out */ } for (let j = n0; j < out.length; j++) boneOf[j] = s.bone ?? s.bones?.[0]; }
  for (const e of B.eyes ?? []) {                              // (the eyes: set into the head)
    const r = e.r * 1.05; out.push({ k: "e", g: [...e.at, r, 0, 0, 0, r, 0, 0, 0, r].map(r4), c: hex(e.iris) ?? "#1a1a1a", eye: 1 }); boneOf[out.length - 1] = e.bone;
  }
  if (B.coat) for (const { it, bone } of coatOf(B, path.split("/").pop())) { out.push(it); boneOf[out.length - 1] = bone; }
  if (pose) for (let j = 0; j < out.length; j++) { const m = pose.get(boneOf[j]); if (m) out[j] = moved(out[j], m); }
  return { parts: out, ...(path.startsWith("creatures/sea/") ? { swim: 1 } : {}), ...(def0.kind === "parts" ? { bug: 1 } : {}) };   // (the sea's: drawn in open water)
}

// (a name the game has no file of, VARIANT-SPECIES: that species dressed in its named variant -- `polar-bear` the bear's
//  `polar`, `black-bear` its `black`: a definition's `variants`, creatures.js dressed)
function variantOf(n) {
  if (NAMES.has(n)) return null;
  const i = n.indexOf("-"); if (i < 0) return null;
  const v = n.slice(0, i), base = n.slice(i + 1);
  return NAMES.has(base) && bank.get(NAMES.get(base)).variants?.[v] ? [base, v] : null;
}
const used = new Set(process.argv.slice(2).map((n) => n.split("/").pop()));
for (const m of readFileSync(`${TOP}concepts/pictures.txt`, "utf8").matchAll(/=\s*(?:beast|cry|herd|young)\s+([\w+-]+)/g)) m[1].split("+").forEach((n) => used.add(n));
const all = {};
for (const n of [...used].sort()) {
  const v = variantOf(n);
  if (!NAMES.has(n) && !v) throw new Error(`syncbeasts: the game has no "${n}" (--list: what it has)`);
  const b = v ? bake(NAMES.get(v[0]), v[1]) : bake(NAMES.get(n)); if (!b) throw new Error(`syncbeasts: "${n}" has no sculpted body`);
  all[n] = b;
}
writeFileSync(`${TOP}concepts/beasts.json`, "{\n" + Object.entries(all).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n");
console.log(`syncbeasts: concepts/beasts.json (${Object.keys(all).length} species, ${Object.values(all).reduce((s, v) => s + v.parts.length, 0)} items)`);
