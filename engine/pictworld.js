// pictworld.js -- THE WORLD'S SCENES for the dictionary's pictures (engine/pictscenes.js takes them into its registry):
// the concrete and the felt -- a FACE that shows what one feels (happy, sad, angry, afraid ...) and its parts, the BODY
// with one part lit, what people SAY and THINK (a speech or a thought bubble: a question, a tick, a light bulb), the
// WEATHER (rain, snow, wind, a storm, fire, ice melting), the LAND and the sky's things (a mountain, an island, a river,
// the moon, a planet), THINGS of the house and the street (a door, a chair, a key, a car, a train), the FAMILY (a child, a
// parent, the old), BUYING and GIVING between two people, being SICK. Built of engine/pictkit.js's things, the same rule
// as everywhere: what is meant in colour (red, teal, its own), the rest grey.
//
//   WORLD                   family name -> builder (its arguments as in pictscenes.js: `face sad`, `thing car`)
//   WORLD_SPECS             family name -> its arguments' words
import { add, sub, mul, dot, cross, mean, unit, mix, X, Y, Z, TAU, box, block, shade, floor, crate, ball, limb, table, figure, grounded, house,
  xmark, tick, text, tank, cylinder, cone, flat, stroke, circlePts, keys, IN } from "./pictkit.js";

const still = (draw, cam, more) => ({ draw, cam, bg: cam.bg, stars: cam.stars, ...more });   // (a camera's bg, stars: the scene's)
const moving = (dur, draw, cam, more) => ({ dur, draw, cam, bg: cam.bg, stars: cam.stars, ...more });
const each = (it, f) => Array.isArray(it) ? it.map((x) => each(x, f)) : it && f(it);
// (things scaled by k about `o`, then moved by d -- a child is a grown-up made smaller)
const xform = (items, k = 1, d = [0, 0, 0], o = [0, 0, 0]) => each(items, (it) => {
  const P = (q) => add(add(o, mul(sub(q, o), k)), d);
  return { ...it, ...(it.p && { p: it.p.map(P) }), ...(it.c && { c: P(it.c) }), ...(Array.isArray(it.a) && { a: P(it.a), b: P(it.b) }), ...(it.r != null && { r: it.r * k }), ...(it.r1 != null && { r1: it.r1 * k, r2: it.r2 * k }), ...(it.ax && { ax: it.ax.map((v) => mul(v, k)) }), ...(it.size != null && { size: it.size * k }) };
});
// (recoloured -- the ones not meant grey; the floor and the shadows left)
const tint = (items, col, a) => each(items, (it) => it.k === "ground" || it.col === "#000000" ? it : { ...it, col, ...(a != null && (it.k === "limb" ? { alpha: a } : { a })) });
const over = (items, o) => each(items, (it) => ({ ...it, over: o }));
const TOWARD = -Math.PI / 2;                                    // (a figure facing the onlooker)
const STAND = { hips: [0, 0], knees: [0, 0], arms: [0.08, -0.08], elbows: [0.2, 0.2] };
const man = (x, z = 0, o = {}) => withHead(figure(grounded({ ...STAND, face: TOWARD, at: [x, 0, z], ...o })), { face: o.face ?? TOWARD, seed: o.seed ?? x * 7 + z * 13 + 2 });
// A FIGURE'S HEAD made a person's (man, woman, the old): hair -- short, or `long` down the back, `hair` its colour --
// and a small face on the side it looks to: eyes (a white, a coloured iris, a pupil), brows the hair a shade darker, a
// smile. Its pieces tagged `part: "face"` / "hair" (a lit or tinted figure recolours them with the rest)
function withHead(fig, { face = TOWARD, seed = 0, hair = null, long = false, smile = 0.06 } = {}) {
  const items = fig.flat(Infinity).filter((it) => !it.plain), h = items.find((it) => it.part === "head"); if (!h) return fig;   // (the figure's plain face: this one instead)
  const L = looks(Math.round(Math.abs(seed))), hc = hair ?? L.hair, brow = hair ? darkerOf(hair, 0.72) : L.brow;
  const F = [Math.cos(face), 0, -Math.sin(face)], S = [Math.sin(face), 0, Math.cos(face)], r = h.r, c = h.c, back = mul(F, -1), away = [0, 0, -0.04];
  const on = (u, v, e = 0) => add(c, mul(unit(add(F, add(mul(S, u), [0, v, 0]))), r + e)), tag = (it, part = "face") => ({ ...it, part, over: (it.over ?? 0) + (h.over ?? 0) });
  const out = [items, tag({ k: "ball", c: add(c, add(mul(back, 0.025 * r / 0.12), add([0, 0.03 * r / 0.12, 0], mul(away, r / 0.12)))), r: r * 1.04, col: hc }, "hair")];
  if (long) out.push({ ...tag(limb(add(c, add(mul(back, 0.5 * r), mul(away, r / 0.12))), add(c, add(mul(back, 0.58 * r), [0, -1.6 * r, -0.06 * r / 0.12])), r * 0.82, hc), "hair"), over: (h.over ?? 0) - 3 * r });   // (sorted behind the body: never a beard over the chest)
  for (const s of [-1, 1]) out.push(tag({ k: "ball", c: on(s * 0.33, 0.1), r: r * 0.2, col: "white" }), tag({ k: "ball", c: on(s * 0.33, 0.08, r * 0.1), r: r * 0.13, col: L.iris }),
    tag({ k: "ball", c: on(s * 0.33, 0.08, r * 0.16), r: r * 0.065, col: PUPIL }), tag(limb(on(s * 0.17, 0.38, r * 0.03), on(s * 0.5, 0.37, r * 0.03), r * 0.07, brow)));
  out.push(tag(limb(on(-0.24, -0.33, r * 0.02), on(0, -0.33 - smile, r * 0.02), r * 0.06, LIP)), tag(limb(on(0, -0.33 - smile, r * 0.02), on(0.24, -0.33, r * 0.02), r * 0.06, LIP)));
  return out;
}
const HEAD = 1.58;                                              // (a standing figure's head, its centre's height)
const PCAM = { at: [0, 0.9, 0], span: 3.4, yaw: 0.2, pitch: 0.15 };
const coin = (c, col = "gold") => cylinder(c, 0.07, 0.025, col, 14, c[1]).slice(1);
const coins = (x, z, n, y0 = 0) => Array.from({ length: n }, (_, i) => coin([x, y0 + i * 0.027, z]));

// ---- THE FACE: a big head, its eyes, brows, mouth -- what one feels; its parts ringed --------------------------------
const FC = [0, 0.62, 0], FR = 0.42;
const fz = (x, y, out = 0) => [x, FC[1] + y, Math.sqrt(Math.max(0, FR * FR - x * x - y * y)) + 0.004 + out];   // (a point on the face's front)
const line3 = (pts, r, col, o = 2) => pts.slice(1).map((q, i) => ({ ...limb(pts[i], q, r, col), over: o }));
const curve = (x0, x1, f, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return fz(x, f(x)); });
const ring = (x, y, r, col = "hi") => line3(Array.from({ length: 25 }, (_, i) => fz(x + Math.cos(i / 24 * TAU) * r, y + Math.sin(i / 24 * TAU) * r * 0.9, 0.02)), 0.014, col, 4);
// (the face's colours: never the page's ink -- white in a dark theme, it made white brows and all-white eyes. The hair
//  and the eyes vary with the face's `seed`; the brows are the hair a shade darker, the lashes and lids near black)
const HAIRS = ["#6b4226", "#3a2616", "#2a2220", "#b8863a", "#8a3e1e", "#5a3a22"], IRISES = ["#6b4423", "#3f7fc8", "#4f8a4a", "#8a6a2a", "#5f7f9a", "#2f5f9f"];
const LASH = "#2a2024", PUPIL = "#141218", LIP = "#a33a3a", MOUTH_IN = "#5a1f24";
const darker = (hex, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
const looks = (seed = 0) => { const n = Math.abs(Math.round(seed)), hair = HAIRS[n % HAIRS.length]; return { hair, brow: darker(hair, 0.72), iris: IRISES[(n * 7 + 3) % IRISES.length] }; };
const seedOf = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
// (an EYE open: the white, a coloured iris, its pupil and a glint -- `w` the white's size, `pr` the iris's, `look` up or down)
const eyeAt = (ex, ey, w, pr, look, iris) => [{ k: "ball", c: fz(ex, ey, -0.04), r: w, col: "white", over: 2 },
  { k: "ball", c: fz(ex, ey + look, 0.02), r: pr, col: iris, over: 3 }, { k: "ball", c: fz(ex, ey + look, 0.03), r: pr * 0.5, col: PUPIL, over: 3.5 },
  { k: "ball", c: fz(ex - pr * 0.35, ey + look + pr * 0.4, 0.04), r: pr * 0.22, col: "white", over: 4 }];
// (the MOUTH: one shape, never two -- a line (a smile, a frown, flat, wavy), or OPEN: laughing (`mouth` > 0) a wide D --
//  its upper lip nearly straight, the teeth along it, the tongue below -- else an O as round as `open`)
function mouthOf({ mouth = 0, open = 0, wavy = false, lit = null, skin = "skin" }) {
  const col = lit === "mouth" || lit === "lip" ? "ball" : LIP;
  if (!open) return line3(curve(-0.15, 0.15, (x) => -0.18 + mouth * (x / 0.15) ** 2 + (wavy ? 0.018 * Math.sin(x / 0.15 * 3 * Math.PI) : 0)), 0.02, col);
  if (mouth > 0) {                                                   // (laughing: the corners up, the lower lip a deep curve)
    const w = 0.15, top = (x) => -0.15 + 0.035 * (x / w) ** 2, low = (x) => -0.15 + 0.035 - (open * 2.6 + 0.02) * (1 - (x / w) ** 2);
    const N = 12, up = Array.from({ length: N + 1 }, (_, i) => -w + 2 * w * i / N), rim = [...up.map((x) => fz(x, top(x), 0.01)), ...up.slice(1, -1).reverse().map((x) => fz(x, low(x), 0.01))];
    const teeth = [...up.slice(2, -2).map((x) => fz(x, top(x) - 0.003, 0.015)), ...up.slice(2, -2).reverse().map((x) => fz(x, top(x) - 0.045 * (1 - (x / w) ** 2 * 0.6), 0.015))];
    const tongue = up.slice(3, -3).map((x) => fz(x, low(x) + 0.012, 0.016)), tc = fz(0, low(0) + 0.06, 0.016);
    return [{ k: "face", n: Z, col: MOUTH_IN, two: true, lit: true, over: 2.4, p: rim }, { k: "face", n: Z, col: "white", two: true, lit: true, over: 2.6, p: teeth },
      { k: "face", n: Z, col: "#d8606e", two: true, lit: true, over: 2.5, p: [...tongue, tc] }, line3([...rim, rim[0]], 0.014, col, 2.8)];
  }
  const ring = Array.from({ length: 21 }, (_, i) => fz(Math.cos(i / 20 * TAU) * open * 0.85, -0.19 - open * 0.3 + Math.sin(i / 20 * TAU) * open * 1.1, 0.01));
  return [{ k: "face", n: Z, col: MOUTH_IN, two: true, lit: true, over: 2.4, p: ring.slice(0, -1) }, line3(ring, 0.014, col, 2.8)];
}
function head({ eyes = "open", brows = 0, browIn = 0, browTilt = 0, mouth = 0, wavy = false, open = 0, tear = false, sweat = false, blush = false, skin = "skin", lit = null, extra = [], seed = 0 } = {}) {
  const L = looks(seed);
  const out = [shade([0, 0, 0], 0.35, 0.25, 0, 0.12), limb([-0.36, 0.06, -0.05], [0.36, 0.06, -0.05], 0.14, "body"), limb([0, 0.08, -0.05], [0, 0.3, -0.05], 0.1, skin),
    { k: "ball", c: add(FC, [0, 0.07, -0.07]), r: FR * 1.03, col: lit === "hair" ? "hi" : L.hair },
    ...[-1, 1].map((s) => ({ k: "ball", c: add(FC, [s * FR * 0.97, 0.0, -0.03]), r: 0.075, col: lit === "ear" ? "ball" : skin })),
    { k: "ball", c: FC, r: FR, col: skin }];
  for (const s of [-1, 1]) {                                     // (the eyes and the brows, left and right)
    const ex = s * 0.15, ey = 0.06;
    if (eyes === "closed") out.push(line3(curve(ex - 0.07, ex + 0.07, (x) => ey + 0.03 * (1 - ((x - ex) / 0.07) ** 2)), 0.018, LASH));
    else if (eyes === "shut") out.push(line3(curve(ex - 0.07, ex + 0.07, () => ey), 0.018, LASH));
    else if (eyes === "heart") out.push(text("♥", fz(ex, ey - 0.03, 0.03), 0.2, "red", 3));
    else {
      const w = eyes === "wide" ? 0.085 : 0.07, pr = eyes === "wide" ? 0.036 : 0.042, look = eyes === "down" ? -0.025 : eyes === "up" ? 0.025 : 0;
      out.push(eyeAt(ex, ey, w, pr, look, L.iris));
      if (eyes === "half") out.push(line3(curve(ex - 0.08, ex + 0.08, () => ey + 0.035), 0.04, skin, 4), line3(curve(ex - 0.08, ex + 0.08, () => ey + 0.005), 0.012, LASH, 5));
    }
    const yo = 0.2 + brows + s * browTilt, yi = yo + browIn;
    out.push(line3([fz(s * 0.07, yi), fz(s * 0.16, yo + 0.012 + browIn * 0.3), fz(s * 0.25, yo)], 0.024, lit === "eyebrow" ? "ball" : L.brow));
    if (blush) out.push({ k: "ball", c: fz(s * 0.25, -0.08, -0.02), r: 0.065, col: "pink", a: 0.7, over: 2 });
  }
  out.push({ k: "ball", c: fz(0, -0.04, 0.0), r: 0.05, col: lit === "nose" ? "ball" : skin, over: 2 });
  out.push(mouthOf({ mouth, open, wavy, lit, skin }));
  if (tear) out.push([-1, 1].map((s) => [0, 1].map((k) => ({ k: "ball", c: fz(s * 0.19, -0.02 - k * 0.12, 0.03), r: 0.03 - k * 0.006, col: "water", over: 4 }))));
  if (sweat) out.push({ k: "ball", c: fz(0.3, 0.22, 0.05), r: 0.035, col: "water", over: 4 });
  const RING = { eye: [0.15, 0.06, 0.12], forehead: [0, 0.29, 0.1], cheek: [0.24, -0.08, 0.1], chin: [0, -0.33, 0.08], mouth: [0, -0.17, 0.13] };
  if (RING[lit]) out.push(ring(...RING[lit]));
  out.push(extra);
  return out;
}
const MOODS = {
  neutral: {}, happy: { mouth: 0.07 }, smile: { mouth: 0.06, eyes: "closed" }, laugh: { eyes: "closed", mouth: 0.07, open: 0.06 },
  sad: { mouth: -0.06, browIn: 0.07 }, cry: { mouth: -0.07, browIn: 0.08, tear: true, eyes: "shut" },
  angry: { browIn: -0.09, brows: -0.02, mouth: -0.04 }, surprised: { eyes: "wide", brows: 0.07, open: 0.055 },
  afraid: { eyes: "wide", browIn: 0.07, brows: 0.04, wavy: true, sweat: true }, worried: { browIn: 0.06, wavy: true, sweat: true },
  tired: { eyes: "half", mouth: -0.02 }, sleep: { eyes: "shut", extra: [text("z", [0.45, 0.9, 0.3], 0.14, "mute"), text("Z", [0.6, 1.05, 0.3], 0.2, "mute")] },
  bored: { eyes: "half" }, calm: { eyes: "closed", mouth: 0.03 }, love: { eyes: "heart", mouth: 0.07, blush: true },
  disgust: { browIn: -0.05, mouth: -0.06, wavy: true, eyes: "half" }, shy: { blush: true, mouth: 0.03, eyes: "down" },
  confused: { browTilt: 0.05, wavy: true, extra: [text("?", [0.55, 0.95, 0.2], 0.3, "hi")] }, think: { eyes: "up", extra: [text("?", [0.55, 0.95, 0.2], 0.3, "mute")] },
  proud: { eyes: "closed", mouth: 0.06, brows: 0.03 }, pain: { eyes: "shut", browIn: 0.06, mouth: -0.06, wavy: true, sweat: true },
  sick: { eyes: "half", mouth: -0.04, skin: "#c9dba8", sweat: true }, shock: { eyes: "wide", brows: 0.08, open: 0.075, browIn: 0.03 },
};
const FCAM = { at: [0.08, 0.68, 0], span: 2.15, yaw: 0.15, pitch: 0.05 };
function face(mood) {
  if (MOODS[mood]) return still(() => head({ seed: seedOf(mood), ...MOODS[mood] }), FCAM);   // (each mood its own face: hair and eyes)
  if (["eye", "nose", "mouth", "ear", "hair", "forehead", "cheek", "chin", "eyebrow", "lip"].includes(mood)) return still(() => head({ lit: mood, seed: seedOf(mood) }), FCAM);
  return null;
}


// ---- WHAT PEOPLE SAY AND THINK: a figure, a bubble over its head with a question, a tick, a light bulb --------------------
// (the bubble upright, facing the onlooker; a speech bubble's tail points down to the mouth, a thought's is two small rounds)
function bubble(cx, cy, w, h, kind = "say", { col = "card", edge = "ink", to = null, z = 0.3 } = {}) {
  const pts = circlePts(0, 0, 1, 32).map(([x, y]) => [cx + x * w, cy + y * h, z]), out = [{ k: "face", n: Z, col, two: true, lit: true, over: 1, p: pts.slice(0, -1) }, line3(pts, 0.012, edge, 1.2)];
  if (to) {
    if (kind === "think") out.push([0.35, 0.65].map((u, i) => { const c = mix([cx, cy - h, z], to, u); return [{ k: "ball", c, r: 0.05 - i * 0.015, col, over: 1 }]; }));
    else { const a = [cx - w * 0.25, cy - h * 0.8, z], b = [cx + w * 0.05, cy - h * 0.9, z]; out.push({ k: "face", n: Z, col, two: true, lit: true, over: 1.1, p: [a, b, [to[0], to[1], z]] }, line3([a, [to[0], to[1], z], b], 0.012, edge, 1.2)); }
  }
  return out;
}
const lines = (cx, cy, w, n = 3, col = "mute", z = 0.3) => Array.from({ length: n }, (_, i) => line3([[cx - w * (i === n - 1 ? 0.3 : 0.6), cy + (((n - 1) / 2) - i) * 0.09, z], [cx + w * 0.6, cy + (((n - 1) / 2) - i) * 0.09, z]], 0.018, col, 2));
const bulb = (c) => [{ k: "ball", c, r: 0.11, col: "yellow", glow: true, over: 2 }, { ...limb(add(c, [0, -0.13, 0]), add(c, [0, -0.2, 0]), 0.045, "grey"), over: 2 }];
const flatStar = (c, r, col = "gold") => ({ k: "face", n: Z, col, two: true, lit: true, over: 2, p: Array.from({ length: 10 }, (_, i) => { const rr = i % 2 ? r * 0.42 : r, a = Math.PI / 2 + i / 10 * TAU; return add(c, [Math.cos(a) * rr, Math.sin(a) * rr, 0]); }) });
// what is inside a bubble at c
const INSIDE = {
  lines: (c) => lines(c[0], c[1], 0.3, 3, "mute", c[2] + 0.01), ask: (c) => text("?", add(c, [0, -0.1, 0.01]), 0.36, "hi", 3), excl: (c) => text("!", add(c, [0, -0.1, 0.01]), 0.36, "ball", 3),
  yes: (c) => tick(add(c, [0, 0, 0.01]), 0.3), no: (c) => xmark(add(c, [0, 0, 0.01]), 0.28), dots: (c) => text("…", add(c, [0, -0.06, 0.01]), 0.3, "mute", 3),
  note: (c) => text("♪ ♫", add(c, [0, -0.08, 0.01]), 0.26, "hi", 3), idea: (c) => bulb(add(c, [0, 0.03, 0.02])), heart: (c) => text("♥", add(c, [0, -0.09, 0.01]), 0.32, "red", 3),
  ball: (c) => ({ k: "ball", c: add(c, [0, 0, 0.02]), r: 0.09, col: "ball", over: 2 }), ghost: (c) => [{ k: "ball", c: add(c, [-0.06, 0, 0.02]), r: 0.09, col: "dim", a: 0.35, over: 2 }, text("?", add(c, [0.12, -0.06, 0.01]), 0.2, "mute", 3)],
  star: (c) => flatStar(add(c, [0, 0, 0.02]), 0.13), moon: (c) => [{ k: "ball", c: add(c, [-0.06, 0.02, 0.02]), r: 0.08, col: "moon", over: 2 }, flatStar(add(c, [0.11, -0.04, 0.02]), 0.05)],
  hello: (c) => text("Hi!", add(c, [0, -0.07, 0.01]), 0.2, "hi", 3),
};
// a figure speaking (at x, facing `face`), its bubble -> items; `big`: louder, `small`: softer
const speaker = (x, face, o = {}) => figure(grounded({ ...STAND, face, at: [x, 0, 0], ...o }));
function say(x, face, what, { kind = "say", big = 1, dx = 0.45, col = "card", edge = "ink", grey = false, arms } = {}) {
  const f = speaker(x, face, arms ? { arms, elbows: [0.3, 0.3] } : {}), mouth = [x + Math.cos(face) * 0.1, HEAD - 0.04, 0.3], c = [x + dx, HEAD + 0.3 * big, 0.3];
  return [grey ? tint(f, "dim") : f, bubble(c[0], c[1], 0.36 * big, 0.24 * big, kind, { to: kind === "think" ? [x + 0.05, HEAD + 0.12, 0.3] : mouth, col, edge }), INSIDE[what]?.(c) ?? []];
}
const BCAM = { at: [0, 1.08, 0], span: 3.8, yaw: 0.0001, pitch: 0.06 };
const BCAM1 = { at: [0.15, 1.08, 0], span: 3.7, yaw: 0.0001, pitch: 0.06 };
const R0 = 0, L0 = Math.PI;                                     // (facing right, facing left)
const TALK = {
  speak: () => still(() => [floor(3, 1.4), say(-0.25, R0, "lines")], BCAM1),
  ask: () => still(() => [floor(3, 1.4), say(-0.25, R0, "ask")], BCAM1),
  question: () => still(() => [floor(3, 1.4), say(-0.25, R0, "ask")], BCAM1),
  shout: () => still(() => [floor(3, 1.4), say(-0.35, R0, "excl", { big: 1.35, dx: 0.6, edge: "ball", arms: [0.6, -0.6] })], { ...BCAM1, at: [0.2, 1.15, 0], span: 4.0 }),
  whisper: () => still(() => [floor(3, 1.4), speaker(-0.3, R0), tint(speaker(0.15, L0), "dim"), bubble(-0.08, HEAD + 0.25, 0.14, 0.09, "say", { to: [-0.2, HEAD - 0.04, 0.3] }), text("…", [-0.08, HEAD + 0.22, 0.31], 0.14, "mute", 3)], BCAM1),
  sing: () => still(() => [floor(3, 1.4), say(-0.25, R0, "note")], BCAM1),
  think: () => still(() => [floor(3, 1.4), say(-0.25, R0, "dots", { kind: "think" })], BCAM1),
  idea: () => still(() => [floor(3, 1.4), say(-0.25, R0, "idea", { kind: "think" })], BCAM1),
  know: () => still(() => [floor(3, 1.4), say(-0.25, R0, "yes", { kind: "think" })], BCAM1),
  doubt: () => still(() => [floor(3, 1.4), say(-0.25, R0, "ask", { kind: "think" })], BCAM1),
  remember: () => still(() => [floor(3, 1.4), say(-0.25, R0, "ball", { kind: "think" })], BCAM1),
  forget: () => still(() => [floor(3, 1.4), say(-0.25, R0, "ghost", { kind: "think" })], BCAM1),
  dream: () => still(() => [floor(3, 1.4), say(-0.25, R0, "moon", { kind: "think", col: "#dfe3ff" })], BCAM1),
  imagine: () => still(() => [floor(3, 1.4), say(-0.25, R0, "star", { kind: "think" })], BCAM1),
  love: () => still(() => [floor(3, 1.4), say(-0.25, R0, "heart", { kind: "think" })], BCAM1),
  yes: () => still(() => [floor(3, 1.4), say(-0.25, R0, "yes")], BCAM1),
  no: () => still(() => [floor(3, 1.4), say(-0.25, R0, "no")], BCAM1),
  silence: () => still(() => [floor(3, 1.4), speaker(-0.25, R0), bubble(0.2, HEAD + 0.3, 0.36, 0.24, "say", { to: [-0.15, HEAD - 0.04, 0.3] }).map((x) => tint(x, "dim", 0.4)), xmark([0.2, HEAD + 0.3, 0.32], 0.3)], BCAM1),
  hello: () => moving(1.6, (t) => [floor(3, 1.4), speaker(-0.25, TOWARD + 0.3, { arms: [0.1, 2.6 + 0.3 * Math.sin(t * TAU * 2)], elbows: [0.2, 0.4] }), bubble(0.35, HEAD + 0.3, 0.3, 0.2, "say", { to: [-0.18, HEAD - 0.04, 0.3] }), INSIDE.hello([0.35, HEAD + 0.3, 0.3])], BCAM1),
  talk: () => still(() => [floor(3.4, 1.4), say(-0.7, R0, "lines", { dx: 0.2 }), say(0.7, L0, "lines", { dx: -0.2 })], BCAM),
  answer: () => still(() => [floor(3.4, 1.4), say(-0.7, R0, "ask", { dx: 0.2, grey: true }), say(0.7, L0, "lines", { dx: -0.2 })], BCAM),
  listen: () => still(() => [floor(3.4, 1.4), say(-0.7, R0, "lines", { dx: 0.2, grey: true }), speaker(0.7, L0, { arms: [0.1, 2.0], elbows: [0.2, 2.2] })], BCAM),
  understand: () => still(() => [floor(3.4, 1.4), say(-0.7, R0, "lines", { dx: 0.2, grey: true }), say(0.7, L0, "yes", { kind: "think", dx: -0.2 })], BCAM),
  agree: () => still(() => [floor(3.4, 1.4), say(-0.7, R0, "yes", { dx: 0.2 }), say(0.7, L0, "yes", { dx: -0.2 })], BCAM),
  disagree: () => still(() => [floor(3.4, 1.4), say(-0.7, R0, "yes", { dx: 0.2 }), say(0.7, L0, "no", { dx: -0.2 })], BCAM),
  argue: () => still(() => [floor(3.4, 1.4), say(-0.7, R0, "excl", { dx: 0.2, edge: "ball", arms: [0.5, -0.4] }), say(0.7, L0, "excl", { dx: -0.2, edge: "ball", arms: [0.5, -0.4] })], BCAM),
};
function talk(kind) { return TALK[kind]?.() ?? null; }

// ---- THE WEATHER: under a sky, on the grass ---------------------------------------------------------------------------------
const cloud = (c, s = 1, col = "white") => [[0, 0, 0.22], [-0.22, -0.05, 0.16], [0.22, -0.05, 0.17], [-0.38, -0.1, 0.11], [0.4, -0.1, 0.12], [0.08, 0.1, 0.17]].map(([x, y, r]) => ({ k: "ball", c: add(c, [x * s, y * s, 0]), r: r * s, col }));
const tree = (x, z = 0, s = 1, bend = 0) => [shade([x, 0, z], 0.25 * s, 0.18 * s, 0, 0.15), limb([x, 0, z], [x + bend * 0.5, 0.55 * s, z], 0.05 * s, "wood"), { k: "ball", c: [x + bend, 0.75 * s, z], r: 0.3 * s, col: "green" }];
const grass = (w = 6, d = 5) => ({ ...floor(w, d), col: "grass" });
const SKYCAM = { at: [0, 0.85, 0], span: 3.5, yaw: 0.2, pitch: 0.1 };
const snowy = (items) => [{ ...items[0], col: "white" }, ...items.slice(1)];   // (the house on snow)
const drops = (t, n, col, speed, r, top = 1.9, w = 2.4) => Array.from({ length: n }, (_, i) => {
  const u = (t * speed + (i * 0.618) % 1) % 1;
  return { k: "ball", c: [((i * 0.37) % 1 - 0.5) * w, top - u * top, ((i * 0.53) % 1 - 0.5) * 1.2], r, col };
});
const thermo = (x, level, col = "red") => [block([x, 0.75, -0.3], [0.2, 1.3, 0.04], "card"), { ...limb([x, 0.22, -0.26], [x, 1.3, -0.26], 0.03, "grey"), alpha: 0.5 }, { k: "ball", c: [x, 0.2, -0.25], r: 0.07, col, over: 1 },
  { ...limb([x, 0.22, -0.25], [x, 0.22 + 1.05 * level, -0.25], 0.025, col), over: 1 }, [0.4, 0.7, 1].map((y) => block([x + 0.05, y, -0.27], [0.05, 0.01, 0.01], "ink"))];
const flame = (c, t, s = 1) => [0, 1, 2].map((i) => { const f = 1 + 0.15 * Math.sin(t * TAU * 3 + i * 2); return xform(cone([0, 0, 0], [0.16, 0.11, 0.06][i] * s, [0.5, 0.36, 0.22][i] * s * f, ["orange", "#ffb03a", "yellow"][i], 10), 1, add(c, [(i - 1) * 0.02, 0, 0.02 * i])).slice(1).map((it) => ({ ...it, lit: true, over: i * 0.1 })); });
const logs = (c) => [limb(add(c, [-0.25, 0.04, -0.1]), add(c, [0.25, 0.04, 0.1]), 0.045, "wood"), limb(add(c, [-0.25, 0.04, 0.1]), add(c, [0.25, 0.04, -0.1]), 0.045, "wood")];
const pot = (c) => [cylinder(c, 0.3, 0.32, "#5b5f6e", 20), limb(add(c, [-0.32, 0.27, 0]), add(c, [-0.42, 0.29, 0]), 0.025, "ink"), limb(add(c, [0.32, 0.27, 0]), add(c, [0.42, 0.29, 0]), 0.025, "ink")];
const WEATHER = {
  sun: () => still(() => [grass(), house(), { k: "ball", c: [-0.9, 1.45, -1.2], r: 0.28, col: "sun", glow: true }], { ...SKYCAM, bg: undefined }),
  cloud: () => still(() => [grass(), house(), cloud([-0.6, 1.5, -1]), cloud([0.8, 1.35, -1.2], 0.8)], SKYCAM),
  rain: () => moving(1, (t) => [grass(), house(), cloud([-0.5, 1.6, -0.6], 1.1, "grey"), cloud([0.7, 1.5, -0.8], 0.9, "grey"), drops(t, 40, "water", 1.5, 0.022, 1.45)], SKYCAM, { bg: ["#7d8aa0", "#c4ccd8"] }),
  snow: () => moving(4, (t) => [snowy(house()), cloud([-0.5, 1.6, -0.6], 1.1, "#e8ecf2"), drops(t, 45, "white", 1, 0.03, 1.5)], SKYCAM, { bg: ["#aab6c8", "#e3e8ef"] }),
  wind: () => moving(1.6, (t) => { const b = 0.25 + 0.1 * Math.sin(t * TAU); return [grass(), tree(-0.5, 0, 1.3, b), tree(0.6, -0.4, 1.0, b * 0.9),
    [0, 1, 2].map((i) => { const x = -1.4 + ((t + i / 3) % 1) * 2.8, y = 1.0 + i * 0.25; return line3([[x, y, 0.3], [x + 0.25, y + 0.04, 0.3], [x + 0.5, y, 0.3]], 0.012, "mute", 1); }),
    [0, 1, 2].map((i) => ({ k: "ball", c: [-1.2 + ((t * 1.3 + i / 3) % 1) * 2.6, 0.5 + 0.3 * Math.sin(t * TAU + i), 0.4], r: 0.03, col: "green" }))]; }, SKYCAM),
  storm: () => moving(1.4, (t) => [grass(), house(), cloud([-0.4, 1.6, -0.6], 1.2, "#5d6475"), cloud([0.8, 1.55, -0.8], 1, "#5d6475"), drops(t, 50, "water", 2, 0.02, 1.45),
    t < 0.12 || (t > 0.2 && t < 0.26) ? line3([[0.5, 1.45, -0.5], [0.35, 1.05, -0.5], [0.55, 1.0, -0.5], [0.3, 0.45, -0.5]], 0.03, "yellow", 3) : []], SKYCAM, { bg: ["#2e3446", "#6b7387"] }),
  fog: () => still(() => [grass(), house(), tree(-1, -0.4), tree(1.1, -0.6), [-0.8, 0.4, 1.2].map((z) => ({ k: "face", n: Z, col: "white", a: 0.4, lit: true, two: true, p: [[-5, 0, z], [5, 0, z], [5, 4, z], [-5, 4, z]] }))], SKYCAM),
  rainbow: () => still(() => [grass(), house(), ["#e0525c", "#f08a2c", "#f4c430", "#4caf50", "#3f7fd8", "#8e5bc4"].map((col, i) => line3(Array.from({ length: 33 }, (_, k) => { const a = Math.PI * k / 32, r = 1.5 - i * 0.07; return [Math.cos(a) * r, Math.sin(a) * r * 0.9, -1.5]; }), 0.04, col, 0)), cloud([1.3, 0.2, -1.3], 0.7)], SKYCAM),
  hot: () => still(() => [{ ...floor(6, 5), col: "#e7c67a" }, { k: "ball", c: [-0.8, 1.4, -1.2], r: 0.32, col: "sun", glow: true }, thermo(0.6, 0.9)], { ...SKYCAM, at: [0, 0.8, 0] }, ),
  cold: () => moving(4, (t) => [{ ...floor(6, 5), col: "white" }, thermo(0.6, 0.15, "blue"), drops(t, 25, "white", 1, 0.03, 1.6), block([-0.5, 0.25, 0], [0.5, 0.5, 0.5], "#cfe8f5", { glass: true })], { ...SKYCAM, at: [0, 0.8, 0] }),
  ice: () => still(() => [floor(), block([0, 0.2, 0], [0.4, 0.4, 0.4], "#bfe3f5", { glass: true }), block([0.45, 0.12, 0.15], [0.24, 0.24, 0.24], "#bfe3f5", { glass: true })], { at: [0.15, 0.25, 0], span: 1.8 }),
  fire: () => moving(1, (t) => [floor(), logs([0, 0, 0]), flame([0, 0.05, 0], t)], { at: [0, 0.3, 0], span: 1.6 }),
  smoke: () => moving(3, (t) => [floor(), logs([0, 0, 0]), flame([0, 0.05, 0], t, 0.6), Array.from({ length: 7 }, (_, i) => { const u = (t + i / 7) % 1; return { k: "ball", c: [0.08 * Math.sin(u * 6 + i), 0.35 + u * 1.2, 0], r: 0.06 + u * 0.12, col: "grey", a: 0.7 * (1 - u) }; })], { at: [0, 0.8, 0], span: 3, pitch: 0.2 }),
  steam: () => moving(3, (t) => [floor(), pot([0, 0, 0]), Array.from({ length: 6 }, (_, i) => { const u = (t + i / 6) % 1; return { k: "ball", c: [0.1 * Math.sin(u * 5 + i * 2), 0.4 + u * 0.9, 0], r: 0.05 + u * 0.1, col: "white", a: 0.8 * (1 - u) }; })], { at: [0, 0.75, 0], span: 2.8, pitch: 0.25 }),
  boil: () => moving(1.5, (t) => [floor(), pot([0, 0, 0]), { k: "face", n: Y, col: "water", lit: true, over: 0.5, p: circlePts(0, 0, 0.27, 20).slice(0, -1).map(([x, z]) => [x, 0.3, z]) },
    Array.from({ length: 6 }, (_, i) => { const u = (t * 2 + i / 6) % 1; return { k: "ball", c: [Math.cos(i * 2.4) * 0.15, 0.3 + u * 0.03, Math.sin(i * 2.4) * 0.15], r: 0.02 + u * 0.03, col: "white", over: 1 }; })], { at: [0, 0.3, 0], span: 1.6, pitch: 0.6 }),
  melt: () => moving(4, (t) => { const u = keys(t, [[0.1, 0], [0.8, 1]]), s = 0.45 * (1 - u * 0.85); return [floor(), { k: "face", n: Y, col: "water", a: 0.7, lit: true, p: circlePts(0, 0, 0.15 + u * 0.4, 20).slice(0, -1).map(([x, z]) => [x * 1.2, 0.004, z]) }, block([0, s / 2, 0], [s, s, s], "#bfe3f5", { glass: true })]; }, { at: [0, 0.2, 0], span: 1.8 }),
  freeze: () => moving(4, (t) => { const u = keys(t, [[0.2, 0], [0.7, 1]]); return [floor(), tank(0, 0, [0.6, 0.5, 0.5], 0.8, { col: u > 0.5 ? "#cfeaf7" : "water" }), u > 0.5 ? [0, 1, 2, 3].map((i) => flatStar([-0.2 + i * 0.13, 0.62 + (i % 2) * 0.08, 0.3], 0.05, "white")) : []]; }, { at: [0, 0.35, 0], span: 1.8 }),
  drop: () => moving(2, (t) => { const y = keys(t, [[0, 1.2], [0.5, 0.05, IN]]), u = Math.max(0, (t - 0.5) * 2); return [floor(), flat(circlePts(0, 0, 0.5, 40).map(([x, z]) => [x * 1.3, z * 0.8]), "water", 0.004), t < 0.5 ? { k: "ball", c: [0, y, 0], r: 0.06, col: "water" } : [], u > 0 ? line3(circlePts(0, 0, 0.1 + u * 0.5, 30).map(([x, z]) => [x, 0.01, z]), 0.008, "white", 0.1).map((l) => ({ ...l, alpha: 1 - u })) : []]; }, { at: [0, 0.6, 0], span: 2.8, pitch: 0.25 }, { still: 0.62 }),
  flood: () => still(() => [grass(), house(), tree(-1.1, -0.3), { k: "face", n: Y, col: "water", a: 0.75, lit: true, over: -5, p: [[-3, 0.28, -2.5], [3, 0.28, -2.5], [3, 0.28, 2.5], [-3, 0.28, 2.5]] }], SKYCAM),
  dry: () => still(() => [{ ...floor(6, 5), col: "#c9a46a" }, { k: "ball", c: [0.9, 1.4, -1.2], r: 0.28, col: "sun", glow: true }, [[-0.8, 0.3], [0.3, -0.2], [-0.1, 0.6]].map(([x, z]) => stroke([[x, z], [x + 0.2, z + 0.1], [x + 0.25, z + 0.3], [x + 0.45, z + 0.32]], 0.012, "wood", 0.006))], { ...SKYCAM, bg: ["#f3d39a", "#fbeed2"] }),
  sky: () => still(() => [grass(), cloud([-0.8, 1.6, -1.2], 0.8), cloud([0.9, 1.3, -1.4], 0.6)], { ...SKYCAM, at: [0, 1.2, 0], pitch: -0.05 }),
};
const WEATHER_BG = { sun: ["#7fb8ec", "#d7ecfb"], cloud: ["#9fb1c6", "#dfe6ee"], wind: ["#9cc8ef", "#e6f1fb"], fog: ["#c9cdd4", "#e6e8ec"], rainbow: ["#8cc2f0", "#e2f0fb"], hot: ["#f7b46b", "#fde3c8"], cold: ["#c7d7ea", "#eef3f9"], flood: ["#8a9ab0", "#cdd6e2"], sky: ["#6fb1ec", "#d7ecfb"] };
function weather(kind) { const s = WEATHER[kind]?.(); return s && { ...s, bg: s.bg ?? WEATHER_BG[kind] }; }

// ---- THE LAND, THE SEA, THE SKY'S THINGS -------------------------------------------------------------------------------------
// (a DOME: the top of a sphere of radius r, cut by the floor `sink`*r under its centre -- a hill, an island, a dune)
const dome = (c, r, col, sink = 0.6, n = 18, m = 5) => {
  const c0 = add(c, [0, -r * sink, 0]), a0 = Math.asin(Math.min(0.99, sink)), out = [shade(c, r * 0.85, r * 0.85, 0, 0.12)];
  const P = (i, j) => { const la = a0 + (Math.PI / 2 - a0) * j / m, lo = i / n * TAU; return add(c0, [Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r, Math.cos(la) * Math.sin(lo) * r]); };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; out.push({ k: "face", n: unit(sub(mean4(p), c0)), col, smooth: true, p: j === m - 1 ? p.slice(0, 3) : p }); }
  return out;
};
const mean4 = (p) => mul(p.reduce(add, [0, 0, 0]), 1 / p.length);
const mountain = (x, z, r, h, snow = true) => [cone([x, 0, z], r, h, "#8d8a99", 20), snow ? over(xform(cone([0, 0, 0], r * 0.34, h * 0.34, "white", 20), 1, [x, h * 0.67, z]).slice(1), 0.8) : []];
const water = (w = 6, d = 5) => ({ ...floor(w, d), col: "water" });
const LCAM = { at: [0, 0.4, 0], span: 3.6, yaw: 0.2, pitch: 0.3 };
const LAND = {
  desert: () => still(() => [{ ...floor(8, 6), col: "#e3c27e" }, dome([-0.8, 0, -0.6], 0.9, "#dcb36c", 0.5), dome([0.9, 0, -0.3], 0.7, "#e7c584", 0.5), { k: "ball", c: [1.1, 1.4, -1.6], r: 0.25, col: "sun", glow: true }], { ...LCAM, at: [0, 0.6, 0], pitch: 0.12, bg: ["#f3c983", "#fbeed2"] }),
};
function land(kind) { return LAND[kind]?.() ?? null; }

// ---- THINGS: of the house, the table, the street ---------------------------------------------------------------------------
// (a RING of k quads in the plane z = zc about c, radii r0..r1 -- a wheel's face: the painter has no holes)
const ringFaces = (c, r0, r1, zc, col, k, nz = 1, over = 0) => Array.from({ length: k }, (_, i) => {
  const a = i / k * TAU, b = (i + 1) / k * TAU, P = (r, t) => [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r, zc];
  const p = [P(r0, a), P(r1, a), P(r1, b), P(r0, b)]; return { k: "face", n: [0, 0, nz], col, smooth: true, two: true, over, p: nz > 0 ? p : p.reverse() };
});
// (its rolling surface: k quads round the rim, facing out)
const bandFaces = (c, r, z0, z1, col, k) => Array.from({ length: k }, (_, i) => {
  const a = i / k * TAU, b = (i + 1) / k * TAU, m = (a + b) / 2, P = (t, z) => [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r, z];
  return { k: "face", n: [Math.cos(m), Math.sin(m), 0], col, smooth: true, p: [P(a, z0), P(b, z0), P(b, z1), P(a, z1)] };
});
// A CART WHEEL (the game's assets/items/components/cart-wheel.json, a spoked wooden wheel: the hub, 12 radial spokes,
// the felloe and its iron tyre), upright about c, its axle along z -- Rad, the wheel alone, and every old vehicle's
const CW = { wood: "#846040", dark: "#4e3a24", iron: "#55555c" };
function cartWheel(c, r = 0.32, n = 12) {
  const s = r / 0.75, w = 0.07 * s, k = 40, iron = r - 0.035 * s, fel = iron - 0.08 * s, hub = 0.1 * s;
  const out = [bandFaces(c, r, -w / 2, w / 2, CW.iron, k), ringFaces(c, iron, r, w / 2, CW.iron, k), ringFaces(c, iron, r, -w / 2, CW.iron, k, -1),
    ringFaces(c, fel, iron, w * 0.42, CW.dark, k, 1, 0.01), ringFaces(c, fel, iron, -w * 0.42, CW.dark, k, -1), bandFaces(c, fel, -w * 0.42, w * 0.42, CW.dark, k)];
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * TAU, d = [Math.cos(t), Math.sin(t), 0];
    out.push({ ...limb(add(c, mul(d, hub * 0.9)), add(c, mul(d, fel)), 0.022 * s, CW.wood), edge: true }); }
  out.push(bandFaces(c, hub, -0.12 * s, 0.12 * s, CW.dark, 14).map((f) => ({ ...f, over: 0.1 })), ringFaces(c, 0, hub, 0.12 * s, CW.dark, 14, 1, 0.15),
    { k: "ball", c: add(c, [0, 0, 0.13 * s]), r: hub * 0.45, col: CW.iron, over: 0.2 });   // (the hub over the spokes' roots)
  return out;
}
// A TYRED WHEEL (the game's assets/items/modern/components/wheel.json: the tyre's tread and walls, the rim's dish, five
// alloy spokes, the hub and its nuts) about c, its axle along z, its outside at +z (or -z: side -1) -- a car's
const TY = { tyre: "#2b2b33", wall: "#3a3a44", rim: "#d5d9df", well: "#6a6e78", hub: "#eef0f3" };
function tyreWheel(c, r = 0.32, side = 1, over = 0) {
  const w = r * 0.62, rim = r * 0.62, k = 32, z = (v) => v * side, o = (v) => over + v;
  const out = [bandFaces(c, r, -w / 2, w / 2, TY.tyre, k).map((f) => ({ ...f, over })),
    ringFaces(c, rim, r, z(w / 2), TY.wall, k, side, o(0)), ringFaces(c, rim * 0.94, rim, z(w * 0.5), TY.rim, k, side, o(0.002)),
    ringFaces(c, 0, rim * 0.94, z(w * 0.3), TY.well, k, side, o(0.001))];
  for (let i = 0; i < 5; i++) { const t = Math.PI / 2 + i / 5 * TAU, d = [Math.cos(t), Math.sin(t), 0];
    out.push({ ...limb(add(c, [d[0] * rim * 0.15, d[1] * rim * 0.15, z(w * 0.34)]), add(c, [d[0] * rim * 0.92, d[1] * rim * 0.92, z(w * 0.34)]), r * 0.075, TY.rim), over: o(0.004) }); }
  out.push(ringFaces(c, 0, r * 0.13, z(w * 0.38), TY.hub, 12, side, o(0.006)),
    ...Array.from({ length: 5 }, (_, i) => { const t = i / 5 * TAU; return { k: "ball", c: add(c, [Math.cos(t) * r * 0.08, Math.sin(t) * r * 0.08, z(w * 0.4)]), r: r * 0.018, col: TY.well, over: o(0.008) }; }));
  return out;
}
// (the near side's wheels drawn over the body: the painter sorts by a face's middle, and a long side's middle lies nearer
// than a wheel low at its end -- so a near wheel at the back went behind the car, and only two of four showed)
const wheels = (xs, y, zs, r) => xs.flatMap((x) => zs.map((z) => tyreWheel([x, y, z], r, z > 0 ? 1 : -1, z > 0 ? 0.4 : 0)));
const car = (x = 0, col = "red") => [shade([x, 0, 0], 0.7, 0.4, 0, 0.18), block([x, 0.25, 0], [1.2, 0.25, 0.55], col), block([x - 0.05, 0.47, 0], [0.65, 0.22, 0.5], col),
  { k: "face", n: X, col: "glass", over: 0.05, p: [[x + 0.276, 0.38, -0.22], [x + 0.276, 0.38, 0.22], [x + 0.276, 0.56, 0.22], [x + 0.276, 0.56, -0.22]] },
  { k: "face", n: Z, col: "glass", over: 0.05, p: [[x - 0.33, 0.38, 0.252], [x + 0.22, 0.38, 0.252], [x + 0.22, 0.56, 0.252], [x - 0.33, 0.56, 0.252]] }, wheels([x - 0.38, x + 0.38], 0.13, [-0.29, 0.29], 0.13)];
const windowsRow = (x0, x1, y, z, h = 0.18, n = 5) => Array.from({ length: n }, (_, i) => { const w = (x1 - x0) / n; return { k: "face", n: Z, col: "glass", over: 0.05, p: [[x0 + i * w + 0.03, y, z], [x0 + (i + 1) * w - 0.03, y, z], [x0 + (i + 1) * w - 0.03, y + h, z], [x0 + i * w + 0.03, y + h, z]] }; });
const THINGS = {
  wheel: () => still(() => [floor(), shade([0, 0, 0.02], 0.3, 0.1, 0, 0.18), cartWheel([0, 0.32, 0], 0.32)], { at: [0, 0.33, 0], span: 1.45, yaw: 0.3, pitch: 0.2 }),   // (Rad: the old spoked wheel)
  tyre: () => still(() => [floor(), shade([0, 0, 0.02], 0.3, 0.14, 0, 0.18), tyreWheel([0, 0.32, 0], 0.32)], { at: [0, 0.33, 0], span: 1.45, yaw: 0.3, pitch: 0.2 }),   // (a car's: tyre, rim, spokes)
};
function thing(name) { return THINGS[name]?.() ?? null; }

// ---- THE FAMILY: grown-ups and children (a child: a grown-up made smaller), the old -------------------------------------------
const small = (x, k, o = {}, z = 0) => xform(man(0, 0, o), k, [x, 0, z]);
// A SKIRT, hung from the hips `h` (a figure's torso's lower end): the A-line of the game's clothes (multiverse
// assets/clothes/a-line-skirt.json: waist to the knee, flare 0.2, 6 pleats, a narrow waistband) -- a lathed shell, fitted
// at the waist, curving out over the hips, flaring gently to the hem; its pleats grow from nothing at the hips to soft
// folds at the hem, which waves with them (not a straight cone). `len` from the hips down, `flare` the hem's radius.
const DRESS = "#c94f7c";
function skirt(h, { col = DRESS, len = 0.5, flare = 0.27, pleats = 6, n = 48 } = {}) {
  const PROF = [[0.08, 0.148], [0.04, 0.156], [0, 0.168], [-0.12, 0.19], [-0.26, 0.218], [-0.4, 0.248]];   // (height over the hips, radius)
  for (let y = -0.54; y > -len + 0.06; y -= 0.14) PROF.push([y, 0.248 + (y + 0.4) * -0.2]);   // (a long skirt: on, flaring as before)
  PROF.push([-1, 1]);                                                // (the hem)
  const rows = PROF.map(([y, r], j) => {
    const hem = j === PROF.length - 1, t = hem ? 1 : Math.max(0, -y / len), yy = hem ? -len : y, rr = hem ? flare : r * (1 + (flare / 0.27 - 1) * t);
    return Array.from({ length: n }, (_, i) => { const a = i / n * TAU, w = Math.cos(a * pleats + 0.5), f = 1 + 0.075 * t ** 1.6 * w;
      return add(h, [Math.cos(a) * rr * f, yy + (hem ? 0.022 * w : 0), Math.sin(a) * rr * f]); });
  });
  const out = [], band = darkerOf(col, 0.8);
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) {
    const k = (i + 1) % n, q = [rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]], c = mean(q);
    let nn = unit(cross(sub(q[1], q[0]), sub(q[3], q[0])));
    if (dot(nn, [c[0] - h[0], 0, c[2] - h[2]]) < 0) nn = mul(nn, -1);   // (outward)
    out.push({ k: "face", n: nn, col: j === 0 ? band : col, smooth: true, p: q });
  }
  return out;
}
const darkerOf = (hex, k) => hex[0] === "#" ? "#" + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, "0")).join("") : hex;
// (a figure in a skirt: the skirt from its torso's lower end; its thighs, hidden under it, left out while it stands)
function skirted(fig, o = {}) {
  const items = fig.flat(Infinity), torso = items.find((it) => it.part === "torso");
  const standing = items.filter((it) => it.part === "thigh").every((it) => Math.abs(it.b[1] - it.a[1]) > 0.35);
  const hid = (it) => it.part === "thigh" || (it.part === "shin" && (o.len ?? 0) > 0.7);   // (a gown to the floor hides the shins too)
  return [standing ? items.filter((it) => !hid(it)) : items, skirt(torso.a, o)];
}
// A WOMAN: a figure in a blouse and an A-line skirt, her hair long behind her head
const woman = (x, z = 0, o = {}) => skirted(withHead(figure(grounded({ ...STAND, face: TOWARD, at: [x, 0, z], ...o })), { face: o.face ?? TOWARD, seed: o.seed ?? x * 7 + z * 13 + 5, long: true }), o.skirt);

// A BABY -- not a small grown-up: the head a quarter of its length, no neck, a round belly, short chubby limbs (tapered
// pills, ellipsoids: the painter's beast shapes), in a ONESIE with footies; sitting up with a dummy (`sit`), or a newborn
// SWADDLED on its back in a bonnet, asleep (`swaddle`). `at` where it sits, `face` the way it looks.
const SUIT = "#9fd3c7", BONNET = "#f7f3e8";
function babyFace(c, r, F, U, { asleep = false, dummy = false, seed = 3 } = {}) {
  const S = unit(cross(U, F)), L = looks(seed), on = (u, v, e = 0.004) => add(c, mul(unit(add(F, add(mul(S, u), mul(U, v)))), r + e));
  const out = [];
  for (const s of [-1, 1]) {
    if (asleep) out.push(line3([on(s * 0.18, -0.05), on(s * 0.3, -0.1), on(s * 0.42, -0.1), on(s * 0.54, -0.05)], r * 0.045, LASH, 2));   // (shut: a lid's curve)
    else out.push({ k: "ball", c: on(s * 0.36, -0.06), r: r * 0.15, col: L.iris, over: 2 }, { k: "ball", c: on(s * 0.36, -0.06, 0.01), r: r * 0.08, col: PUPIL, over: 2.5 },
      { k: "ball", c: on(s * 0.32, -0.01, 0.014), r: r * 0.04, col: "white", over: 3 });
    if (!asleep) out.push(line3([on(s * 0.22, 0.2), on(s * 0.38, 0.23), on(s * 0.52, 0.19)], r * 0.035, darkerOf(L.hair, 1.25), 2));   // (faint brows; a newborn's barely there)
    out.push({ k: "ball", c: on(s * 0.55, -0.32, -0.01), r: r * 0.17, col: "pink", a: 0.5, over: 1.5 });
  }
  out.push({ k: "ball", c: on(0, -0.24), r: r * 0.11, col: "skin", over: 2 });
  if (dummy) {                                                       // (a dummy: its shield over the mouth, a ring on it)
    const m = on(0, -0.5, 0.02);
    out.push({ k: "ell", c: m, ax: [mul(S, r * 0.36), mul(U, r * 0.26), mul(F, r * 0.06)], col: "#7fb3e8", over: 3 },
      line3(Array.from({ length: 13 }, (_, i) => add(add(m, mul(F, r * 0.1)), add(mul(S, Math.cos(i / 12 * TAU) * r * 0.2), mul(U, Math.sin(i / 12 * TAU) * r * 0.2 - r * 0.06)))), r * 0.045, "#e0525c", 3.5));
  } else if (!asleep) out.push(line3([on(-0.16, -0.5), on(0, -0.56), on(0.16, -0.5)], r * 0.04, LIP, 2));
  else out.push(line3([on(-0.1, -0.52), on(0.1, -0.52)], r * 0.035, LIP, 2));
  return out;
}
function baby({ at = [0, 0, 0], face = TOWARD, pose = "sit", suit = SUIT, seed = 3 } = {}) {
  const F = [Math.cos(face), 0, -Math.sin(face)], S = [Math.sin(face), 0, Math.cos(face)];
  const P = (f, y, s = 0) => add(at, add(add(mul(F, f), [0, y, 0]), mul(S, s)));
  const pill = (a, b, r1, r2, col = suit, part) => ({ k: "pill", a, b, r1, r2, col, part });
  const ell = (c, a, b, d, col = suit, part) => ({ k: "ell", c, ax: [mul(F, a), [0, b, 0], mul(S, d)], col, part });
  if (pose === "swaddle") {                                          // (on its back, the head toward -S, wrapped to the chin)
    const hc = P(0, 0.09, -0.25), up = unit(add([0, 1, 0], mul(S, 0.75)));   // (the face up, tipped toward the feet -- laid feet first toward the onlooker, it reads upright)
    const wrap = (u, v) => P(0.09 * v, 0.075 + 0.072 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + 0.004, 0.2 * u);
    return [shade(P(0, 0, 0), 0.3, 0.16, 0, 0.16), ell(P(0, 0.075, 0), 0.1, 0.075, 0.21, suit, "body"), ell(P(0, 0.07, -0.17), 0.095, 0.07, 0.07, suit, "body"),
      { k: "ball", c: add(hc, add(mul(S, -0.03), mul(up, -0.035))), r: 0.088, col: BONNET, part: "bonnet", over: 0.2 }, { k: "ball", c: hc, r: 0.085, col: "skin", part: "head", over: 0.25 },
      line3(Array.from({ length: 11 }, (_, i) => { const a = -1.9 + i * 0.38; return add(hc, add(mul(up, 0.04), mul(add(mul(S, -Math.cos(a)), mul(unit(cross(up, S)), Math.sin(a))), 0.088))); }), 0.016, BONNET, 1),
      line3([wrap(-0.6, -0.7), wrap(-0.3, -0.2), wrap(0.05, 0.35), wrap(0.3, 0.7)], 0.005, darkerOf(suit, 0.88), 1),   // (the blanket's fold across)
      babyFace(hc, 0.085, up, mul(S, -1), { asleep: true, seed })];
  }
  const hc = P(0.01, 0.375), out = [shade(P(0.06, 0, 0), 0.22, 0.2, 0, 0.18),
    ell(P(-0.01, 0.07), 0.11, 0.065, 0.125, suit, "body"), ell(P(0, 0.16), 0.1, 0.13, 0.112, suit, "body"), ell(P(0.035, 0.13), 0.085, 0.085, 0.095, suit, "belly")];
  for (const s of [-1, 1]) {                                         // (legs splayed forward, knees out, the soles turned in; arms forward)
    out.push(pill(P(0.02, 0.06, s * 0.07), P(0.13, 0.055, s * 0.12), 0.052, 0.044, suit, "thigh"), pill(P(0.13, 0.055, s * 0.12), P(0.21, 0.042, s * 0.07), 0.044, 0.036, suit, "shin"),
      { k: "ell", c: P(0.235, 0.045, s * 0.055), ax: [mul(F, 0.05), [0, 0.036, 0], mul(S, 0.03)], col: suit, part: "foot" },
      pill(P(0, 0.255, s * 0.105), P(0.05, 0.175, s * 0.14), 0.04, 0.035, suit, "upperarm"), pill(P(0.05, 0.175, s * 0.14), P(0.125, 0.15, s * 0.1), 0.034, 0.03, suit, "forearm"),
      { k: "ball", c: P(0.15, 0.15, s * 0.088), r: 0.031, col: "skin", part: "hand" });
  }
  out.push(line3([P(0.075, 0.25, -0.06), P(0.095, 0.262, 0), P(0.075, 0.25, 0.06)], 0.007, darkerOf(suit, 1.12), 0.5));   // (the onesie's collar)
  out.push({ k: "ball", c: hc, r: 0.1, col: "skin", part: "head" }, line3([add(hc, [0, 0.095, 0]), add(hc, add([0, 0.13, 0], mul(F, 0.02))), add(hc, add([0, 0.115, 0], mul(F, 0.045)))], 0.012, darkerOf(looks(seed).hair, 1.1), 0.5),
    babyFace(hc, 0.1, F, [0, 1, 0], { dummy: true, seed }));
  return out;
}
const hand = (a, b) => ({ ...limb(a, b, 0.03, "skin"), over: 0.5 });
const blanket = (x, z, r = 0.36) => ({ k: "flat", col: "#d9e6f7", p: circlePts(x, z, r, 28).slice(0, -1).map(([a, b]) => [a, 0.004, b]) });
const cube3 = (c, s, col) => block([c[0], s / 2, c[2]], [s, s, s], col);
const BABYCAM = { at: [0.02, 0.2, 0], span: 1.15, yaw: 0.25, pitch: 0.2 };
const KIN = {
  person: () => still(() => [floor(3, 2), man(0)], PCAM),
  man: () => still(() => [floor(3, 2), man(0)], PCAM),
  woman: () => still(() => [floor(3, 2), woman(0)], PCAM),
  child: () => still(() => [floor(3, 2), tint(man(-0.4), "dim"), small(0.35, 0.6)], PCAM),
  baby: () => still(() => [floor(3, 2), blanket(0.05, 0), baby({ at: [0, 0.01, 0], face: TOWARD + 0.35 }), cube3([0.32, 0, 0.12], 0.07, "yellow"), cube3([0.28, 0, -0.12], 0.06, "#e0525c")], BABYCAM),
  newborn: () => still(() => [floor(3, 2), blanket(0, 0, 0.42), baby({ at: [0.02, 0.01, 0.04], face: -0.35, pose: "swaddle", suit: "#f4c6d6" })], { ...BABYCAM, at: [0.0, 0.1, -0.04], span: 0.8, yaw: 0.0001, pitch: 0.5 }),
  adult: () => still(() => [floor(3, 2), man(-0.4), tint(small(0.35, 0.6), "dim")], PCAM),
  parent: () => still(() => [floor(3, 2), man(-0.6), woman(0.6), tint(small(0, 0.55), "dim")], PCAM),
  family: () => still(() => [floor(3.4, 2), man(-0.75), woman(0.75), small(-0.25, 0.6), small(0.25, 0.48)], { ...PCAM, span: 3.4 }),
  old: () => still(() => [floor(3, 2), figure(grounded({ hips: [0.25, 0.25], knees: [0.4, 0.4], arms: [0.6, 0.1], elbows: [0.3, 0.2], lean: 0.45, face: TOWARD + 0.9, at: [0, 0, 0] })), limb([0.32, 0.0, 0.25], [0.3, 0.75, 0.22], 0.02, "wood")].map((x) => x), PCAM),
  young: () => still(() => [floor(3, 2), tint(figure(grounded({ hips: [0.25, 0.25], knees: [0.4, 0.4], arms: [0.6, 0.1], elbows: [0.3, 0.2], lean: 0.45, face: TOWARD + 0.9, at: [-0.5, 0, 0] })), "dim"), small(0.45, 0.78, { arms: [2.6, -2.6] })], PCAM),
  grow: () => moving(4, (t) => [floor(3, 2), small(0, keys(t, [[0.1, 0.4], [0.8, 1]]))], { ...PCAM, span: 3.4 }),
  couple: () => still(() => [floor(3, 2), man(-0.28, 0, { arms: [0.08, -0.35] }), woman(0.28, 0, { arms: [0.35, -0.08] })], { ...PCAM, span: 3.4 }),
  kids: () => still(() => [floor(3, 2), small(-0.3, 0.6, { arms: [0.08, -0.35] }), small(0.3, 0.55, { arms: [0.35, -0.08] })], { at: [0, 0.6, 0], span: 2.2, yaw: 0.2, pitch: 0.15 }),
  generations: () => still(() => [floor(3.4, 2), small(-0.9, 0.45), man(0), figure(grounded({ hips: [0.2, 0.2], knees: [0.3, 0.3], arms: [0.4, 0.1], elbows: [0.3, 0.2], lean: 0.35, face: TOWARD + 0.6, at: [0.9, 0, 0] }))], { ...PCAM, span: 3.6 }),
};
function kin(kind) { return KIN[kind]?.() ?? null; }

// ---- BUYING AND GIVING: two people, a box, coins between them (the one the word is about in colour, the other grey) ------------
const TRCAM = { at: [0, 0.85, 0], span: 3.2, yaw: 0.0001, pitch: 0.15 };
const pair = (meant) => [meant === "b" ? tint(speaker(-0.8, R0, { arms: [1.0, 0.1], elbows: [0.4, 0.2] }), "dim") : speaker(-0.8, R0, { arms: [1.0, 0.1], elbows: [0.4, 0.2] }),
  meant === "a" ? tint(speaker(0.8, L0, { arms: [1.0, 0.1], elbows: [0.4, 0.2] }), "dim") : speaker(0.8, L0, { arms: [1.0, 0.1], elbows: [0.4, 0.2] })];
const carried = (u, from = -0.45, to = 0.45, y = 1.0) => [mix(from, to, u), y + 0.15 * Math.sin(Math.PI * u), 0.1];
const parcel = (p) => block(p, [0.25, 0.2, 0.2], "box");
const coinAt = (p) => cylinder([p[0], 0, p[2]], 0.07, 0.025, "gold", 14, p[1]).slice(1).map((f) => ({ ...f, over: 0.3 }));
const TRADE = {
  give: () => moving(3, (t) => { const u = keys(t, [[0.15, 0], [0.6, 1]]); return [floor(3.4, 1.6), pair("a"), parcel(carried(u))]; }, TRCAM),
  receive: () => moving(3, (t) => { const u = keys(t, [[0.15, 0], [0.6, 1]]); return [floor(3.4, 1.6), pair("b"), parcel(carried(u))]; }, TRCAM),
  buy: () => moving(3.4, (t) => { const u = keys(t, [[0.15, 0], [0.6, 1]]); return [floor(3.4, 1.6), pair("a"), coinAt(carried(u, -0.45, 0.45, 1.1)), parcel(carried(u, 0.45, -0.45, 0.95))]; }, TRCAM),
  sell: () => moving(3.4, (t) => { const u = keys(t, [[0.15, 0], [0.6, 1]]); return [floor(3.4, 1.6), pair("b"), coinAt(carried(u, -0.45, 0.45, 1.1)), parcel(carried(u, 0.45, -0.45, 0.95))]; }, TRCAM),
  pay: () => moving(3, (t) => { const u = keys(t, [[0.15, 0], [0.6, 1]]); return [floor(3.4, 1.6), pair("a"), [0, 1, 2].map((i) => coinAt(carried(Math.max(0, Math.min(1, u * 1.3 - i * 0.15)), -0.45, 0.45, 1.0 + i * 0.03)))]; }, TRCAM),
  earn: () => moving(3, (t) => { const u = keys(t, [[0.15, 0], [0.6, 1]]); return [floor(3.4, 1.6), pair("b"), [0, 1, 2].map((i) => coinAt(carried(Math.max(0, Math.min(1, u * 1.3 - i * 0.15)), -0.45, 0.45, 1.0 + i * 0.03)))]; }, TRCAM),
  lend: () => moving(4, (t) => { const u = keys(t, [[0.1, 0], [0.35, 1], [0.65, 1], [0.9, 0]]); return [floor(3.4, 1.6), pair("a"), parcel(carried(u))]; }, TRCAM),
  borrow: () => moving(4, (t) => { const u = keys(t, [[0.1, 0], [0.35, 1], [0.65, 1], [0.9, 0]]); return [floor(3.4, 1.6), pair("b"), parcel(carried(u))]; }, TRCAM),
  exchange: () => moving(3.4, (t) => { const u = keys(t, [[0.15, 0], [0.6, 1]]); return [floor(3.4, 1.6), pair(""), { k: "ball", c: carried(u, -0.45, 0.45, 1.1), r: 0.09, col: "ball" }, parcel(carried(u, 0.45, -0.45, 0.95))]; }, TRCAM),
  price: () => still(() => [floor(), crate(-0.2, 0, [0.5, 0.4, 0.4], "box"), block([0.2, 0.3, 0.21], [0.3, 0.18, 0.01], "white"), text("5 €", [0.2, 0.26, 0.23], 0.11, "ink", 1), limb([0.06, 0.38, 0.21], [-0.02, 0.4, 0.2], 0.006, "ink")], { at: [0, 0.25, 0], span: 1.6, yaw: 0.25 }),
  expensive: () => still(() => [floor(), crate(-0.3, 0, [0.4, 0.35, 0.35], "box"), coins(0.25, 0, 14), coins(0.45, 0.1, 9)], { at: [0, 0.25, 0], span: 1.6, yaw: 0.25 }),
  cheap: () => still(() => [floor(), crate(-0.3, 0, [0.4, 0.35, 0.35], "box"), coins(0.3, 0, 1)], { at: [0, 0.25, 0], span: 1.6, yaw: 0.25 }),
  rich: () => still(() => [floor(3, 2), man(-0.4, 0, { arms: [0.6, -0.6] }), [[0.3, 0], [0.5, 0.1], [0.4, -0.15], [0.65, -0.05], [0.2, 0.15]].map(([x, z], i) => coins(x, z, 8 + (i * 5) % 7))], { ...PCAM, span: 3.4 }),
  poor: () => still(() => [floor(3, 2), figure(grounded({ hips: [0, 0], knees: [0, 0], arms: [0.05, -0.05], elbows: [0.1, 0.1], lean: 0.2, face: TOWARD, at: [-0.3, 0, 0] })), coins(0.4, 0.1, 1)], { ...PCAM, span: 3.4 }),
  save: () => moving(3, (t) => [floor(), crate(0, 0, [0.5, 0.35, 0.35], "pink"), block([0, 0.352, 0], [0.18, 0.005, 0.03], "ink"), coinAt([0, keys(t, [[0.1, 0.9], [0.6, 0.36, IN]]), 0]), t > 0.6 ? text("+1", [0.35, 0.6, 0], 0.12, "hi") : []], { at: [0, 0.35, 0], span: 1.6 }),
  spend_: () => moving(3, (t) => { const n = 8 - Math.floor(keys(t, [[0.1, 0], [0.8, 6]])); return [floor(), coins(0, 0, n), man(0.8, -0.2)].slice(0, 2); }, { at: [0, 0.2, 0], span: 1.4 }),
};
function trade(kind) { return TRADE[kind]?.() ?? null; }

// ---- BEING WELL OR SICK --------------------------------------------------------------------------------------------------
const redCross = (c, s, n = Z) => [block(c, n === Z ? [s, s * 0.32, 0.01] : [0.01, s * 0.32, s], "red"), block(c, n === Z ? [s * 0.32, s, 0.01] : [0.01, s, s * 0.32], "red")].map((f) => f.map((it) => ({ ...it, over: 0.5 })));
const HEALTH = {
  sick: () => still(() => [floor(3, 1.8), crate(0, 0, [1.9, 0.4, 0.75], "wood"), block([0.1, 0.45, 0], [1.6, 0.1, 0.7], "white"), block([-0.74, 0.55, 0], [0.34, 0.1, 0.5], "#dfe3ff").map((f) => ({ ...f, over: 2 })), block([0.2, 0.54, 0], [1.1, 0.06, 0.72], "blue").map((f) => ({ ...f, over: 2.5 })), { k: "ball", c: [-0.74, 0.72, 0], r: 0.12, col: "#c9dba8", over: 3 }, limb([-0.62, 0.78, 0.05], [-0.48, 0.84, 0.08], 0.012, "red"), xform(thermo(0, 0.85), 0.45, [0.75, 0.45, 0.15])], { at: [0, 0.5, 0], span: 2.6, pitch: 0.3 }),
  healthy: () => still(() => [floor(3, 2), man(0, 0, { arms: [2.6, -2.6] }), tick([0.6, 1.5, 0.2], 0.35)], { ...PCAM, span: 3.4 }),
  fever: () => still(() => [head(MOODS.sick), xform(thermo(0, 0.95), 0.6, [0.55, 0.2, 0.3])], FCAM),
  medicine: () => still(() => [floor(), [[-0.15, 0.1, 0.3], [0.15, -0.1, -0.4]].map(([x, z, r]) => { const d = [Math.cos(r) * 0.08, 0, Math.sin(r) * 0.08]; return [limb(add([x, 0.05, z], mul(d, -1)), [x, 0.05, z], 0.05, "red"), limb([x, 0.05, z], add([x, 0.05, z], d), 0.05, "white")]; }), cylinder([0.35, 0, -0.1], 0.12, 0.3, "orange", 16), cylinder([0.35, 0, -0.1], 0.13, 0.06, "white", 16, 0.3).slice(1)], { at: [0.1, 0.12, 0], span: 1.3 }),
  doctor: () => still(() => [floor(3, 2), tint(man(0), "white").map((x) => x), redCross([0, 1.25, 0.14], 0.14)].map((x, i) => i === 1 ? each(x, (it) => it.part === "head" || it.part === "hand" ? { ...it, col: "skin" } : it) : x), PCAM),
  hospital: () => still(() => [grass(), block([0, 0.55, -0.2], [1.6, 1.1, 0.8], "white"), windowsRow(-0.7, 0.7, 0.55, 0.201, 0.2, 5), { k: "face", n: Z, col: "glass", over: 0.05, p: [[-0.15, 0, 0.201], [0.15, 0, 0.201], [0.15, 0.35, 0.201], [-0.15, 0.35, 0.201]] }, redCross([0, 0.9, 0.205], 0.25)], { at: [0, 0.6, 0], span: 2.6, yaw: 0.25, pitch: 0.12, bg: ["#cfe6f5", "#eef6fb"] }),
  injury_: () => still(() => [floor(2.6, 1.6), figure(grounded({ ...STAND, face: TOWARD + 0.55, at: [0, 0, 0] })).flat(Infinity).map((it) => it.part === "forearm" && it.side === "near" ? [it, { ...it, r: it.r * 1.5, col: "white", over: 0.2 }, { k: "ball", c: mix(it.a, it.b, 0.5), r: 0.03, col: "red", over: 0.5 }] : it)], { at: [0, 0.9, 0], span: 3.4, yaw: 0.25, pitch: 0.1 }),
};
function health(kind) { return HEALTH[kind]?.() ?? null; }

export const WORLD = { face, talk, weather, land, thing, kin, trade, health };
export const WORLD_SPECS = {
  face: [...Object.keys(MOODS), "eye", "nose", "mouth", "ear", "hair", "forehead", "cheek", "chin", "eyebrow", "lip"],
  talk: Object.keys(TALK), weather: Object.keys(WEATHER), land: Object.keys(LAND),
  thing: Object.keys(THINGS), kin: Object.keys(KIN), trade: Object.keys(TRADE), health: Object.keys(HEALTH),
};
// (the pieces engine/pictdaily.js builds on)
export { still, moving, each, xform, tint, over, man, woman, small, baby, withHead, skirt, skirted, DRESS, speaker, head, MOODS, FCAM, PCAM, HEAD, TOWARD, STAND, bubble, line3, flatStar, cloud, tree, grass, water, coin, coins, pot, thermo, flame, R0, L0 };
