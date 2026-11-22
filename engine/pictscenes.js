// pictscenes.js -- THE SCENES of the dictionary's pictures (engine/pictures.js), built from engine/pictkit.js's things:
// a few made by hand (where a ball is, what a hand and a body do, the time words), the rest by FAMILY -- one builder,
// many concepts by its arguments (count 7, nth 3, share 3 10, dim tall big, move swap, tl often, monthof 5 ...). A
// concept's scene is named in concepts/pictures.txt by a SPEC: the scene's name, its arguments after it.
//
//   sceneOf("dim tall big")     the scene (cached), or null: an unknown name or arguments it cannot draw
//   SPECS                       every family's name -> its arguments' words (tools/pictures.html, the checks)
import { add, sub, mul, unit, mix, X, Y, Z, TAU, box, block, shade, floor, crate, ball, limb, table, wall, tunnel, arrow, hand, PALM, PT, palmAt,
  figure, grounded, gait, TH, SH, timeline, calendar, year, clock, house, xmark, tick, text, tank, ramp, cylinder, cone, pyramid, flat, stroke,
  circlePts, pie, SMOOTH, IN, OUT, LIN, keys, hop, bounce } from "./pictkit.js";
import { WORLD, WORLD_SPECS } from "./pictworld.js";   // (the concrete and the felt: faces, the body, talk, weather, land, things, family, trade, health)
import { DAILY, DAILY_SPECS } from "./pictdaily.js";   // (everyday life: relatives, doing, wearing, food, animals, feel, more things)
import { FLAGS, FLAG_SPECS } from "./pictflags.js";   // (countries: a flag waving -- the map's -- and a man or woman holding it up)
import { BEASTS, BEAST_SPECS } from "./pictbeasts.js";   // (animals: the game's own species, ../multiverse, baked to parts)
import { BOARDS, BOARD_SPECS } from "./pictboards.js";   // (flat BOARDS: a corner of the vocabulary in one picture -- the table, the land -- its part meant lit)

// ---- the scenes -----------------------------------------------------------------------------------------------------
// each: draw(t) -> items; `dur` seconds a loop (none: still), `cam` its camera, `bg` its sky
const B = 0.4, R = 0.12;
const still = (draw, cam) => ({ draw, cam });
const moving = (dur, draw, cam, more) => ({ dur, draw, cam, ...more });
const around = (ballAt, extra = () => crate(0, 0)) => still(() => [floor(), extra(), ball(ballAt, R, "ball", ballAt.on ?? 0)]);
// (a ball on what is at that height: on its shadow there)
const on = (p, y) => Object.assign(p, { on: y });

const WHERE = {
  top: around(on([0, B + R, 0], B)),
  under: around([0, R, 0.02], () => table()),
  over: still(() => [floor(), crate(0, 0), shade([0, 0, 0], 0.14, 0.12, B, 0.14), { k: "ball", c: [0, B + 0.42, 0], r: R, col: "ball" }], { at: [0, 0.4, 0] }),
  beside: around([B / 2 + R + 0.01, R, 0]),
  near: around([B / 2 + R + 0.18, R, 0.1]),
  far: still(() => [floor(4, 1.8), crate(-1.2, 0), ball([1.35, R, 0], R)], { at: [0.05, 0.25, 0], span: 3.4 }),
  inside: still(() => [floor(), ball([0, R, 0], R), crate(0, 0, [0.5, 0.42, 0.5], "glass", { glass: true, open: true })]),
  outside: still(() => [floor(), crate(0, 0, [0.5, 0.42, 0.5], "glass", { glass: true, open: true }), ball([0.6, R, 0.1], R)]),
  behind: around([0.2, R, -0.42]),
  front: around([-0.05, R, 0.45]),
  between: still(() => [floor(), crate(-0.42, 0, [0.36, 0.36, 0.36]), crate(0.42, 0, [0.36, 0.36, 0.36]), ball([0, R, 0], R)]),
  touching: still(() => [floor(), wall(), shade([0, 0, -0.1], 0.12, 0.06, 0, 0.12), { k: "ball", c: [0, 0.45, -0.16 + R], r: R, col: "ball" }], { at: [0, 0.4, 0] }),
  left: around([-(B / 2 + R + 0.25), R, 0]),
  right: around([B / 2 + R + 0.25, R, 0]),
  up: still(() => [floor(), crate(0, -0.05, [0.4, 0.8, 0.4]), ball([0, 0.8 + R, -0.05], R, "ball", 0.8)], { at: [0, 0.5, 0], span: 2.4 }),
  down: still(() => [floor(), crate(0, -0.05, [0.4, 0.8, 0.4]), ball([0.42, R, 0.05], R)], { at: [0, 0.5, 0], span: 2.4 }),
  round: moving(3.2, (t) => [floor(), crate(0, 0), ball([Math.cos(t * TAU) * 0.48, R, Math.sin(t * TAU) * 0.48], R)]),
  through: moving(2.6, (t) => [floor(), tunnel(), ball([keys(t, [[0.05, -1.3], [0.85, 1.3, LIN]]), R, 0], R)]),
  outOf: moving(2.6, (t) => [floor(), ball(hop([0, R, 0], [0.75, R, 0.1], keys(t, [[0.2, 0], [0.6, 1, LIN]]), 0.55), R),
    crate(0, 0, [0.5, 0.42, 0.5], "glass", { glass: true, open: true })]),
  to: moving(2.6, (t) => [floor(), crate(0, 0), ball([keys(t, [[0.1, 1.35], [0.7, B / 2 + R + 0.005, OUT]]), R, 0], R), arrow(1.25, 0.55)]),
  from: moving(2.6, (t) => [floor(), crate(0, 0), ball([keys(t, [[0.2, B / 2 + R + 0.005], [0.8, 1.35, IN]]), R, 0], R), arrow(0.5, 1.2)]),
};

// HANDS: a box with a handle on its lid (a case), gripped from above -- the palm on the bar, the fingers round it --
// lifted, put down, carried, held; pressed flat, pulled by a handle on its side, pushed; a ball taken, caught, let go, thrown
const BAR = 0.09, BR = 0.02;                                      // (the handle: how high its bar stands, its radius)
// a CASE: a box `size` across, its bottom at `y`, a handle on its lid
function chest(x, y = 0, size = B) {
  const top = y + size, out = [crate(x, 0, [size, size, size], "box", {}, y)];
  for (const dx of [-0.1, 0.1]) out.push(limb([x + dx, top, 0], [x + dx, top + BAR, 0], 0.014, "ink"));
  out.push(limb([x - 0.11, top + BAR, 0], [x + 0.11, top + BAR, 0], BR, "ink"));
  return out;
}
const barOf = (x, y = 0, size = B) => [x, y + size + BAR, 0];
// the wrist for a grip of a bar at g from above: the palm on it, the knuckles just past it, the fingers round it -- the
// lid's bar (across), a rope, gripped toward the onlooker, the arm going back and up (the curled fingers seen in front)
const TOWARD = [0, 0, 1], ARM = [0.3, 0.75, -0.6], GRIP = 0.85;
const gripW = (g) => add(add(g, mul(TOWARD, 0.035 - PALM)), [0, BR + PT / 2, 0]);
// a case gripped by its handle, its bottom at y (in the air: the shadow on the floor, fainter)
const heldCase = (x, y, curl, w) => [shade([x, 0, 0], 0.26, 0.26, 0, Math.max(0.06, 0.22 - y * 0.3)), chest(x, y).flat().filter((i) => i.k !== "flat"), hand({ w: w ?? gripW(barOf(x, y)), f: TOWARD, curl, arm: ARM })];
const CASE = { at: [0, 0.5, 0], span: 2.2, pitch: 0.4 };
const HANDS = {
  lift: moving(3.4, (t) => {
    const y = keys(t, [[0.38, 0], [0.72, 0.4]]), w = add(gripW(barOf(0, y)), mul(ARM, keys(t, [[0, 0.45], [0.25, 0]])));
    return [floor(), heldCase(0, y, keys(t, [[0.25, 0], [0.34, GRIP]]), w)];
  }, CASE),
  put: moving(3.4, (t) => {
    const y = keys(t, [[0.1, 0.4], [0.48, 0, OUT]]), w = add(gripW(barOf(0, y)), mul(ARM, keys(t, [[0.6, 0], [0.85, 0.45]])));
    return [floor(), heldCase(0, y, keys(t, [[0.5, GRIP], [0.6, 0]]), w)];
  }, CASE),
  carry: moving(3, (t) => {
    const x = keys(t, [[0.1, -0.75], [0.9, 0.75, LIN]]);
    return [floor(4, 1.8), heldCase(x, 0.3 + 0.015 * Math.sin(t * TAU * 4), GRIP), arrow(-0.75, 0.8, 0.45)];
  }, { at: [0, 0.6, 0], span: 2.8, pitch: 0.5 }),
  hold: still(() => [floor(), heldCase(0, 0.3, GRIP)], CASE),
  press: moving(2.6, (t) => {
    const h = B * keys(t, [[0.35, 1], [0.5, 0.75], [0.65, 0.75], [0.8, 1]]), down = keys(t, [[0, 0.35], [0.3, 0], [0.8, 0], [0.97, 0.35]]);
    return [floor(), crate(0, 0, [B, h, B]), hand({ w: add(palmAt([0, h, 0], TOWARD, Y), [0, down, 0]), f: TOWARD, curl: 0, arm: ARM })];
  }, CASE),
  pull: moving(3, (t) => {   // (by a rope: the box comes after the hand)
    const x = keys(t, [[0.25, -0.7], [0.8, -0.05]]), g = [x + B / 2 + 0.55, 0.22, 0], rope = [[x + B / 2, 0.2, 0], g, add(g, [0.14, -0.04, 0])];
    return [floor(4, 1.8), crate(x, 0), limb(rope[0], rope[1], 0.012, "ink"), limb(rope[1], rope[2], 0.012, "ink"),
      hand({ w: add(gripW(g), mul(ARM, keys(t, [[0, 0.3], [0.15, 0]]))), f: TOWARD, curl: keys(t, [[0.15, 0], [0.24, GRIP]]), arm: [0.8, 0.5, -0.4], reach: 0.5 }), arrow(-0.7, 0.4, 0.45)];
  }, { at: [0.1, 0.4, 0], span: 2.6, pitch: 0.5 }),
  push: moving(3, (t) => {
    const x = keys(t, [[0.25, 0.3], [0.8, -0.45]]), w = [x + B / 2 + PT / 2 + 0.004 + keys(t, [[0, 0.3], [0.2, 0]]), 0.09, 0];   // (from the right: the hand seen)
    return [floor(4, 1.8), crate(x, 0), hand({ w, f: Y, u: X, curl: 0.05, arm: [1, 0.15, 0.3] }), arrow(0.35, -0.75, 0.45)];
  }, { at: [0.05, 0.4, 0], span: 2.6, pitch: 0.45 }),
  take: moving(3.2, (t) => {
    const r = 0.1, bc = add([0, B + r, 0], [keys(t, [[0.4, 0], [0.8, 0.35]]), keys(t, [[0.4, 0], [0.8, 0.3]]), 0]);
    const w = add(palmAt(add(bc, [0, r, 0.03]), TOWARD, Y), mul(ARM, keys(t, [[0, 0.45], [0.25, 0]])));
    return [floor(), crate(0, 0), ball(bc, r, "ball", t < 0.4 ? B : 0), hand({ w, f: TOWARD, curl: keys(t, [[0.25, 0], [0.36, 0.7]]), arm: ARM })];
  }, CASE),
  catch: moving(2.8, (t) => {
    const w = [0.6, 0.45, 0], u = X, f = Y, r = 0.1, held = add(add(w, mul(f, PALM * 0.55)), [-(PT / 2 + r), 0, 0]);
    const p = t < 0.45 ? hop([-1.4, 0.4, 0], held, t / 0.45, 0.45) : held;
    return [floor(4, 1.8), ball(p, r), hand({ w, f, u, curl: keys(t, [[0.42, 0], [0.52, 0.7]]), arm: [0.6, -1, 0.2], reach: 0.45 })];
  }, { at: [-0.3, 0.5, 0], span: 2.8, pitch: 0.4 }),
  letGo: moving(2.6, (t) => {
    const r = 0.1, top = [0, 0.75, 0], w = add(palmAt(add(top, [0, r, 0.03]), TOWARD, Y), mul(ARM, keys(t, [[0.3, 0], [0.5, 0.15]])));
    const y = t < 0.3 ? top[1] : bounce(t, 0.3, top[1], r);
    return [floor(), ball([0, y, 0], r), hand({ w, f: TOWARD, curl: keys(t, [[0.22, 0.7], [0.3, 0]]), arm: ARM })];
  }, CASE),
  throw: moving(2.8, (t) => {
    const w = keys(t, [[0, [0.65, 0.5, 0]], [0.3, [0.85, 0.4, 0]], [0.45, [0.3, 0.8, 0]], [0.6, [0.25, 0.75, 0]], [0.9, [0.65, 0.5, 0]]]), r = 0.1;
    const onHand = add(add(w, mul(X, -PALM * 0.5)), [0, PT / 2 + r, 0]), out = t < 0.45 ? onHand : hop([0.3 - PALM * 0.5, 0.8 + PT / 2 + r, 0], [-1.45, r, 0], (t - 0.45) / 0.4, 0.5);
    return [floor(4, 1.8), ball(out, r), hand({ w, f: [-1, 0, 0], u: [0, -1, 0], curl: t < 0.45 ? 0.3 : 0, arm: [1, -0.4, 0.2], reach: 0.45 })];
  }, { at: [-0.3, 0.55, 0], span: 2.9, pitch: 0.4 }),
  fall: moving(2.8, (t) => {
    const x = keys(t, [[0.05, 0.1], [0.3, -0.2, IN], [0.55, -0.42, LIN]]), y = t < 0.3 ? B + R : bounce(t, 0.3, B + R, R);
    return [floor(), crate(0, 0), ball([x, y, 0], R, "ball", t < 0.3 ? B : 0)];
  }),
  topple: moving(3, (t) => {
    const th = keys(t, [[0.15, 0], [0.25, 0.08], [0.32, 0], [0.4, 0.1], [0.72, Math.PI / 2, IN], [0.78, Math.PI / 2 - 0.06, OUT], [0.84, Math.PI / 2, IN]]);
    const ax = [Math.cos(th), -Math.sin(th), 0], ay = [Math.sin(th), Math.cos(th), 0], pv = [0.11, 0, 0];
    const c = add(add(pv, mul(ax, -0.11)), mul(ay, 0.33));
    return [floor(), shade([c[0], 0, 0], 0.2 + 0.2 * th / 1.57, 0.15, 0, 0.18), box(c, [0.11, 0.33, 0.11], "box", { axes: [ax, ay, Z] })];
  }, { at: [0.2, 0.35, 0], span: 2.2 }),
};

// BODIES: the figure standing, walking, running, jumping, sitting on a box, lying on a long one
const STAND = { hips: [0, 0], knees: [0, 0], arms: [0.05, -0.05], elbows: [0.15, 0.15] };
const BODY = { at: [0, 0.88, 0], span: 3.4, yaw: 0.5, pitch: 0.25 };
const BODIES = {
  stand: still(() => [floor(), figure(grounded(STAND))], BODY),
  walk: moving(3.6, (t) => [floor(4, 1.8), figure(grounded({ ...gait(t * 3), at: [mix(-1.3, 1.3, t), 0, 0] }))], { ...BODY, span: 4.2 }),
  run: moving(2.4, (t) => { const g = grounded({ ...gait(t * 3, true), at: [mix(-1.4, 1.4, t), 0, 0] }); return [floor(4, 1.8), figure({ ...g, at: add(g.at, [0, 0.06 * Math.abs(Math.sin(t * 3 * TAU)), 0]) })]; }, { ...BODY, span: 4.2 }),
  jump: moving(2.4, (t) => {
    const crouch = { hips: [0.95, 0.95], knees: [1.7, 1.7], arms: [-0.7, -0.7], elbows: [0.2, 0.2], lean: 0.35 };
    const up = { hips: [0.05, 0.05], knees: [0.1, 0.1], arms: [2.4, 2.4], elbows: [0.1, 0.1], lean: 0 };
    const P = (a, b, u) => Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], u)]));
    const pose = t < 0.25 ? P({ ...STAND, lean: 0 }, crouch, SMOOTH(t / 0.25)) : t < 0.38 ? P(crouch, up, SMOOTH((t - 0.25) / 0.13)) : t < 0.62 ? up : t < 0.72 ? P(up, crouch, SMOOTH((t - 0.62) / 0.1)) : P(crouch, { ...STAND, lean: 0 }, SMOOTH(Math.min(1, (t - 0.72) / 0.18)));
    const air = t > 0.36 && t < 0.66 ? 0.38 * Math.sin(Math.PI * (t - 0.36) / 0.3) : 0, g = grounded(pose);
    return [floor(), shade([0.1, 0, 0], 0.35 - air * 0.3, 0.22, 0, 0.18 - air * 0.2), figure({ ...g, at: add(g.at, [0, air, 0]), shadow: false })];
  }, { ...BODY, at: [0, 1.2, 0], span: 4.4 }),
  sit: still(() => [floor(), crate(-0.12, 0, [0.42, 0.45, 0.42]), figure({ at: [0, 0.47 - TH - SH, 0], hips: [1.5, 1.45], knees: [1.5, 1.45], arms: [0.25, 0.2], elbows: [0.9, 0.9], lean: -0.05, shadow: false })], BODY),
  lie: still(() => [floor(3, 1.8), crate(0, 0, [1.9, 0.4, 0.75]), block([-0.74, 0.45, 0], [0.34, 0.1, 0.56], "wall").map((f) => ({ ...f, over: 2 })), figure({ at: [0.86, 0.54, 0], roll: Math.PI / 2, hips: [0, 0.05], knees: [0, 0.1], arms: [0.15, 0.1], elbows: [0, 0], shadow: false, over: 3 })], { at: [0, 0.45, 0], span: 3.2, yaw: 0.45, pitch: 0.5 }),
};

// TIME: the line (now, before, after...), the days of a week round today, the calendar's units, the clock, the sky
const LINE = { at: [0.1, 0.2, 0], span: 3.6, yaw: 0.12, pitch: 0.55 };
const WEEK = { at: [0, 0.15, 0], span: 3, yaw: 0.08, pitch: 0.7 };
const CAL = { at: [0, 0.05, 0], span: 3, yaw: 0.05, pitch: 0.95 };
const TIME = {
  now: still(() => timeline({ from: -0.08, to: 0.08 }), LINE),
  before: still(() => timeline({ from: -1.4, to: -0.1 }), LINE),
  after: still(() => timeline({ from: 0.1, to: 1.4 }), LINE),
  past: still(() => timeline({ from: -1.45, to: 0 }), LINE),
  future: still(() => timeline({ from: 0, to: 1.45 }), LINE),
  present: still(() => timeline({ from: -0.22, to: 0.22 }), LINE),
  always: still(() => timeline({ from: -1.45, to: 1.45 }), LINE),
  soon: still(() => timeline({ moment: 0.35 }), LINE),
  atOnce: still(() => timeline({ moment: 0.13 }), LINE),
  longAgo: still(() => timeline({ moment: -1.3 }), LINE),
  then: still(() => timeline({ moment: -0.75 }), LINE),
  yesterday: still(() => calendar({ rows: 1, from: 15, today: [0, 3], lit: (r, c) => c === 2 }), WEEK),
  today: still(() => calendar({ rows: 1, from: 15, today: [0, 3], lit: (r, c) => c === 3 }), WEEK),
  tomorrow: still(() => calendar({ rows: 1, from: 15, today: [0, 3], lit: (r, c) => c === 4 }), WEEK),
  day: still(() => calendar({ lit: (r, c) => r === 1 && c === 2 }), CAL),
  week: still(() => calendar({ lit: (r) => r === 1 }), CAL),
  weekend: still(() => calendar({ lit: (r, c) => r === 1 && c >= 5 }), CAL),
  month: still(() => calendar({ lit: () => true }), CAL),
  year: still(() => year(), { at: [0, 0, 0], span: 3.4, yaw: 0.05, pitch: 0.95 }),
  hour: moving(4, (t) => clock({ minute: t, hour: 0.25 + t / 12, swept: [0, t] }), { at: [0, 0.68, 0], span: 2.6, yaw: 0.15, pitch: 0.1 }),
  minute: moving(4, (t) => clock({ minute: 0.25 + t / 60, hour: 0.1, second: t, swept: [0, t] }), { at: [0, 0.68, 0], span: 2.6, yaw: 0.15, pitch: 0.1 }),
  morning: { draw: () => [house(), { k: "ball", c: [-1.25, 0.4, -1.2], r: 0.2, col: "sun", glow: true }], cam: { at: [-0.2, 0.55, 0], span: 3.2, yaw: 0.3, pitch: 0.12 }, bg: ["#ffe6c2", "#cfe6f5"] },
  evening: { draw: () => [house(true), { k: "ball", c: [1.3, 0.3, -1.2], r: 0.2, col: "#ff7a45", glow: true }], cam: { at: [0.2, 0.55, 0], span: 3.2, yaw: 0.3, pitch: 0.12 }, bg: ["#5a6aa8", "#f7a46b"] },
  night: { draw: () => [house(true, true), { k: "ball", c: [0.9, 1.25, -1.2], r: 0.14, col: "moon", glow: true }], cam: { at: [0, 0.6, 0], span: 3.2, yaw: 0.3, pitch: 0.12 }, bg: ["#141838", "#2c3466"], stars: true },
};


// ==== THE FAMILIES ====================================================================================================
// (one rule throughout: what the word means is RED (a ball) or TEAL (anything else); the rest grey, "dim")
const DEF = { at: [0, 0.3, 0], span: 2.4 };
const HIGH = { at: [0, 0.2, 0], span: 2.6, yaw: 0.25, pitch: 0.65 };   // (from above: a grid of things, a shape on the floor)
const WIDE = { at: [0, 0.25, 0], span: 3.1, yaw: 0.2, pitch: 0.45 };
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : null; };
// n balls in rows of `per` (a grid on the floor), centred on x0; `col(i)` the colour of the i-th
function balls(n, { x0 = 0, r = 0.085, step = 0.22, per = 5, col = () => "ball", ghost = () => false } = {}) {
  const cols = Math.min(per, n), rows = Math.ceil(n / per), out = [];
  for (let i = 0; i < n; i++) {
    const c = i % per, w = Math.floor(i / per), p = [x0 + (c - (cols - 1) / 2) * step, r, (w - (rows - 1) / 2) * step];
    out.push(ghost(i) ? { k: "ball", c: p, r, col: "dim", a: 0.35 } : ball(p, r, col(i)));
  }
  return out;
}
// a HEAP of n balls: on the floor in a sunflower spiral, the many a second layer on them
function heap(n, { x0 = 0, r = 0.07, col = () => "ball" } = {}) {
  const out = [], ga = Math.PI * (3 - Math.sqrt(5)), first = Math.min(n, 19);
  for (let i = 0; i < n; i++) {
    const layer = i < first ? 0 : 1, j = layer ? i - first : i, rr = Math.sqrt(j + 0.5) * r * 1.05;
    out.push(ball([x0 + Math.cos(j * ga) * rr, r + layer * r * 1.6, Math.sin(j * ga) * rr * 0.9], r, col(i), layer ? r * 1.6 : 0));
  }
  return out;
}
// (things moved by d, or recoloured: every item of a list, nested as built)
const moved = (it, d) => Array.isArray(it) ? it.map((x) => moved(x, d)) : { ...it, ...(it.p && { p: it.p.map((q) => add(q, d)) }), ...(it.c && { c: add(it.c, d) }),
  ...(Array.isArray(it.a) && { a: add(it.a, d), b: add(it.b, d) }) };
const tint = (it, col, a) => Array.isArray(it) ? it.map((x) => tint(x, col, a)) : it.k === "ground" || it.col === "#000000" ? it : { ...it, col, ...(a != null && it.k === "ball" && { a }) };
const group = (n, x0, o = {}) => n > 6 ? heap(n, { x0, ...o }) : balls(n, { x0, per: n > 4 ? 3 : 2, r: 0.075, step: 0.18, ...o });

// ---- NUMBERS: count, order, shares, piles, sums, fractions, times ---------------------------------------------------
function count(v) {
  const n = num(v); if (n == null || n < 0) return null;
  const label = n >= 1000 ? n.toLocaleString("en").replace(/,/g, " ") : String(n), out = [floor(3, 2.2)];
  let top = 0.25, back = -0.75;
  if (n === 0) out.push(block([0, 0.015, 0], [0.9, 0.03, 0.6], "tile"));
  else if (n <= 20) { out.push(balls(n)); back = -0.25 - Math.ceil(n / 5) * 0.11 - 0.15; }
  else if (n < 100) {                                             // (tens as rods of ten cubes, the ones as balls)
    const tens = Math.floor(n / 10), ones = n % 10, x0 = -0.15 * (tens - 1) / 2 - (ones ? 0.2 : 0);
    for (let t = 0; t < tens; t++) for (let i = 0; i < 10; i++) out.push(block([x0 + t * 0.15, 0.045, (i - 4.5) * 0.095], [0.085, 0.085, 0.085], "hi"));
    out.push(balls(ones, { x0: x0 + tens * 0.15 + 0.35, per: 2, r: 0.06, step: 0.15 }));
  } else if (n < 1000) {                                          // (a hundred: a slab of ten by ten)
    const h = Math.min(5, Math.floor(n / 100)); back = -0.6;
    for (let k = 0; k < h; k++) for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) out.push(block([(k - (h - 1) / 2) * 0.95 + (a - 4.5) * 0.085, 0.04, (b - 4.5) * 0.085], [0.078, 0.07, 0.078], "hi"));
  } else {                                                        // (a thousand: ten slabs, a cube; more: the cube, and the number says how many)
    for (let k = 0; k < 10; k++) out.push(block([0, 0.05 + k * 0.08, 0], [0.8, 0.07, 0.8], "hi"));
    top = 1.05; back = 0;
  }
  out.push(text(label, [0, top, back], 0.3));
  const wide = n >= 100 && n < 1000 ? Math.max(2.6, Math.min(5, Math.floor(n / 100)) * 0.95 + 0.6) : 2.6;
  return still(() => out, n >= 1000 ? { at: [0, 0.5, 0], span: 2.6, pitch: 0.45 } : { ...HIGH, span: wide });
}
// ORDER: five in a row going right; the k-th red with its "k." -- or the last, the middle, the next, the one before
function nth(which, of = 5) {
  const k0 = num(which), n = Math.max(num(of) ?? 5, k0 > 5 && k0 <= 12 ? k0 : 0), k = which === "last" ? n : which === "middle" ? Math.ceil(n / 2) : which === "next" ? 3 : which === "prev" ? 1 : k0;
  if (!k || k > n) return null;                                   // (the sixth .. the twelfth: a row just that long, its last red)
  const step = Math.min(0.45, 2.8 / n), x = (i) => (i - (n - 1) / 2) * step;
  return still(() => [floor(3.4, 1.4), arrow(x(0) - 0.2, x(n - 1) + 0.3, 0.32), Array.from({ length: n }, (_, i) => ball([x(i), 0.12, 0], 0.12, i === k - 1 ? "ball" : "dim")),
    which === "next" || which === "prev" ? [block([x(1), 0.42, -0.05], [0.025, 0.4, 0.025], "ink"), { k: "ball", c: [x(1), 0.63, -0.05], r: 0.05, col: "ink" }] : [],
    num(which) ? text(`${k}.`, [x(k - 1), 0.45, 0], 0.24) : []], WIDE);
}
// SHARES: k of n red, the rest grey (`ghost`: the rest faint -- only; `each`: every one numbered)
function share(k, n, mode) {
  k = num(k); n = num(n); if (k == null || !n || k > n) return null;
  const per = n <= 5 ? n : n <= 10 ? 5 : 6;
  return still(() => [floor(3, 2), balls(n, { per, col: (i) => i < k ? "ball" : "dim", ghost: (i) => mode === "ghost" && i >= k }),
    mode === "each" ? Array.from({ length: n }, (_, i) => text(i + 1, [((i % per) - (Math.min(per, n) - 1) / 2) * 0.22, 0.32, (Math.floor(i / per) - (Math.ceil(n / per) - 1) / 2) * 0.22], 0.13)) : []], HIGH);
}
// PILES: two (or three) heaps side by side, the meant one red (a, b, c, both, all, none)
function piles(a, b, lit, c) {
  const ns = [num(a), num(b), num(c)].filter((v) => v != null); if (ns.length < 2) return null;
  const xs = ns.length === 2 ? [-0.6, 0.6] : [-0.85, 0, 0.85], on = (i) => lit === "all" || lit === "both" || lit === "abc"[i];
  return still(() => [floor(3.4, 1.8), ns.map((n, i) => group(n, xs[i], { col: () => on(i) ? "ball" : "dim" }))], { at: [0, 0.15, 0], span: 3, yaw: 0.15, pitch: 0.55 });
}
// SUMS: a op b = c, the balls and the signs
function sum(a, op, b) {
  a = num(a); b = num(b); if (a == null || b == null) return null;
  const c = { "+": a + b, "-": a - b, "x": a * b, ":": a / b }[op]; if (c == null || c < 0 || c > 12 || c % 1) return null;
  const sign = { "+": "+", "-": "−", "x": "×", ":": "÷" }[op];
  return still(() => [floor(4, 1.4), group(a, -1.2), text(sign, [-0.6, 0.15, 0], 0.32), group(b, 0, { col: () => op === "-" ? "dim" : "ball" }),
    text("=", [0.6, 0.15, 0], 0.32), group(c, 1.2)], { at: [0, 0.15, 0], span: 3.6, yaw: 0.1, pitch: 0.5 });
}
// FRACTIONS: a pie of n slices, k lit, "k/n"; a WHOLE and a half (1.5, 2.5): pies side by side
function part(k, n) {
  k = num(k); n = num(n); if (k == null || !n) return null;
  const whole = Math.floor(k / n), rest = k % n, pies = whole + (rest ? 1 : 0), xs = Array.from({ length: pies }, (_, i) => (i - (pies - 1) / 2) * 1.0);
  const label = k > n ? String(k / n).replace(".", ",") : `${k}/${n}`;
  return still(() => [floor(3.4, 2), xs.map((x, i) => pie(x, 0, 0.42, i < whole ? n : rest, n)), text(label, [0, 0.35, -0.5], 0.26)], { at: [0, 0.05, 0], span: 3, yaw: 0.1, pitch: 0.85 });
}
// TIMES: one box, then n of it ("×n")
function times(v) {
  const n = num(v); if (!n) return null;
  return still(() => [floor(3.6, 1.4), crate(-1.1, 0, [0.3, 0.3, 0.3], "hi"), arrow(-0.8, -0.35, 0.3),
    Array.from({ length: n }, (_, i) => crate(0.05 + i * 0.38, 0, [0.3, 0.3, 0.3], "hi")), text(`×${n}`, [-0.55, 0.5, 0], 0.26)], { at: [0.2, 0.25, 0], span: 3.4, pitch: 0.4 });
}
// FILL: a glass tank, the water at `level` (0 empty .. 1 full); up / down / over: filling, emptying, running over
function fill(v) {
  const size = [0.6, 0.7, 0.5];
  if (v === "up") return moving(3, (t) => [floor(), tank(0, 0, size, keys(t, [[0.1, 0], [0.8, 1, LIN]])), t > 0.1 && t < 0.8 ? limb([0, 1.3, 0], [0, 0.7 * keys(t, [[0.1, 0], [0.8, 1, LIN]]), 0], 0.025, "water") : []], { at: [0, 0.45, 0], span: 2 });
  if (v === "down") return moving(3, (t) => [floor(), tank(0, 0, size, keys(t, [[0.15, 1], [0.85, 0, LIN]]))], { at: [0, 0.4, 0], span: 2 });
  if (v === "over") return moving(2, (t) => [floor(), tank(0, 0, size, 1), { k: "flat", col: "water", a: 0.6, p: circlePts(0.45, 0.1, 0.12 + 0.18 * t, 16).map(([x, z]) => [x, 0.004, z]) },
    limb([0, 1.2, 0], [0, 0.7, 0], 0.025, "water"), [0, 1, 2].map((i) => ({ k: "ball", c: [0.31, 0.7 - ((t + i / 3) % 1) * 0.7, 0.05], r: 0.025, col: "water" }))], { at: [0, 0.45, 0], span: 2 });
  const l = num(v); if (l == null || l < 0 || l > 1) return null;
  return still(() => [floor(), tank(0, 0, size, l)], { at: [0, 0.4, 0], span: 2 });
}

// ---- COMPARING: sizes, weights, charts ------------------------------------------------------------------------------
// DIM kind which: two things differing in one dimension (three: the most, the least), the meant one teal or red
const DIMS = {
  size: (v) => { const s = 0.18 + 0.4 * v; return (x, col) => crate(x, 0, [s, s, s], col); },
  tall: (v) => (x, col) => crate(x, 0, [0.2, 0.25 + 0.75 * v, 0.2], col),
  long: (v) => (x, col) => crate(0, x * 0.5, [0.35 + 1.4 * v, 0.1, 0.12], col),
  wide: (v) => (x, col) => crate(x, 0, [0.22 + 0.6 * v, 0.35, 0.25], col),
  thick: (v) => (x, col) => crate(x, 0, [0.5, 0.03 + 0.25 * v, 0.35], col),
  high: (v) => (x, col) => { const y = 0.12 + 0.85 * v; return [shade([x, 0, 0], 0.1, 0.08, 0, 0.12), limb([x, 0, 0], [x, y - 0.1, 0], 0.008, "dim"), { k: "ball", c: [x, y, 0], r: 0.1, col: col === "hi" ? "ball" : "dim" }]; },
  deep: (v) => (x, col) => tank(x, 0, [0.4, 0.15 + 0.6 * v, 0.35], 0.9, { col: col === "hi" ? "water" : "dim" }),
};
function dim(kind, which = "big") {
  const D = DIMS[kind]; if (!D) return null;
  const three = which === "most" || which === "least", vs = which === "same" ? [0.6, 0.6] : three ? [0.1, 0.5, 1] : [0.15, 1];
  const xs = vs.length === 2 ? [-0.45, 0.45] : [-0.7, 0, 0.7];
  const on = (i) => which === "same" || (which === "big" || which === "most" ? i === vs.length - 1 : which === "small" || which === "least" ? i === 0 : false);
  const cam = kind === "tall" || kind === "high" || kind === "deep" ? { at: [0, 0.45, 0], span: 2.6, pitch: 0.3 } : kind === "long" ? { at: [0, 0.1, 0], span: 2.6, yaw: 0.25, pitch: 0.55 } : DEF;
  return still(() => [floor(3.2, 2), vs.map((v, i) => D(v)(xs[i], on(i) ? "hi" : "dim"))], cam);
}
// a BALANCE: a beam on a post, a pan at each end; which: left (heavier on the left: it is meant), light (the lighter
// meant), equal; weigh: settling
function scale(which = "heavy") {
  const draw = (tilt) => {
    const c = [0, 0.75, 0], half = 0.6, d = [Math.cos(tilt), Math.sin(tilt), 0], L0 = add(c, mul(d, -half)), R0 = add(c, mul(d, half)), out = [floor(3, 1.6)];
    out.push(shade([0, 0, 0], 0.25, 0.18, 0, 0.18), block([0, 0.02, 0], [0.4, 0.04, 0.3], "wood"), block([0, 0.38, 0], [0.05, 0.72, 0.05], "wood"), block(c, [1.3, 0.03, 0.04], "wood", { axes: [d, [-Math.sin(tilt), Math.cos(tilt), 0], Z] }));
    for (const [p, s, lit] of [[L0, which === "equal" ? 0.2 : 0.3, which === "heavy" || which === "equal" || which === "weigh"], [R0, which === "equal" ? 0.2 : 0.12, which === "light" || which === "equal"]]) {
      const pan = add(p, [0, -0.3, 0]);
      out.push(limb(p, add(pan, [-0.15, 0, 0]), 0.006, "ink"), limb(p, add(pan, [0.15, 0, 0]), 0.006, "ink"), block(pan, [0.38, 0.02, 0.3], "mute"), block(add(pan, [0, 0.01 + s / 2, 0]), [s, s, s], lit ? "hi" : "dim"));
    }
    return out;
  };
  const T = which === "equal" ? 0 : 0.4;
  if (which === "weigh") return moving(3, (t) => draw(t < 0.15 ? 0 : T * (1 - Math.exp(-(t - 0.15) * 6) * Math.cos((t - 0.15) * 22))), { at: [0, 0.5, 0], span: 2.4, pitch: 0.2 });
  return still(() => draw(T), { at: [0, 0.5, 0], span: 2.4, pitch: 0.2 });
}
// a CHART of six bars: up, down, same, max, min, avg (a line at the mean), wave; grow / shrink: moving
function bars(kind) {
  const H = { up: [0.2, 0.32, 0.45, 0.58, 0.72, 0.86], down: [0.86, 0.72, 0.58, 0.45, 0.32, 0.2], same: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    max: [0.35, 0.55, 0.4, 0.9, 0.5, 0.3], min: [0.6, 0.45, 0.75, 0.12, 0.5, 0.65], avg: [0.35, 0.7, 0.45, 0.8, 0.3, 0.6], wave: [0.3, 0.75, 0.25, 0.8, 0.35, 0.7] };
  const hs = H[kind] ?? (kind === "grow" || kind === "shrink" ? H.up : null); if (!hs) return null;
  const x = (i) => (i - 2.5) * 0.3, mx = Math.max(...hs), mn = Math.min(...hs);
  const col = (h) => kind === "max" ? (h === mx ? "hi" : "dim") : kind === "min" ? (h === mn ? "hi" : "dim") : kind === "avg" ? "dim" : "hi";
  const draw = (k = 1) => [floor(2.8, 1.4), hs.map((h, i) => crate(x(i), 0, [0.2, Math.max(0.01, h * k), 0.2], col(h))),
    kind === "avg" ? block([0, hs.reduce((a, b) => a + b) / 6, 0], [1.85, 0.025, 0.24], "hi") : []];
  if (kind === "grow") return moving(3, (t) => draw(keys(t, [[0.1, 0.05], [0.8, 1]])), { at: [0, 0.4, 0], span: 2.4, pitch: 0.3 });
  if (kind === "shrink") return moving(3, (t) => draw(keys(t, [[0.1, 1], [0.8, 0.05]])), { at: [0, 0.4, 0], span: 2.4, pitch: 0.3 });
  return still(() => draw(), { at: [0, 0.4, 0], span: 2.4, pitch: 0.3 });
}
// PERCENT: a bar of a hundred cells, k lit, "k %"
function percent(v) {
  const k = num(v); if (k == null) return null;
  return still(() => [floor(3, 2), Array.from({ length: 100 }, (_, i) => block([(i % 10 - 4.5) * 0.12, 0.02, (Math.floor(i / 10) - 4.5) * 0.12], [0.1, 0.04, 0.1], i < k ? "hi" : "tile")), text(`${k} %`, [0, 0.05, -0.8], 0.24)], { at: [0, 0, -0.1], span: 2.4, yaw: 0.1, pitch: 0.75 });
}

// ---- SHAPES, the parts of a thing, its states ----------------------------------------------------------------------
const poly = (n, r, a0 = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [Math.cos(a0 + i / n * TAU) * r, Math.sin(a0 + i / n * TAU) * r]);
const FLAT = {
  circle: () => flat(circlePts(0, 0, 0.5)), square: () => flat(poly(4, 0.6, Math.PI / 4)), triangle: () => flat(poly(3, 0.6).map(([x, z]) => [x, z + 0.1])),
  rectangle: () => flat([[-0.75, -0.35], [0.75, -0.35], [0.75, 0.35], [-0.75, 0.35]]), oval: () => flat(circlePts(0, 0, 0.5).map(([x, z]) => [x * 1.5, z * 0.8])),
  hexagon: () => flat(poly(6, 0.55)), star: () => flat(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.25 : 0.6, a = -Math.PI / 2 + i / 10 * TAU; return [Math.cos(a) * r, Math.sin(a) * r]; })),
  cross: () => [flat([[-0.6, -0.14], [0.6, -0.14], [0.6, 0.14], [-0.6, 0.14]]), flat([[-0.14, -0.6], [0.14, -0.6], [0.14, 0.6], [-0.14, 0.6]], "hi", 0.014)],
  ring: () => [flat(circlePts(0, 0, 0.55)), flat(circlePts(0, 0, 0.33), "floor", 0.016)],
  line: () => stroke([[-0.8, 0.1], [0.8, -0.1]]), dot: () => flat(circlePts(0, 0, 0.08)),
  curve: () => stroke(Array.from({ length: 24 }, (_, i) => { const u = i / 23; return [-0.8 + 1.6 * u, -0.35 * Math.sin(u * Math.PI)]; })),
  arc: () => stroke(circlePts(0, 0.3, 0.6, 24, Math.PI, TAU)), wave: () => stroke(Array.from({ length: 40 }, (_, i) => { const u = i / 39; return [-0.85 + 1.7 * u, 0.2 * Math.sin(u * TAU * 2)]; })),
  spiral: () => stroke(Array.from({ length: 80 }, (_, i) => { const a = i / 79 * TAU * 2.5, r = 0.05 + 0.5 * i / 79; return [Math.cos(a) * r, Math.sin(a) * r]; }), 0.025),
  zigzag: () => stroke(Array.from({ length: 7 }, (_, i) => [-0.75 + i * 0.25, i % 2 ? -0.2 : 0.2])), angle: () => stroke([[0.6, -0.45], [-0.5, 0.35], [0.7, 0.35]]),
  stripes: () => [0, 1, 2, 3].map((i) => flat([[-0.7, -0.4 + i * 0.24], [0.7, -0.4 + i * 0.24], [0.7, -0.29 + i * 0.24], [-0.7, -0.29 + i * 0.24]])),
  frame: () => [flat(poly(4, 0.65, Math.PI / 4)), flat(poly(4, 0.45, Math.PI / 4), "floor", 0.016)],
  grid: () => [-2, -1, 0, 1, 2].flatMap((i) => [...stroke([[i * 0.2, -0.45], [i * 0.2, 0.45]], 0.015), ...stroke([[-0.45, i * 0.2], [0.45, i * 0.2]], 0.015)]),
  pattern: () => Array.from({ length: 25 }, (_, i) => flat(poly(i % 2 ? 4 : 3, 0.07).map(([x, z]) => [x + (i % 5 - 2) * 0.24, z + (Math.floor(i / 5) - 2) * 0.24]), i % 2 ? "hi" : "ball")),
};
const SOLID = {
  cube: () => crate(0, 0, [0.55, 0.55, 0.55], "hi"), sphere: () => ball([0, 0.3, 0], 0.3, "hi"), cylinder: () => cylinder([0, 0, 0], 0.25, 0.6),
  cone: () => cone([0, 0, 0], 0.3, 0.7), pyramid: () => pyramid([0, 0, 0], 0.6, 0.55), column: () => cylinder([0, 0, 0], 0.12, 0.8),
  block: () => crate(0, 0, [0.8, 0.35, 0.45], "hi"), slab: () => crate(0, 0, [0.9, 0.08, 0.6], "hi"),
  hemisphere: () => hemisphere(0.34), prism: () => prism(0.55, 0.6, 0.5),
};
// a HEMISPHERE on its flat side (faces between rings, each turned out from the middle) and a triangular PRISM lying
// along x
function hemisphere(r, n = 20, m = 6, col = "hi") {
  const P = (i, j) => { const a = i / n * TAU, b = j / m * Math.PI / 2; return [Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r]; };
  const out = [shade([0, 0, 0], r * 1.1, r * 1.1, 0, 0.2)];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const p = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
    out.push({ k: "face", n: unit(mul(add(add(p[0], p[1]), add(p[2], p[3])), 0.25)), col, p });
  }
  return out;
}
function prism(l, w, h, col = "hi") {   // (its triangles toward the onlooker, lying along z)
  const z = l / 2, x = w / 2, tri = (sz) => [[-x, 0, sz], [x, 0, sz], [0, h, sz]];
  const [a, b] = [tri(-z), tri(z)], side = (i, k) => [a[i], b[i], b[k], a[k]];
  const nOf = (q) => unit(sub(mul(add(add(q[0], q[1]), add(q[2], q[3])), 0.25), [0, h / 3, 0]));
  return [shade([0, 0, 0], w * 0.6, l * 0.6, 0, 0.2), { k: "face", n: Z.map((v) => -v), col, p: a }, { k: "face", n: Z, col, p: b },
    ...[[0, 2], [1, 2]].map(([i, k]) => { const q = side(i, k); return { k: "face", n: nOf(q), col, p: q }; })];
}
function shape(name) {
  if (FLAT[name]) return still(() => [floor(2.4, 2), FLAT[name]()], { at: [0, 0, 0], span: 2.2, yaw: 0.15, pitch: 0.95 });
  if (SOLID[name]) return still(() => [floor(), SOLID[name]()], { at: [0, name === "column" ? 0.42 : 0.35, 0], span: name === "column" ? 2.2 : 2 });
  return null;
}
// THE SOLIDS together on one floor (`solids cone`, `solids all`): the one meant in its colour, rising a little and
// back; the others grey -- one scene for all the bodies, as the flat shapes are one board (pictboards.js shapes)
const SOLID_AT = { column: [-1.8, 0, -0.55], cylinder: [-0.9, 0, -0.55], cube: [0, 0, -0.55], cone: [0.9, 0, -0.55], pyramid: [1.8, 0, -0.55],
  hemisphere: [-1.6, 0, 0.55], sphere: [-0.7, 0, 0.55], prism: [0.2, 0, 0.55], block: [1.15, 0, 0.6], slab: [2.1, 0, 0.6] };
function solids(name) {
  if (name !== "all" && !SOLID[name]) return null;
  const grey = (it) => Array.isArray(it) ? it.map(grey) : it.col === "#000000" ? it : { ...it, col: "dim" };   // (a shadow stays one)
  return moving(2.4, (t) => [floor(5.4, 2.6, [0.25, 0, 0]), Object.entries(SOLID_AT).map(([k, at]) => {
    const it = moved(SOLID[k](), at);
    if (name === "all") return it;
    return k === name ? moved(it, [0, 0.1 * (0.5 - 0.5 * Math.cos(t * TAU)), 0]) : grey(it);
  })], { at: [0.25, 0.2, 0.05], span: 5.4, pitch: 0.62, yaw: 0.08 }, { still: 0.5 });
}
// a PIECE of a thing: lit on a box (edge, corner, side, top, bottom, inside, centre), a bar (start, middle, end), a stack
// (layer), a grid (row, column), two boxes (gap), a slab (hole, crack), a cone (tip)
function piece(name) {
  const S = 0.5, h = S / 2, c = [0, h, 0], cube = (o) => block(c, [S, S, S], "box", o), out = [floor()];
  switch (name) {
    case "edge": out.push(cube(), { ...limb([-h, S, h], [h, S, h], 0.03, "hi"), over: 1 }); break;
    case "corner": out.push(cube(), { k: "ball", c: [h, S, h], r: 0.05, col: "hi", over: 1 }); break;
    case "side": out.push(cube(), { k: "face", n: X, col: "hi", over: 0.1, p: [[h + 0.002, 0, -h], [h + 0.002, S, -h], [h + 0.002, S, h], [h + 0.002, 0, h]] }); break;
    case "top": out.push(cube(), { k: "face", n: Y, col: "hi", over: 0.1, p: [[-h, S + 0.002, -h], [h, S + 0.002, -h], [h, S + 0.002, h], [-h, S + 0.002, h]] }); break;
    case "bottom": out.push(block([0, 0.002, 0], [S, 0.004, S], "hi"), cube({ glass: true })); break;
    case "inside": out.push(block([0, 0.15, 0], [S * 0.92, 0.3, S * 0.92], "hi", { glass: true }).map((f) => ({ ...f, a: 0.6 })), cube({ glass: true, open: true })); break;
    case "centre": out.push(flat(poly(4, 0.6, Math.PI / 4), "tile", 0.01), flat(circlePts(0, 0, 0.07), "ball", 0.015), stroke([[-0.3, -0.3], [0.3, 0.3]], 0.006, "dim", 0.013), stroke([[-0.3, 0.3], [0.3, -0.3]], 0.006, "dim", 0.013)); break;
    case "start": case "middle": case "end": {
      const x0 = { start: -0.7, middle: 0, end: 0.7 }[name];
      out.push(crate(0, 0, [1.6, 0.12, 0.15], "dim"), block([x0, 0.065, 0], [0.22, 0.13, 0.16], "hi")); break;
    }
    case "layer": for (let i = 0; i < 4; i++) out.push(block([0, 0.06 + i * 0.12, 0], [0.7, 0.11, 0.5], i === 2 ? "hi" : "dim")); break;
    case "row": case "column": return still(() => [floor(), Array.from({ length: 16 }, (_, i) => { const a = i % 4, b = Math.floor(i / 4), on = name === "row" ? b === 1 : a === 2; return ball([(a - 1.5) * 0.25, 0.09, (b - 1.5) * 0.25], 0.09, on ? "ball" : "dim"); })], HIGH);
    case "gap": out.push(crate(-0.4, 0, [0.45, 0.4, 0.4], "dim"), crate(0.4, 0, [0.45, 0.4, 0.4], "dim"), block([0, 0.004, 0], [0.32, 0.008, 0.4], "hi")); break;
    case "hole": return still(() => [floor(), block([0, 0.04, 0], [1, 0.08, 0.7], "box"), flat(circlePts(0, 0, 0.17), "ink", 0.082)], HIGH);
    case "crack": return still(() => [floor(), block([0, 0.04, 0], [1, 0.08, 0.7], "box"), stroke([[-0.45, -0.3], [-0.2, -0.05], [-0.25, 0.08], [0.1, 0.12], [0.2, 0.3]], 0.022, "ink", 0.083)], HIGH);
    case "tip": out.push(cone([0, 0, 0], 0.3, 0.75, "box"), { k: "ball", c: [0, 0.75, 0], r: 0.05, col: "hi", over: 1 }); break;
    default: return null;
  }
  return still(() => out, { at: [0, 0.3, 0], span: 2 });
}
// STATES of a thing: open / closed, broken / whole, upright, lying, tilted, upside, parallel, crossing, steep / gentle,
// smooth / rough, hollow / solid, stable / unstable, sharp / blunt, bent / straight, loose / tight
function lidded(open) {   // (a box and its lid, hinged at the back edge, `open` 0..1)
  const S = 0.5, h = S / 2, a = open * 1.9, hinge = [0, S, -h], d = [0, Math.sin(a), Math.cos(a)], u = [0, Math.cos(a), -Math.sin(a)];
  return [crate(0, 0, [S, S, S], "box", { open: true }), block([0, 0.01, 0], [S * 0.9, 0.02, S * 0.9], "ink"), box(add(add(hinge, mul(d, h)), mul(u, 0.015)), [h + 0.01, 0.015, h], "wood", { axes: [X, u, d] })];
}
function state(name) {
  const box1 = (col = "hi") => crate(0, 0, [0.5, 0.5, 0.5], col);
  switch (name) {
    case "open": return still(() => [floor(), lidded(1)], { at: [0, 0.4, 0], span: 2.4, pitch: 0.45 });
    case "closed": return still(() => [floor(), lidded(0)], { ...DEF, pitch: 0.55 });
    case "opening": return moving(2.6, (t) => [floor(), lidded(keys(t, [[0.15, 0], [0.6, 1]]))], { at: [0, 0.4, 0], span: 2.4, pitch: 0.45 });
    case "closing": return moving(2.6, (t) => [floor(), lidded(keys(t, [[0.15, 1], [0.6, 0]]))], { at: [0, 0.4, 0], span: 2.4, pitch: 0.45 });
    case "whole": return still(() => [floor(), box1("box")], DEF);
    case "broken": return still(() => [floor(), pieces(1)], DEF);
    case "breaking": return moving(2.6, (t) => [floor(), pieces(keys(t, [[0.3, 0], [0.55, 1, OUT]]))], DEF);
    case "upright": return still(() => [floor(), crate(0, 0, [0.25, 0.8, 0.25], "hi")], { ...DEF, at: [0, 0.4, 0] });
    case "lying": return still(() => [floor(), crate(0, 0, [0.8, 0.25, 0.25], "hi")], DEF);
    case "tilted": return still(() => [floor(), tilted(0.35)], { ...DEF, at: [0, 0.4, 0] });
    case "upside": return still(() => [floor(), moved(pyramid([0, 0, 0], 0.45, 0.5, "dim"), [-0.45, 0, 0]), pyramidDown()], { ...DEF, at: [0, 0.3, 0] });
    case "parallel": return still(() => [floor(2.4, 2), stroke([[-0.8, -0.25], [0.8, -0.25]]), stroke([[-0.8, 0.25], [0.8, 0.25]])], HIGH);
    case "crossing": return still(() => [floor(2.4, 2), stroke([[-0.7, -0.5], [0.7, 0.5]]), stroke([[-0.7, 0.5], [0.7, -0.5]], 0.035, "ball")], HIGH);
    case "perpendicular": return still(() => [floor(2.4, 2), stroke([[-0.8, 0.3], [0.8, 0.3]]), stroke([[0, 0.3], [0, -0.6]], 0.035, "ball"), flat([[0, 0.3], [0.15, 0.3], [0.15, 0.15], [0, 0.15]], "ink", 0.014)], HIGH);
    case "vertical": return still(() => [floor(), cylinder([0, 0, 0], 0.05, 0.95)], { ...DEF, at: [0, 0.45, 0] });
    case "horizontal": return still(() => [floor(), limb([-0.6, 0.35, 0], [0.6, 0.35, 0], 0.05, "hi"), limb([-0.6, 0, 0], [-0.6, 0.33, 0], 0.012, "dim"), limb([0.6, 0, 0], [0.6, 0.33, 0], 0.012, "dim")], DEF);
    case "diagonal": return still(() => [floor(), limb([-0.5, 0.02, 0], [0.5, 0.85, 0], 0.05, "hi")], { ...DEF, at: [0, 0.4, 0] });
    case "steep": return still(() => [floor(), ramp(-0.35, 0.6, 0.8), ball([-0.15, 0.3, 0], 0.08, "ball", 0.2)], { ...DEF, at: [0, 0.35, 0] });
    case "gentle": return still(() => [floor(), ramp(-0.8, 1.6, 0.3)], DEF);
    case "smooth": return still(() => [floor(), block([0, 0.05, 0], [1.1, 0.1, 0.7], "hi")], DEF);
    case "rough": return still(() => [floor(), block([0, 0.05, 0], [1.1, 0.1, 0.7], "hi"), Array.from({ length: 40 }, (_, i) => ({ k: "ball", c: [((i * 37) % 100) / 100 - 0.5, 0.1, ((i * 61) % 100) / 150 - 0.33], r: 0.03 + (i % 3) * 0.01, col: "hi" }))], DEF);
    case "hollow": return still(() => [floor(), crate(0, 0, [0.55, 0.45, 0.55], "hi", { open: true }), block([0, 0.01, 0], [0.5, 0.02, 0.5], "ink")], { ...DEF, pitch: 0.6 });
    case "solid": return still(() => [floor(), crate(0, 0, [0.55, 0.45, 0.55], "hi")], { ...DEF, pitch: 0.6 });
    case "stable": return still(() => [floor(), crate(0, 0, [0.7, 0.2, 0.5], "dim"), crate(0, 0, [0.5, 0.2, 0.4], "dim", {}, 0.2), crate(0, 0, [0.3, 0.2, 0.3], "hi", {}, 0.4)], { ...DEF, at: [0, 0.35, 0] });
    case "unstable": return moving(2, (t) => [floor(), crate(0, 0, [0.12, 0.4, 0.12], "dim"), tilted(0.12 * Math.sin(t * TAU), [0, 0.4, 0], [0.7, 0.08, 0.3])], { ...DEF, at: [0, 0.4, 0] });
    case "sharp": return still(() => [floor(), wedge(0)], { ...DEF, yaw: 0.15, pitch: 0.2 });
    case "blunt": return still(() => [floor(), wedge(0.2)], { ...DEF, yaw: 0.15, pitch: 0.2 });
    case "bent": return still(() => [floor(2.4, 2), stroke([[-0.7, 0.3], [-0.1, 0.3], [0.5, -0.4]], 0.045)], HIGH);
    case "straight": return still(() => [floor(2.4, 2), stroke([[-0.8, 0], [0.8, 0]], 0.045)], HIGH);
    case "round": return still(() => [floor(), ball([0, 0.3, 0], 0.3, "hi")], { ...DEF, at: [0, 0.3, 0] });
    case "flat": return still(() => [floor(), crate(0, 0, [1, 0.05, 0.7], "hi")], DEF);
    case "pointed": return still(() => [floor(), cone([0, 0, 0], 0.22, 0.8)], { ...DEF, at: [0, 0.4, 0] });
    case "square": return still(() => [floor(), crate(0, 0, [0.5, 0.5, 0.5], "hi")], DEF);
    default: return null;
  }
}
function tilted(a, at = [0, 0, 0], size = [0.25, 0.8, 0.25]) {
  const ax = [Math.cos(a), -Math.sin(a), 0], ay = [Math.sin(a), Math.cos(a), 0];
  return [shade(at, 0.25, 0.2, at[1], 0.15), box(add(at, add(mul(ax, 0), mul(ay, size[1] / 2))), size.map((v) => v / 2), "hi", { axes: [ax, ay, Z] })];
}
function pyramidDown() {   // (a pyramid on its tip, the base up)
  const s = 0.45, h = 0.5, x = 0.45, q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * s / 2, h, b * s / 2]), tip = [x, 0, 0];
  return [shade([x, 0, 0], 0.12, 0.12, 0, 0.2), q.map((A, i) => { const B = q[(i + 1) % 4], m = mul(add(A, B), 0.5); return { k: "face", n: unit(add(mul(sub(m, [x, h, 0]), h), [0, -s / 4, 0])), col: "hi", p: [A, B, tip] }; }),
    { k: "face", n: Y, col: "hi", p: [...q].reverse() }];
}
function wedge(tip) {
  const w = 0.8, d = 0.4, h = 0.35, A = [-w / 2, 0, -d / 2], B2 = [w / 2, 0, -d / 2], C = [-w / 2, h, -d / 2], A2 = [-w / 2, 0, d / 2], B3 = [w / 2, 0, d / 2], C2 = [-w / 2, h, d / 2];
  const T = [w / 2, tip, -d / 2], T2 = [w / 2, tip, d / 2];
  return [shade([0, 0, 0], 0.45, 0.25, 0, 0.15), { k: "face", n: Z, col: "hi", p: [A2, B3, T2, C2] }, { k: "face", n: mul(Z, -1), col: "hi", p: [A, C, T, B2] },
    { k: "face", n: unit([h - tip, w, 0]), col: "hi", p: [C, C2, T2, T] }, { k: "face", n: mul(X, -1), col: "hi", p: [A, A2, C2, C] }, { k: "face", n: X, col: "hi", p: [B2, T, T2, B3] }];
}
function pieces(u) {   // (a box of four parts, two by two: broken, the upper fall and all fly apart -- `u` 0 whole .. 1 apart)
  const out = [], s = 0.25;
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const up = b > 0, c = [a * (s / 2 + u * 0.22 * (up ? 2 : 1)), s / 2 + (up ? s * (1 - u) : 0), (up ? 0.1 : -0.1) * u * 1.5], r = u * a * (up ? 0.9 : 0.3);
    const ax = [Math.cos(r), Math.sin(r), 0], ay = [-Math.sin(r), Math.cos(r), 0];
    out.push(shade([c[0], 0, c[2]], 0.17, 0.27, 0, 0.12), box(c, [s / 2, s / 2, s], "box", { axes: [ax, ay, Z] }));
  }
  return out;
}

// ---- MOTION: what balls and boxes do (a loop each) -----------------------------------------------------------------
const r0 = 0.12, onFloor = (x, z = 0, r = r0, col = "ball", a) => a == null ? ball([x, r, z], r, col) : { k: "ball", c: [x, r, z], r, col, a };
const fade = (c, r, a, col = "ball") => a > 0.02 ? [shade(c, r, r, 0, 0.2 * a), { k: "ball", c, r, col, a }] : [];
// a box turned `a` about the vertical, a red mark on one face to see it turn
function turned(a, c = [0, 0.25, 0], s = 0.5) {
  const ax = [Math.cos(a), 0, -Math.sin(a)], az = [Math.sin(a), 0, Math.cos(a)];
  return [shade([c[0], 0, c[2]], 0.33, 0.33, 0, 0.2), box(c, [s / 2, s / 2, s / 2], "box", { axes: [ax, Y, az] }),
    { k: "ball", c: add(c, mul(az, s / 2 + 0.01)), r: 0.07, col: "ball", over: 0.02 }];
}
const MOVES = {
  forward: () => moving(2.6, (t) => [floor(4, 1.8), onFloor(keys(t, [[0.1, -1.2], [0.85, 1.2, LIN]])), arrow(-1, 1.1, 0.35)], WIDE),
  back: () => moving(2.6, (t) => [floor(4, 1.8), onFloor(keys(t, [[0.1, 1.2], [0.85, -1.2, LIN]])), arrow(1, -1.1, 0.35)], WIDE),
  return: () => moving(3.4, (t) => [floor(4, 1.8), crate(-1.1, 0, [0.3, 0.3, 0.3], "dim"), onFloor(keys(t, [[0.08, -0.8], [0.45, 1.1], [0.55, 1.1], [0.92, -0.8]])), arrow(-0.7, 1.0, 0.33), arrow(1.0, -0.7, 0.48)], WIDE),
  turn: () => moving(3, (t) => [floor(), turned(keys(t, [[0.2, 0], [0.6, Math.PI / 2]]))], { ...DEF, pitch: 0.5 }),
  spin: () => moving(2, (t) => [floor(), turned(t * TAU)], { ...DEF, pitch: 0.5 }),
  slide: () => moving(2.6, (t) => { const x = keys(t, [[0.1, -0.9], [0.8, 0.9, OUT]]); return [floor(4, 1.8), crate(x, 0, [0.4, 0.4, 0.4], "hi"), arrow(-0.9, 1.0, 0.4)]; }, WIDE),
  roll: () => moving(2.6, (t) => [floor(4, 1.8), onFloor(keys(t, [[0.1, -1.2], [0.85, 1.2, OUT]]), 0, 0.15), arrow(-1, 1.1, 0.4)], WIDE),
  bounce: () => moving(1.6, (t) => { const y = r0 + 0.8 * Math.sin(Math.PI * t) ** 1.2; return [floor(), shade([0, 0, 0], r0 * (1.2 - y * 0.5), r0, 0, 0.25 - y * 0.15), { k: "ball", c: [0, y, 0], r: r0, col: "ball" }]; }, { ...DEF, at: [0, 0.45, 0] }),
  swing: () => moving(2.4, (t) => { const a = 0.7 * Math.cos(t * TAU), top = [0, 1.05, 0], b = add(top, [Math.sin(a) * 0.8, -Math.cos(a) * 0.8, 0]);
    return [floor(), block([0, 1.07, 0], [0.5, 0.04, 0.1], "wood"), limb(top, b, 0.008, "ink"), shade([b[0], 0, 0], 0.1, 0.08, 0, 0.15), { k: "ball", c: b, r: r0, col: "ball" }]; }, { ...DEF, at: [0, 0.6, 0], span: 2.4 }),
  shake: () => moving(1.2, (t) => [floor(), crate(0.05 * Math.sin(t * TAU * 6), 0, [0.5, 0.5, 0.5], "hi"), [-1, 1].map((s) => limb([s * 0.4, 0.15, 0.3], [s * 0.4, 0.35, 0.3], 0.012, "mute"))], DEF),
  rise: () => moving(3, (t) => { const y = keys(t, [[0.1, r0], [0.85, 1.0]]); return [floor(), shade([0, 0, 0], 0.1, 0.1, 0, 0.22 - y * 0.15), { k: "ball", c: [0, y, 0], r: r0, col: "ball" }, limb([0.3, 0.3, 0], [0.3, 0.8, 0], 0.012, "hi"), limb([0.3, 0.8, 0], [0.24, 0.7, 0], 0.012, "hi"), limb([0.3, 0.8, 0], [0.36, 0.7, 0], 0.012, "hi")]; }, { ...DEF, at: [0, 0.55, 0] }),
  sink: () => moving(3.2, (t) => [floor(), { k: "ball", c: [0, keys(t, [[0.1, 0.78], [0.25, 0.6, IN], [0.85, 0.11]]), 0], r: 0.09, col: "ball" }, tank(0, 0, [0.6, 0.7, 0.5], 0.85)], { at: [0, 0.45, 0], span: 2 }),
  float: () => moving(2.4, (t) => [floor(), { k: "ball", c: [0.1 * Math.sin(t * TAU), 0.6 + 0.025 * Math.sin(t * TAU * 2), 0], r: 0.1, col: "ball" }, tank(0, 0, [0.6, 0.7, 0.5], 0.85)], { at: [0, 0.45, 0], span: 2 }),
  grow: () => moving(3, (t) => { const r = keys(t, [[0.1, 0.05], [0.8, 0.32]]); return [floor(), ball([0, r, 0], r)]; }, { ...DEF, at: [0, 0.3, 0], span: 2 }),
  shrink: () => moving(3, (t) => { const r = keys(t, [[0.1, 0.32], [0.8, 0.05]]); return [floor(), ball([0, r, 0], r)]; }, { ...DEF, at: [0, 0.3, 0], span: 2 }),
  change: () => moving(3.2, (t) => { const u = keys(t, [[0.25, 0], [0.7, 1]]), s = 0.45 * (1 - u); return [floor(), s > 0.01 ? crate(0, 0, [s, s, s], "hi") : [], u > 0.02 ? ball([0, 0.22 * u, 0], 0.22 * u) : []]; }, DEF),
  appear: () => moving(3, (t) => [floor(), crate(-0.5, 0, [0.35, 0.35, 0.35], "dim"), fade([0.3, 0.15, 0], 0.15, keys(t, [[0.2, 0], [0.6, 1]]))], DEF),
  disappear: () => moving(3, (t) => [floor(), crate(-0.5, 0, [0.35, 0.35, 0.35], "dim"), fade([0.3, 0.15, 0], 0.15, keys(t, [[0.2, 1], [0.6, 0]]))], DEF),
  cover: () => moving(3, (t) => { const y = keys(t, [[0.2, 0.7], [0.6, 0]]); return [floor(), ball([0, 0.1, 0], 0.1), crate(0, 0, [0.4, 0.35, 0.4], "hi", {}, y)]; }, { ...DEF, at: [0, 0.4, 0] }),
  uncover: () => moving(3, (t) => { const y = keys(t, [[0.2, 0], [0.6, 0.7]]); return [floor(), ball([0, 0.1, 0], 0.1), crate(0, 0, [0.4, 0.35, 0.4], "hi", {}, y)]; }, { ...DEF, at: [0, 0.4, 0] }),
  hide: () => moving(3, (t) => [floor(), onFloor(keys(t, [[0.15, 0.8], [0.6, 0]]), keys(t, [[0.15, 0.3], [0.6, -0.45]])), crate(0, -0.05, [0.5, 0.45, 0.4], "hi")], DEF),
  stop: () => moving(2.8, (t) => [floor(4, 1.8), crate(0.9, 0, [0.1, 0.5, 0.6], "ink"), onFloor(keys(t, [[0.1, -1.3], [0.55, 0.65, OUT]]))], WIDE),
  start: () => moving(2.8, (t) => [floor(4, 1.8), onFloor(keys(t, [[0.4, -1.1], [0.9, 1.2, IN]])), arrow(-1.1, 0, 0.35)], WIDE),
  continue: () => moving(2.6, (t) => [floor(4, 1.8), onFloor(-1.4 + ((t * 1.1) % 1) * 2.8), arrow(-1.2, 0.2, 0.35), arrow(0.3, 0.8, 0.35), arrow(0.9, 1.3, 0.35)], WIDE),
  repeat: () => moving(3, (t) => { const k = Math.floor(t * 3), u = (t * 3) % 1, y = r0 + 0.6 * Math.sin(Math.PI * u); return [floor(), { k: "ball", c: [0, y, 0], r: r0, col: "ball" }, shade([0, 0, 0], 0.1, 0.1, 0, 0.2),
    [1, 2, 3].map((n, i) => text(n, [-0.6 + i * 0.6, 0.95, 0], 0.22, i <= k ? "hi" : "dim"))]; }, { ...DEF, at: [0, 0.5, 0] }),
  fast: () => moving(1, (t) => { const x = -1.4 + 2.8 * t; return [floor(4, 1.8), [0.12, 0.24, 0.36, 0.48].map((d, i) => ({ k: "ball", c: [x - d, r0, 0], r: r0, col: "ball", a: 0.4 - i * 0.09 })), onFloor(x)]; }, WIDE),
  slow: () => moving(6, (t) => [floor(4, 1.8), onFloor(-1.2 + 2.4 * t)], WIDE),
  sudden: () => moving(2.6, (t) => [floor(4, 1.8), onFloor(t < 0.5 ? -0.8 : keys(t, [[0.5, -0.8], [0.56, 0.9, OUT]]))], WIDE),
  gradual: () => moving(3.6, (t) => { const k = Math.min(4, Math.floor(t * 5)); return [floor(3, 1.8), [0, 1, 2, 3, 4].map((i) => crate(-0.8 + i * 0.4, 0, [0.4, 0.1 + i * 0.12, 0.4], "dim")), ball([-0.8 + k * 0.4, 0.1 + k * 0.12 + 0.09, 0], 0.09, "ball", 0.1 + k * 0.12)]; }, { ...DEF, at: [0, 0.4, 0], span: 2.6 }),
  descend: () => moving(3.6, (t) => { const k = 4 - Math.min(4, Math.floor(t * 5)); return [floor(3, 1.8), [0, 1, 2, 3, 4].map((i) => crate(-0.8 + i * 0.4, 0, [0.4, 0.1 + i * 0.12, 0.4], "dim")), ball([-0.8 + k * 0.4, 0.1 + k * 0.12 + 0.09, 0], 0.09, "ball", 0.1 + k * 0.12)]; }, { ...DEF, at: [0, 0.4, 0], span: 2.6 }),
  cross: () => moving(2.6, (t) => [floor(3, 2.2), block([0, 0.004, 0], [0.12, 0.008, 2], "hi"), onFloor(keys(t, [[0.1, -1], [0.85, 1, LIN]]))], WIDE),
  pass: () => moving(2.6, (t) => [floor(4, 1.8), crate(0, -0.25, [0.4, 0.4, 0.4], "dim"), onFloor(keys(t, [[0.1, -1.3], [0.9, 1.3, LIN]]), 0.2)], WIDE),
  enter: () => moving(2.6, (t) => [floor(), ball(hop([-0.8, r0, 0.05], [0, r0, 0], keys(t, [[0.2, 0], [0.6, 1, LIN]]), 0.55), r0), crate(0, 0, [0.5, 0.42, 0.5], "glass", { glass: true, open: true })], DEF),
  approach: () => moving(3, (t) => [floor(4, 1.8), crate(0.9, 0, [0.4, 0.4, 0.4], "dim"), onFloor(keys(t, [[0.1, -1.3], [0.8, 0.45, OUT]]))], WIDE),
  follow: () => moving(3, (t) => { const x = keys(t, [[0.05, -1.2], [0.95, 1.4, LIN]]); return [floor(4, 1.8), onFloor(x, 0, r0, "dim"), onFloor(x - 0.45)]; }, WIDE),
  chase: () => moving(2.6, (t) => [floor(4, 1.8), onFloor(keys(t, [[0.05, -0.6], [0.95, 1.2, LIN]]), 0, r0, "dim"), onFloor(keys(t, [[0.05, -1.4], [0.95, 0.95, LIN]]))], WIDE),
  overtake: () => moving(3, (t) => [floor(4, 1.8), onFloor(keys(t, [[0.05, -0.6], [0.95, 0.6, LIN]]), -0.12, r0, "dim"), onFloor(keys(t, [[0.05, -1.4], [0.95, 1.4, LIN]]), 0.15)], WIDE),
  meet: () => moving(3, (t) => { const u = keys(t, [[0.1, 0], [0.7, 1, OUT]]); return [floor(4, 1.8), onFloor(-1.2 + u * (1.2 - r0)), onFloor(1.2 - u * (1.2 - r0), 0, r0, "blue")]; }, WIDE),
  separate: () => moving(3, (t) => { const u = keys(t, [[0.2, 0], [0.8, 1]]); return [floor(4, 1.8), onFloor(-r0 - u * 1.0), onFloor(r0 + u * 1.0, 0, r0, "blue")]; }, WIDE),
  join: () => moving(3, (t) => { const u = keys(t, [[0.15, 0], [0.65, 1, OUT]]); return [floor(), crate(-0.2 - (1 - u) * 0.5, 0, [0.4, 0.4, 0.4], "hi"), crate(0.2 + (1 - u) * 0.5, 0, [0.4, 0.4, 0.4], "box")]; }, DEF),
  connect: () => still(() => [floor(), crate(-0.45, 0, [0.35, 0.35, 0.35], "box"), crate(0.45, 0, [0.35, 0.35, 0.35], "box"), limb([-0.28, 0.2, 0], [0.28, 0.2, 0], 0.03, "hi")], DEF),
  split: () => moving(3, (t) => { const u = keys(t, [[0.25, 0], [0.7, 1]]); return [floor(), crate(-0.125 - u * 0.3, 0, [0.25, 0.45, 0.45], "hi"), crate(0.125 + u * 0.3, 0, [0.25, 0.45, 0.45], "hi")]; }, DEF),
  mix: () => moving(3.4, (t) => { const u = keys(t, [[0.15, 0], [0.75, 1]]), P = [[-0.7, -0.15], [-0.5, 0.15], [-0.3, -0.1], [0.3, 0.1], [0.5, -0.15], [0.7, 0.12]], Q = [[-0.6, 0], [-0.2, 0.15], [0.2, -0.05], [-0.4, -0.2], [0, 0.25], [0.45, -0.1]];
    return [floor(3, 1.8), P.map((p, i) => onFloor(mix(p[0], Q[(i * 4) % 6][0], u), mix(p[1], Q[(i * 4) % 6][1], u), 0.09, i < 3 ? "ball" : "blue"))]; }, { ...DEF, pitch: 0.55 }),
  swap: () => moving(3, (t) => { const u = keys(t, [[0.2, 0], [0.75, 1]]); return [floor(), ball(hop([-0.5, r0, 0], [0.5, r0, 0], u, 0.4), r0), ball(add(mix([0.5, r0, 0], [-0.5, r0, 0], u), [0, 0, -0.6 * Math.sin(Math.PI * u)]), r0, "blue")]; }, DEF),
  replace: () => moving(3.4, (t) => [floor(4, 1.8), crate(-0.6, 0, [0.3, 0.3, 0.3], "dim"), onFloor(keys(t, [[0.1, 0], [0.45, 1.5, IN]])), onFloor(keys(t, [[0.4, -1.6], [0.85, 0, OUT]]), 0, r0, "blue")], WIDE),
  add: () => moving(3, (t) => [floor(), balls(3, { x0: -0.25, per: 3 }), onFloor(keys(t, [[0.15, 1.2], [0.7, 0.19, OUT]]), 0, 0.085)], { ...DEF, span: 2.8 }),
  remove: () => moving(3, (t) => [floor(), balls(3, { x0: -0.25, per: 3 }), onFloor(keys(t, [[0.15, 0.19], [0.7, 1.2, IN]]), 0, 0.085, "blue")], { ...DEF, span: 2.8 }),
  gather: () => moving(3.2, (t) => { const u = keys(t, [[0.15, 0], [0.75, 1]]); return [floor(3, 2), Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU; return onFloor(Math.cos(a) * mix(0.9, i ? 0.2 : 0, u), Math.sin(a) * mix(0.6, i ? 0.2 : 0, u), 0.09); })]; }, { ...DEF, pitch: 0.6 }),
  spread: () => moving(3.2, (t) => { const u = keys(t, [[0.15, 0], [0.75, 1]]); return [floor(3, 2), Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU; return onFloor(Math.cos(a) * mix(i ? 0.2 : 0, 0.9, u), Math.sin(a) * mix(i ? 0.2 : 0, 0.6, u), 0.09); })]; }, { ...DEF, pitch: 0.6 }),
  sort: () => moving(3.4, (t) => { const u = keys(t, [[0.2, 0], [0.75, 1]]), sizes = [0.12, 0.05, 0.09, 0.07, 0.11], order = [1, 3, 2, 4, 0]; return [floor(3, 1.8), sizes.map((r, i) => { const k = order.indexOf(i); return onFloor(mix((i - 2) * 0.35, (k - 2) * 0.35, u), mix((i % 2 ? 0.15 : -0.15), 0, u), r); })]; }, DEF),
  stack: () => moving(3.6, (t) => [floor(), [0, 1, 2].map((i) => { const u = keys(t, [[0.1 + i * 0.25, 0], [0.3 + i * 0.25, 1]]); return crate(mix(-0.9 + i * 0.25, 0, u), mix(0.3, 0, u), [0.45 - i * 0.08, 0.2, 0.4 - i * 0.06], i === 2 ? "hi" : "box", {}, u * i * 0.2 + Math.sin(Math.PI * u) * 0.3); })], { ...DEF, at: [0, 0.35, 0] }),
  domino: () => moving(3.6, (t) => [floor(4, 1.8), onFloor(keys(t, [[0.05, -1.4], [0.3, -0.75, LIN]]), 0, 0.08),
    [0, 1, 2].map((i) => { const t0 = 0.3 + i * 0.12, th = keys(t, [[t0, 0], [t0 + 0.14, 1.25, IN]]), ax = [Math.cos(th), -Math.sin(th), 0], ay = [Math.sin(th), Math.cos(th), 0], pv = [-0.55 + i * 0.4 + 0.03, 0, 0];
      return [shade([pv[0] + 0.15 * Math.sin(th), 0, 0], 0.08 + 0.2 * th / 1.25, 0.15, 0, 0.15), box(add(add(pv, mul(ax, -0.03)), mul(ay, 0.25)), [0.03, 0.25, 0.15], i === 2 ? "hi" : "box", { axes: [ax, ay, Z] })]; })], { ...WIDE, at: [-0.2, 0.25, 0], span: 3 }),
  hit: () => moving(2.8, (t) => [floor(4, 1.8), onFloor(keys(t, [[0.1, -1.3], [0.45, 0.15 - r0, LIN], [0.7, -0.1, OUT]])), crate(keys(t, [[0.45, 0.35], [0.75, 0.9, OUT]]), 0, [0.4, 0.4, 0.4], "hi")], WIDE),
  wait: () => moving(4, (t) => { const up = keys(t, [[0.45, 0], [0.6, 1]]); return [floor(4, 1.8), block([0, 0.2, -0.35], [0.06, 0.4, 0.06], "ink"),
    box([0, 0.38, -0.35], [0.36, 0.02, 0.025], "ball", { axes: [[Math.cos(up * 1.4), Math.sin(up * 1.4), 0], [-Math.sin(up * 1.4), Math.cos(up * 1.4), 0], Z] }),
    onFloor(keys(t, [[0.05, -1.2], [0.25, -0.3, OUT], [0.6, -0.3], [0.95, 1.3, IN]]))]; }, WIDE),
};
function move(kind) { return MOVES[kind]?.() ?? null; }

// ---- PEOPLE: figures alone, together, in a crowd, in a queue, meeting, racing; the podium ----------------------------
const toward = -Math.PI / 2;                                    // (facing the onlooker)
const person = (x, z = 0, o = {}) => figure(grounded({ hips: [0, 0], knees: [0, 0], arms: [0.08, -0.08], elbows: [0.2, 0.2], face: toward, at: [x, 0, z], ...o }));
const PEOPLE = {
  alone: () => still(() => [floor(4, 2.2), person(-1.1, 0.2), [0.5, 0.9, 1.3].map((x, i) => tint(person(x, -0.2 + i * 0.1), "dim"))], { at: [0, 0.85, 0], span: 4, pitch: 0.2, yaw: 0.2 }),
  together: () => still(() => [floor(3, 2), [-0.35, 0, 0.35].map((x, i) => person(x, i === 1 ? -0.1 : 0.05, { arms: [0.5, -0.5] }))], { at: [0, 0.9, 0], span: 3.6, pitch: 0.2, yaw: 0.2 }),
  group: () => still(() => [floor(3.4, 2.2), [[-0.6, 0.2], [-0.2, -0.2], [0.2, 0.25], [0.55, -0.15], [0, 0.6]].map(([x, z]) => person(x, z))], { at: [0, 0.9, 0], span: 4.2, pitch: 0.3, yaw: 0.2 }),
  crowd: () => still(() => [floor(5, 3), Array.from({ length: 16 }, (_, i) => person((i % 5 - 2) * 0.45 + (Math.floor(i / 5) % 2) * 0.2, (Math.floor(i / 5) - 1.5) * 0.45))], { at: [0, 0.9, 0], span: 5, pitch: 0.35, yaw: 0.15 }),
  pair: () => still(() => [floor(3, 2), person(-0.25, 0, { arms: [0.08, -0.5] }), person(0.25, 0, { arms: [0.5, -0.08] })], { at: [0, 0.9, 0], span: 3.4, pitch: 0.2, yaw: 0.2 }),
  queue: () => still(() => [floor(4.4, 1.8), [0, 1, 2, 3].map((i) => figure(grounded({ ...{ hips: [0, 0], knees: [0, 0], arms: [0.05, -0.05], elbows: [0.2, 0.2] }, at: [0.9 - i * 0.55, 0, 0] }))), crate(1.45, 0, [0.4, 0.8, 0.6], "hi")], { at: [0.2, 0.85, 0], span: 4.2, pitch: 0.2, yaw: 0.35 }),
  meet: () => moving(3.6, (t) => { const u = keys(t, [[0.05, 0], [0.75, 1, LIN]]); return [floor(4.4, 1.8), figure(grounded({ ...gait(u * 3), at: [mix(-1.6, -0.3, u), 0, 0] })), figure(grounded({ ...gait(u * 3 + 0.5), face: Math.PI, at: [mix(1.6, 0.3, u), 0, 0] }))]; }, { at: [0, 0.85, 0], span: 4.2, pitch: 0.2, yaw: 0.35 }),
  follow: () => moving(3.6, (t) => [floor(4.4, 1.8), figure(grounded({ ...gait(t * 3), at: [mix(-1.2, 1.6, t), 0, 0] })), figure(grounded({ ...gait(t * 3 + 0.3), at: [mix(-2.0, 0.8, t), 0, 0] }))], { at: [0, 0.85, 0], span: 4.4, pitch: 0.2, yaw: 0.35 }),
  race: () => moving(2.4, (t) => [floor(4.4, 1.8), figure(grounded({ ...gait(t * 3, true), at: [mix(-1.6, 1.4, t), 0, -0.3] })), figure(grounded({ ...gait(t * 3 + 0.4, true), at: [mix(-1.9, 1.0, t), 0, 0.3] })), block([1.5, 0.004, 0], [0.08, 0.008, 1.2], "hi")], { at: [0, 0.85, 0], span: 4.4, pitch: 0.25, yaw: 0.35 }),
  point: () => still(() => [floor(3.4, 1.8), figure(grounded({ hips: [0, 0], knees: [0, 0], arms: [1.45, -0.05], elbows: [0.05, 0.15], at: [-0.7, 0, 0] })), ball([0.9, R, 0], R)], { at: [0, 0.8, 0], span: 3.6, pitch: 0.2, yaw: 0.35 }),
  look: () => still(() => [floor(3.4, 1.8), figure(grounded({ ...STAND, at: [-0.8, 0, 0] })), ball([0.9, R, 0], R), { k: "face", n: Z, col: "hi", two: true, a: 0.25, p: [[-0.68, 1.55, 0], [0.9, 0.35, 0], [0.9, 0.0, 0]] }], { at: [0, 0.8, 0], span: 3.6, pitch: 0.2, yaw: 0.35 }),
  wait: () => still(() => [floor(3.4, 1.8), figure(grounded({ ...STAND, arms: [-0.1, 0.1], elbows: [1.4, 1.4], at: [-0.3, 0, 0] })), moved(clock({ minute: 0.4, hour: 0.15 }).slice(1), [1.1, -0.1, -0.6])], { at: [0.35, 0.9, 0], span: 3.8, pitch: 0.15, yaw: 0.2 }),
};
function people(kind) { return PEOPLE[kind]?.() ?? null; }
// THE PODIUM: three steps, 2 1 3; `k` its figure's place (1: arms up -- the winner)
function podium(v) {
  const k = num(v) ?? 1, H = { 1: 0.6, 2: 0.4, 3: 0.25 }, X0 = { 1: 0, 2: -0.65, 3: 0.65 };
  return still(() => [floor(3, 1.8), [1, 2, 3].map((p) => [crate(X0[p], 0, [0.65, H[p], 0.5], p === k ? "hi" : "dim"), text(p, [X0[p], H[p] / 2, 0.26], 0.24, "#ffffff", 1)]),
    figure(grounded({ hips: [0, 0], knees: [0, 0], arms: k === 1 ? [2.6, 2.6] : [0.1, -0.1], elbows: [0.2, 0.2], face: toward, at: [X0[k], H[k], 0] })).map((it) => it.k === "flat" ? { ...it, p: it.p.map(([x, , z]) => [x, H[k] + 0.002, z]) } : it)], { at: [0, 1.1, 0], span: 4.6, pitch: 0.2, yaw: 0.2 });
}

// ---- THE SKY over the house (the time of day), the CALENDAR's days, weeks and months, the CLOCK ----------------------
const SKY = {
  dawn: { sun: [-1.3, 0.12], bg: ["#f6b8a2", "#fde3c8"], col: "#ffb259" }, morning: { sun: [-1.1, 0.5], bg: ["#ffe6c2", "#cfe6f5"] },
  noon: { sun: [0.1, 1.4], bg: ["#7fb8ec", "#d7ecfb"] }, afternoon: { sun: [1.0, 0.9], bg: ["#9cc8ef", "#e6f1fb"] },
  sunset: { sun: [1.35, 0.1], bg: ["#5a6aa8", "#f7a46b"], col: "#ff7a45", lit: true }, dusk: { bg: ["#2b3466", "#7a6aa0"], lit: true },
  night: { moon: [0.9, 1.25], bg: ["#141838", "#2c3466"], lit: true, stars: true, night: true }, midnight: { moon: [0.1, 1.45], bg: ["#0d1030", "#1e2552"], lit: true, stars: true, night: true },
  day: { sun: [0.6, 1.2], bg: ["#8cc2f0", "#e2f0fb"] },
};
function sky(phase) {
  const P = SKY[phase]; if (!P) return null;
  return { draw: () => [house(!!P.lit, !!P.night), P.sun ? { k: "ball", c: [P.sun[0], P.sun[1], -1.2], r: 0.18, col: P.col ?? "sun", glow: true } : [], P.moon ? { k: "ball", c: [P.moon[0], P.moon[1], -1.2], r: 0.13, col: "moon", glow: true } : []],
    cam: { at: [0, 0.65, 0], span: 3.6, yaw: 0.3, pitch: 0.12 }, bg: P.bg, stars: P.stars };
}
// a WEEKDAY (1 Monday .. 7 Sunday) lit in a week; weekdays (1-5); every day, every week (a dot on each); the day
// before yesterday, after tomorrow (today's pin on the 18th)
function cal(kind, arg) {
  const k = num(kind);
  if (k >= 1 && k <= 7) return still(() => calendar({ rows: 1, from: 15, lit: (r, c) => c === k - 1 }), WEEK);
  const dot = (lit) => (r, c) => lit(r, c);
  switch (kind) {
    case "workdays": return still(() => calendar({ rows: 1, from: 15, lit: (r, c) => c < 5 }), WEEK);
    case "daily": return still(() => [calendar({ lit: () => false }), Array.from({ length: 28 }, (_, i) => ({ k: "ball", c: [(i % 7 - 3) * 0.35, 0.09, (Math.floor(i / 7) - 1.5) * 0.35 - 0.08], r: 0.04, col: "ball", over: 1 })).map((b) => ({ ...b, c: add(b.c, [0.1, 0, -0.02]) }))], CAL);
    case "weekly": return still(() => calendar({ lit: (r, c) => c === 2 }), CAL);
    case "fortnight": return still(() => calendar({ lit: (r) => r === 1 || r === 2 }), CAL);
    case "date": return still(() => [calendar({ lit: () => false }), stroke(circlePts(0, 0.175, 0.2, 30), 0.016, "ball", 0.06)], CAL);
    case "before2": return still(() => calendar({ rows: 1, from: 15, today: [0, 3], lit: (r, c) => c === 1 }), WEEK);
    case "after2": return still(() => calendar({ rows: 1, from: 15, today: [0, 3], lit: (r, c) => c === 5 }), WEEK);
    case "leap": return still(() => [calendar({ lit: () => false }), block([-3 * 0.35, 0.05, 2.5 * 0.35 - 0.0], [0.3, 0.1, 0.3], "hi"), text(29, [-3 * 0.35, 0.101, 2.5 * 0.35 + 0.02], 0.15, "#ffffff", 1)], { ...CAL, at: [0, 0.05, 0.15], span: 3.2 });
    default: return null;
  }
}
const MONTHS = { spring: [3, 4, 5], summer: [6, 7, 8], autumn: [9, 10, 11], winter: [12, 1, 2], quarter: [1, 2, 3], half: [1, 2, 3, 4, 5, 6], all: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
function monthof(v) {
  const k = num(v), set = k ? [k] : MONTHS[v]; if (!set) return null;
  return still(() => year({ lit: (m) => set.includes(m + 1) }), { at: [0, 0, 0], span: 3.4, yaw: 0.05, pitch: 0.95 });
}
// YEARS: last, this, next year (three small years, now in the middle); a decade (ten), a century (a hundred)
function years(kind) {
  const slab = (x, z, on, s = 0.5) => block([x, 0.03, z], [s, 0.06, s * 0.75], on ? "hi" : "tile");
  if (kind === "decade") return still(() => [floor(3.6, 2), Array.from({ length: 10 }, (_, i) => slab((i % 5 - 2) * 0.6, (Math.floor(i / 5) - 0.5) * 0.5, true)), text("10", [0, 0.4, -0.6], 0.24)], CAL);
  if (kind === "century") return still(() => [floor(3.6, 2.6), Array.from({ length: 100 }, (_, i) => slab((i % 10 - 4.5) * 0.2, (Math.floor(i / 10) - 4.5) * 0.17, true, 0.16)), text("100", [0, 0.3, -1.05], 0.24)], CAL);
  const lit = { last: 0, this: 1, next: 2 }[kind]; if (lit == null) return null;
  return still(() => [floor(3.6, 1.6), [0, 1, 2].map((i) => slab((i - 1) * 0.85, 0, i === lit, 0.7)), block([0, 0.3, -0.35], [0.025, 0.5, 0.025], "ink"), { k: "ball", c: [0, 0.56, -0.35], r: 0.06, col: "ink" }], WEEK);
}
function clockat(kind) {
  const C = { at: [0, 0.68, 0], span: 2.6, yaw: 0.15, pitch: 0.1 };
  switch (kind) {
    case "half": return still(() => clock({ minute: 0.5, hour: 0.1 + 0.5 / 12, swept: [0, 0.5] }), C);
    case "quarter": return still(() => clock({ minute: 0.25, hour: 0.25 + 0.25 / 12, swept: [0, 0.25] }), C);
    case "oclock": return still(() => clock({ minute: 0, hour: 0.25 }), C);
    case "second": return moving(3, (t) => clock({ minute: 0.1, hour: 0.3, second: Math.floor(t * 12) / 60 }), C);
    case "noon": return still(() => [clock({ minute: 0, hour: 0 }), { k: "ball", c: [0.85, 1.25, -0.3], r: 0.12, col: "sun", glow: true }], C);
    case "midnight": return still(() => [clock({ minute: 0, hour: 0 }), { k: "ball", c: [0.85, 1.25, -0.3], r: 0.1, col: "moon", glow: true }], { ...C });
    case "time": return moving(6, (t) => clock({ minute: t, hour: 0.2 + t / 12 }), C);
    default: return null;
  }
}

// ---- THE TIME LINE's words: how often, how long, in what order (presets of the kit's timeline) ----------------------
const dotsAt = (xs, o = {}) => xs.map((at) => ({ at, ...o }));
const TL = {
  never: { cross: true },
  rarely: { dots: dotsAt([-0.9]) }, sometimes: { dots: dotsAt([-1.1, -0.3, 0.6]) }, often: { dots: dotsAt([-1.3, -1.0, -0.65, -0.35, 0.15, 0.45, 0.8, 1.15]) },
  usually: { dots: [...dotsAt([-1.2, -0.8, -0.4, 0.4, 0.8, 1.2]), { at: 0.0, ghost: true }] }, regularly: { dots: dotsAt([-1.2, -0.8, -0.4, 0.4, 0.8, 1.2]) },
  once: { dots: [{ at: -0.5, label: "1×" }] }, twice: { dots: [{ at: -0.8, label: "1" }, { at: 0.5, label: "2" }] }, thrice: { dots: [{ at: -1, label: "1" }, { at: -0.3, label: "2" }, { at: 0.6, label: "3" }] },
  again: { dots: [{ at: -0.7, col: "dim" }, { at: 0.5 }] }, still: { spans: [[-1.2, 0.35]], dots: [{ at: 0.35, r: 0.05, col: "hi" }] },
  already: { dots: [{ at: -0.45 }], spans: [[-0.45, 0, "dim"]] }, yet: { dots: [{ at: 0.6, ghost: true }] }, until: { spans: [[-1.2, 0.7]], flag: 0.7 }, since: { spans: [[-0.8, 0]], flag: -0.8 },
  during: { spans: [[-0.9, 0.6, "dim"]], dots: [{ at: -0.15 }] }, while: { spans: [[-0.9, 0.7], { from: -0.6, to: 0.4, col: "ball" }] },
  forever: { spans: [[0, 1.45]], now: true }, longspan: { spans: [[-1.2, 1.0]] }, shortspan: { spans: [[-0.15, 0.15]], now: false }, moment: { dots: [{ at: 0.4, r: 0.05 }], now: false },
  recently: { dots: [{ at: -0.25 }] }, lately: { spans: [[-0.45, 0]] }, early: { dots: [{ at: -0.5 }], flag: 0.3 }, late: { dots: [{ at: 0.9 }], flag: 0.3 }, ontime: { dots: [{ at: 0.3 }], flag: 0.3 },
  latest: { spans: [[0, 0.8]], flag: 0.8 }, earliest: { spans: [[0.5, 1.4]], flag: 0.5 },
  first: { dots: [{ at: -0.8, label: "1" }, { at: 0, label: "2", col: "dim" }, { at: 0.8, label: "3", col: "dim" }], now: false },
  next: { dots: [{ at: -0.8, label: "1", col: "dim" }, { at: 0, label: "2" }, { at: 0.8, label: "3", col: "dim" }], now: false },
  last: { dots: [{ at: -0.8, label: "1", col: "dim" }, { at: 0, label: "2", col: "dim" }, { at: 0.8, label: "3" }], now: false },
  beginning: { spans: [[-1, 0.9, "dim"], [-1, -0.7]], now: false }, middle: { spans: [[-1, 0.9, "dim"], [-0.2, 0.1]], now: false }, end: { spans: [[-1, 0.9, "dim"], [0.6, 0.9]], now: false },
  pause: { spans: [[-1.2, -0.25], [0.35, 1.2]], gap: [-0.2, 0.3], now: false }, phase: { spans: [[-1.2, -0.45, "dim"], [-0.4, 0.35], [0.4, 1.2, "dim"]], now: false },
  deadline: { spans: [[0, 0.75, "dim"]], flag: 0.75 }, sametime: { dots: [{ at: 0.3 }, { at: 0.3, y: 0.2, col: "blue" }], now: false },
  temporary: { spans: [[-0.3, 0.4]] }, permanent: { spans: [[-0.2, 1.45]] }, eternal: { spans: [[-1.45, 1.45]], now: false },
  old: { dots: [{ at: -1.25 }] }, new: { dots: [{ at: -0.08 }] }, previous: { dots: [{ at: -0.6 }, { at: -1.2, col: "dim" }, { at: 0.6, col: "dim" }] }, upcoming: { dots: [{ at: 0.55 }] },
  meanwhile: { spans: [[-0.9, 0.7, "dim"], { from: -0.5, to: 0.3, col: "ball" }] },
};
function tl(kind) { const P = TL[kind]; return P ? still(() => timeline(P), LINE) : null; }

// ---- LOGIC: no, yes, with, without, and, or, only, except, both, neither ------------------------------------------
const LOGIC = {
  no: () => still(() => [floor(), ball([0, R, 0], R), xmark([0, 0.3, 0.3], 0.45)], DEF),
  nothing: () => still(() => [floor(), block([0, 0.015, 0], [0.9, 0.03, 0.6], "tile"), xmark([0, 0.3, 0.2], 0.45)], DEF),
  nobody: () => still(() => [floor(), tint(person(0), "dim", 0.5), xmark([0, 0.9, 0.3], 0.6)], { at: [0, 0.9, 0], span: 3.6, pitch: 0.2 }),
  yes: () => still(() => [floor(), ball([-0.3, R, 0], R), tick([0.25, 0.4, 0.2], 0.4)], DEF),
  with: () => still(() => [floor(), crate(-0.15, 0, [0.4, 0.4, 0.4], "box"), ball([0.18, R, 0.05], R)], DEF),
  without: () => still(() => [floor(), crate(-0.15, 0, [0.4, 0.4, 0.4], "box"), { k: "ball", c: [0.3, R, 0.05], r: R, col: "dim", a: 0.4 }, xmark([0.3, 0.2, 0.3], 0.3)], DEF),
  and: () => still(() => [floor(), ball([-0.45, R, 0], R), text("+", [0, 0.2, 0], 0.32), crate(0.45, 0, [0.3, 0.3, 0.3], "box")], DEF),
  or: () => still(() => [floor(), ball([-0.45, R, 0], R), text("/", [0, 0.2, 0], 0.32), crate(0.45, 0, [0.3, 0.3, 0.3], "box"), text("?", [0, 0.6, 0], 0.3, "hi")], DEF),
  only: () => share(1, 5, "ghost"), except: () => share(4, 5), both: () => share(2, 2), all: () => share(10, 10), none: () => still(() => [floor(3, 2), balls(10, { col: () => "dim", ghost: () => true }), xmark([0, 0.3, 0.3], 0.5)], HIGH),
  neither: () => still(() => [floor(), ball([-0.4, R, 0], R, "dim"), ball([0.4, R, 0], R, "dim"), xmark([-0.4, 0.25, 0.2], 0.3), xmark([0.4, 0.25, 0.2], 0.3)], DEF),
  each: () => share(5, 5, "each"), also: () => moving(3, (t) => [floor(), ball([-0.3, R, 0], R), onFloor(keys(t, [[0.15, 1.3], [0.65, 0.0, OUT]]), 0, R)], DEF),
  instead: () => MOVES.replace(),
};
function logic(kind) { return LOGIC[kind]?.() ?? null; }
// COLOURS: a ball and a box in it; many: every colour
const COLOURS = ["red", "blue", "green", "yellow", "orange", "purple", "pink", "brown", "black", "white", "grey", "gold", "silver"];
function colour(name) {
  if (name === "many") return still(() => [floor(3, 2), COLOURS.slice(0, 9).map((c, i) => ball([(i % 5 - 2) * 0.3, 0.11, (Math.floor(i / 5) - 0.5) * 0.3], 0.11, c))], HIGH);
  if (!COLOURS.includes(name)) return null;
  return still(() => [floor(), crate(-0.25, -0.1, [0.4, 0.4, 0.4], name), ball([0.35, 0.15, 0.15], 0.15, name)], DEF);
}

// ==== THE REGISTRY: a spec's first word -> a named scene, or a family's builder taking the rest ==========================
const NAMED = { ...WHERE, ...HANDS, ...BODIES, ...TIME };
const FAMILIES = { ...WORLD, ...DAILY, ...FLAGS, ...BEASTS, ...BOARDS, count, nth, share, piles, sum, part, frac: part, times, fill, dim, scale, bars, percent, shape, solids, piece, state, move, people, podium, sky, cal, monthof, years, clockat, tl, logic, colour };
export const SPECS = {
  named: Object.keys(NAMED), count: ["0..20, 30, 100, 1000, 1000000 ..."], nth: ["1..12", "last", "middle", "next", "prev"], share: ["k n [ghost|each]"], piles: ["a b a|b|c|both|all|none [c]"],
  sum: ["a +|-|x|: b"], frac: ["k n"], times: ["n"], fill: ["0..1", "up", "down", "over"], dim: [Object.keys(DIMS).join("|") + " big|small|same|most|least"], scale: ["heavy", "light", "equal", "weigh"],
  bars: ["up", "down", "same", "max", "min", "avg", "wave", "grow", "shrink"], percent: ["k"], shape: [...Object.keys(FLAT), ...Object.keys(SOLID)], solids: ["all", ...Object.keys(SOLID)],
  piece: ["edge", "corner", "side", "top", "bottom", "inside", "centre", "start", "middle", "end", "layer", "row", "column", "gap", "hole", "crack", "tip"],
  state: ["open", "closed", "opening", "closing", "whole", "broken", "breaking", "upright", "lying", "tilted", "upside", "parallel", "crossing", "perpendicular", "vertical", "horizontal", "diagonal", "steep", "gentle", "smooth", "rough", "hollow", "solid", "stable", "unstable", "sharp", "blunt", "bent", "straight", "round", "flat", "pointed", "square"],
  move: Object.keys(MOVES), people: Object.keys(PEOPLE), podium: ["1", "2", "3"], sky: Object.keys(SKY), cal: ["1..7", "workdays", "daily", "weekly", "fortnight", "date", "before2", "after2", "leap"],
  monthof: ["1..12", ...Object.keys(MONTHS)], years: ["last", "this", "next", "decade", "century"], clockat: ["half", "quarter", "oclock", "second", "noon", "midnight", "time"],
  tl: Object.keys(TL), logic: Object.keys(LOGIC), colour: [...COLOURS, "many"], ...WORLD_SPECS, ...DAILY_SPECS, ...FLAG_SPECS, ...BEAST_SPECS, ...BOARD_SPECS,
};
const cache = new Map();
export function sceneOf(spec) {
  if (cache.has(spec)) return cache.get(spec);
  const [name, ...args] = spec.trim().split(/\s+/);
  let sc = null;
  try { sc = NAMED[name] ?? (FAMILIES[name] ? FAMILIES[name](...args) : null); } catch { sc = null; }
  cache.set(spec, sc);
  return sc;
}
