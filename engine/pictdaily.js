// pictdaily.js -- EVERYDAY LIFE's scenes for the dictionary's pictures (engine/pictscenes.js takes them into its
// registry, beside engine/pictworld.js's): the RELATIVES (a family in a row, the one meant in colour, the rest grey --
// mother, son, grandmother, siblings; the boy, the girl; a hug, a kiss, a wedding), what people DO (eat, drink, read,
// write, cook, swim, dance, clap, kneel ...), what they WEAR (the garment in colour on a grey figure), FOOD (fruit,
// vegetables, a bowl of soup), ANIMALS (a few built of the same balls and limbs: dog, cat, horse, cow, bird, fish, bee
// ...), how things FEEL (strong, weak, clean, dirty, wet, light, dark), and MORE THINGS (furniture, school, music, sport,
// the street). Built of engine/pictkit.js's things; the rule as everywhere: the meant thing in colour, the rest grey.
//
//   DAILY                   family name -> builder (`rel mother`, `do eat`, `wear shoes`, `food banana`, `animal dog`)
//   DAILY_SPECS             family name -> its arguments' words
import { add, mul, unit, mix, X, Y, Z, TAU, box, block, shade, floor, crate, ball, limb, table, figure, grounded, gait, house,
  text, cylinder, cone, flat, stroke, circlePts, keys, deep, TH, SH } from "./pictkit.js";
import { still, moving, each, xform, tint, over, man, woman, small, baby, skirted, withHead, head, FCAM, PCAM, TOWARD, STAND, line3, flatStar,
  water, pot, R0, L0 } from "./pictworld.js";

const parts = (items) => items.flat(Infinity).filter(Boolean);
const handOf = (fig, side = "near") => parts(fig).find((it) => it.part === "hand" && it.side === side).c;
const dimmed = (items) => tint(items, "dim");
const heart = (c, s = 0.2) => text("♥", c, s, "red", 3);
const DCAM = { at: [0, 0.8, 0], span: 3, yaw: 0.35, pitch: 0.18 };

// ---- THE RELATIVES: a family in a row, the one meant in colour ------------------------------------------------------------
const OLDP = { hips: [0.2, 0.2], knees: [0.3, 0.3], arms: [0.4, 0.1], elbows: [0.3, 0.2], lean: 0.3 };
// (the old: white hair on the head itself -- a ball at a fixed height hid behind the stooped head -- a stick, her skirt longer)
const oldMan = (x, z = 0) => [withHead(figure(grounded({ ...OLDP, face: TOWARD + 0.5, at: [x, 0, z] })), { face: TOWARD + 0.5, seed: 4, hair: "#e8e8ec", smile: 0.04 }), limb([x + 0.2, 0, z + 0.2], [x + 0.18, 0.72, z + 0.18], 0.018, "wood")];
const oldWoman = (x, z = 0) => skirted(withHead(figure(grounded({ ...OLDP, face: TOWARD + 0.5, at: [x, 0, z] })), { face: TOWARD + 0.5, seed: 1, hair: "#ecebf0", long: true, smile: 0.04 }), { col: "#9a5a8a", len: 0.52, flare: 0.25 });
const boy = (x, k = 0.6, z = 0) => small(x, k, {}, z);
const girl = (x, k = 0.6, z = 0) => xform(woman(0), k, [x, 0, z]);
const MEMBERS = {
  grandfather: (x) => oldMan(x), grandmother: (x) => oldWoman(x), father: (x) => man(x), mother: (x) => woman(x),
  son: (x) => boy(x), daughter: (x) => girl(x), boy: (x) => boy(x, 0.55), girl: (x) => girl(x, 0.55), baby: (x) => baby({ at: [x, 0, 0] }),
};
const row = (who, lit) => { const n = who.length, w = Math.min(0.75, 2.6 / n); return who.map((m, i) => { const it = MEMBERS[m](-(n - 1) * w / 2 + i * w); return lit.includes(i) ? it : dimmed(it); }); };
const RCAM = { at: [0, 0.85, 0], span: 3.6, yaw: 0.15, pitch: 0.12 };
const REL = {
  mother: [["father", "mother", "son"], [1]], father: [["father", "mother", "daughter"], [0]],
  son: [["father", "mother", "son"], [2]], daughter: [["father", "mother", "daughter"], [2]],
  brother: [["father", "mother", "daughter", "son"], [3]], sister: [["father", "mother", "son", "daughter"], [3]],
  siblings: [["father", "mother", "son", "daughter"], [2, 3]], grandmother: [["grandmother", "mother", "son"], [0]],
  grandfather: [["grandfather", "father", "daughter"], [0]], grandparents: [["grandfather", "grandmother", "father", "son"], [0, 1]],
  grandchild: [["grandfather", "grandmother", "father", "son"], [3]], parents: [["father", "mother", "son"], [0, 1]],
  husband: [["father", "mother"], [0]], wife: [["father", "mother"], [1]], boy: [["boy"], [0]], girl: [["girl"], [0]],
  twins: [["mother", "son", "son"], [1, 2]],
};
const hugging = (d = 0.24) => [figure(grounded({ ...STAND, face: R0, at: [-d, 0, 0], arms: [1.45, 1.45], elbows: [1.2, 1.2] })), figure(grounded({ ...STAND, face: L0, at: [d, 0, 0], arms: [1.3, 1.3], elbows: [1.3, 1.3] }))];
const SUITED = new Set(["torso", "upperarm", "forearm", "thigh", "shin", "foot"]);   // (the groom's black suit: his face, hair and hands his own)
const RELX = {
  hug: () => still(() => [floor(3, 2), hugging(), heart([0, 1.75, 0.2], 0.24)], { ...PCAM, yaw: 0.45 }),
  kiss: () => still(() => [floor(3, 2), figure(grounded({ ...STAND, face: R0, at: [-0.15, 0, 0], lean: 0.12, arms: [0.6, 0.6], elbows: [0.8, 0.8] })), woman(0.15, 0, { face: L0, lean: 0.12, arms: [0.6, 0.6], elbows: [0.8, 0.8] }), heart([0, 1.78, 0.2], 0.26)], { ...PCAM, yaw: 0.35 }),
  friends: () => still(() => [floor(3, 2), man(-0.3, 0, { arms: [0.08, -0.5], elbows: [0.2, 0.2] }), man(0.3, 0, { arms: [0.5, -0.08], elbows: [0.2, 0.2] }), heart([0, 1.75, 0.2], 0.22)], PCAM),
  wedding: () => still(() => [floor(3, 2), each(man(-0.3), (it) => SUITED.has(it.part) ? { ...it, col: "black" } : it), each(woman(0.3, 0, { skirt: { col: "white", len: 0.86, flare: 0.36 } }), (it) => it.part === "torso" || it.part === "upperarm" || it.part === "forearm" ? { ...it, col: "white" } : it), heart([0, 2.0, 0], 0.24), [-0.1, 0.1].map((x) => line3(circlePts(0, 0, 1, 16).map(([a, b]) => [x + a * 0.07, 1.7 + b * 0.07, 0.2]), 0.012, "gold", 3))], PCAM),
  guest: () => still(() => [house(), man(1.3, 0.5, { face: L0 - 0.3 })], { at: [0.4, 0.8, 0], span: 4.2, yaw: 0.3, pitch: 0.12, bg: ["#cfe6f5", "#eef6fb"] }),
  help: () => moving(3, (t) => { const y = keys(t, [[0.15, 0.25], [0.6, 0.9]]); return [floor(3, 2), figure(grounded({ ...STAND, face: R0, at: [-0.5, 0, 0], arms: [1.0 + y * 0.6, 1.0 + y * 0.6], elbows: [0.5, 0.5] })), dimmed(figure(grounded({ ...STAND, face: L0, at: [0.5, 0, 0], arms: [1.0 + y * 0.6, 1.0 + y * 0.6], elbows: [0.5, 0.5] }))), crate(0, 0, [0.5, 0.35, 0.4], "box", {}, y - 0.25)]; }, { ...PCAM, yaw: 0.3 }),
};
function rel(kind) {
  if (RELX[kind]) return RELX[kind]();
  const r = REL[kind]; if (!r) return null;
  return still(() => [floor(4, 2), row(...r)], r[0].length === 1 ? { ...RCAM, at: [0, 0.5, 0], span: 1.9 } : RCAM);
}

// ---- WHAT PEOPLE DO --------------------------------------------------------------------------------------------------------
const SEAT = (x, face = R0, o = {}) => figure({ at: [x, 0.47 - TH - SH, 0], face, hips: [1.5, 1.45], knees: [1.5, 1.45], arms: [0.25, 0.2], elbows: [0.9, 0.9], lean: -0.05, shadow: false, ...o });
const chair = (x) => [crate(x, 0, [0.42, 0.45, 0.42], "wood"), block([x - 0.19, 0.75, 0], [0.04, 0.6, 0.42], "wood")];
const TOMOUTH = { arms: [1.2, 0.3], elbows: [2.46, 0.4] };
const plate = (c) => [cylinder(c, 0.14, 0.015, "white", 20, c[1]).slice(1)];
const glassAt = (c, col = "water") => [cylinder(add(c, [0, -0.08, 0]), 0.045, 0.14, "glass", 12, c[1] - 0.08).slice(1).map((f) => ({ ...f, a: 0.6, over: 0.3 })), cylinder(add(c, [0, -0.08, 0]), 0.04, 0.09, col, 12, c[1] - 0.08).slice(1).map((f) => ({ ...f, over: 0.2 }))];
const book = (c, col = "blue") => [block(c, [0.24, 0.3, 0.04], col).map((f) => ({ ...f, over: 0.4 }))];
const easel = (x) => [limb([x - 0.2, 0, 0.1], [x, 1.3, 0], 0.02, "wood"), limb([x + 0.2, 0, 0.1], [x, 1.3, 0], 0.02, "wood"), limb([x, 0, -0.25], [x, 1.25, 0], 0.02, "wood"),
  block([x, 0.95, 0.06], [0.6, 0.5, 0.02], "white").map((f) => ({ ...f, over: 0.2 }))];
const pose = (a, b, u) => Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], u)]));
const DO = {
  eat: () => moving(2, (t) => { const u = 0.5 - 0.5 * Math.cos(t * TAU), f = SEAT(-0.42, R0, pose({ arms: [0.7, 0.3], elbows: [0.9, 0.4] }, TOMOUTH, u)), h = handOf(f);
    return [floor(3, 2), chair(-0.5), table(0.3), f, plate([0.12, 0.51, 0.19]), { k: "ball", c: u > 0.15 ? add(h, [0.02, 0.05, 0]) : [0.12, 0.55, 0.19], r: 0.035, col: "orange", over: 1 }]; }, DCAM),
  drink: () => still(() => { const f = SEAT(-0.42, R0, TOMOUTH), h = handOf(f); return [floor(3, 2), chair(-0.5), table(0.3), f, glassAt(add(h, [0.05, 0.02, 0]))]; }, DCAM),
  read: () => still(() => { const f = SEAT(-0.1, TOWARD + 0.5, { arms: [1.05, 1.05], elbows: [1.1, 1.1], lean: 0.1 }), a = handOf(f), b = handOf(f, "far"); return [floor(3, 2), crate(-0.05, 0, [0.5, 0.45, 0.5], "wood"), f, book(add(mul(add(a, b), 0.5), [0, 0.12, 0.03]))]; }, { ...DCAM, at: [0, 0.75, 0], span: 2.4 }),
  write: () => still(() => { const f = SEAT(-0.42, R0, { arms: [0.75, 0.3], elbows: [0.75, 0.4], lean: 0.25 }), h = handOf(f), y = h[1] - 0.06;
    return [floor(3, 2), chair(-0.5), block([0.35, y / 2, 0], [0.8, y, 0.7], "wood"), f, block([h[0] + 0.05, y + 0.003, h[2] - 0.05], [0.3, 0.005, 0.38], "white").map((x) => ({ ...x, over: 0.2 })), limb(add(h, [0.03, -0.05, 0]), add(h, [-0.04, 0.1, 0.02]), 0.015, "yellow")]; }, DCAM),
  draw: () => still(() => { const f = figure(grounded({ ...STAND, face: R0, at: [-0.45, 0, 0.1], arms: [1.6, 0.1], elbows: [0.3, 0.2] })), h = handOf(f);
    return [floor(3, 2), easel(0.25), f, { k: "face", n: X, col: "red", over: 0.5, p: [[0.205, 0.85, 0.2], [0.205, 0.85, -0.05], [0.205, 1.1, 0.05]] }, { k: "ball", c: [0.205, 1.05, -0.1], r: 0.06, col: "yellow", over: 0.5 }, limb(h, add(h, [0.15, 0.05, -0.03]), 0.012, "wood")]; }, { ...DCAM, yaw: 0.9 }),
  cook: () => moving(2, (t) => { const s = Math.sin(t * TAU), f = figure(grounded({ ...STAND, face: R0, at: [-0.5, 0, 0], arms: [1.2 + 0.15 * s, 0.1], elbows: [0.7, 0.2] })), h = handOf(f);
    return [floor(3, 2), crate(0.2, 0, [0.7, 0.75, 0.6], "white"), [[-0.12, 0.1], [0.15, -0.12]].map(([x, z]) => flat(circlePts(0.2 + x, z, 0.1, 16), "ink", 0.752)), xform(pot([0, 0, 0]), 0.6, [0.12, 0.75, 0.05]), f, limb(h, [0.12 + 0.03 * s, 0.85, 0.05], 0.012, "wood"),
      Array.from({ length: 4 }, (_, i) => { const u = (t + i / 4) % 1; return { k: "ball", c: [0.12 + 0.05 * Math.sin(u * 6 + i), 1.0 + u * 0.6, 0.05], r: 0.04 + u * 0.06, col: "white", a: 0.8 * (1 - u) }; })]; }, DCAM),
  // (SWIMMING, a front crawl: the body slanting into the water, the head and shoulders out of it, turned to breathe --
  //  a red cap, an eye and an open mouth to the onlooker; one arm swinging over the water bent at the elbow (its
  //  recovery) as the other pulls under it, the legs kicking; what is under the surface drawn darker and duller, as
  //  water shows a body, but whole; a faint wake behind -- no ring round the head)
  swim: () => moving(1.6, (t) => { const a = t * TAU, roll = -1.25, UW = "#46658c";
    const sub = (it) => {                                            // (a limb through the surface cut in two there)
      const wet = (x) => ({ ...x, col: x.col === "skin" ? "#8a9fb5" : UW, ...(x.k === "limb" ? { alpha: 0.78 } : { a: 0.78 }) });
      if (it.k === "ball") return it.c[1] + it.r * 0.3 < 0 ? wet(it) : it;
      if (it.k !== "limb") return it;
      const [ya, yb] = [it.a[1], it.b[1]];
      if (ya < 0 && yb < 0) return wet(it);
      if (ya >= 0 && yb >= 0) return it;
      const m = mix(it.a, it.b, ya / (ya - yb)), lo = ya < 0 ? it.a : it.b, hi = ya < 0 ? it.b : it.a;
      return [wet({ ...it, a: lo, b: m }), { ...it, a: m, b: hi }]; };
    const arm = (q) => { const u = ((q % TAU) + TAU) % TAU; return [Math.PI + u, u > Math.PI ? 0.35 : 1.5 * Math.sin(u) + 0.2]; };   // (shoulder angle; the elbow bent high over the water)
    const [a0, e0] = arm(a - Math.PI / 2), [a1, e1] = arm(a + Math.PI / 2), k = Math.sin(a * 3);   // (the still, t = 0.5: one arm high in its recovery)
    const fig = figure({ at: [-1.0, -0.4, 0], face: 0, roll, hips: [0.28 * k, -0.28 * k], knees: [0.35 + 0.3 * Math.max(0, k), 0.35 + 0.3 * Math.max(0, -k)], arms: [a0, a1], elbows: [e0, e1], shadow: false })
      .flat(Infinity).flatMap(sub), hb = fig.find((it) => it.part === "head"), hd = hb.c, r = hb.r;
    const F = unit([1, 0, 1.25]), on = (u, v, e = 0) => add(hd, mul(unit(add(F, add(mul([0.78, 0, -0.62], u), [0, v, 0]))), r + e));   // (the face turned to the side, toward the onlooker)
    const face = [{ k: "ball", c: add(hd, [-0.035, 0.03, -0.045]), r: r * 1.03, col: "#e0525c" },   // (the cap, over the back of the head)
      { k: "ball", c: on(0.12, 0.12), r: r * 0.2, col: "white" }, { k: "ball", c: on(0.15, 0.1, r * 0.1), r: r * 0.12, col: "#3f7fc8" }, { k: "ball", c: on(0.16, 0.1, r * 0.16), r: r * 0.06, col: "#141218" },
      { k: "ball", c: on(0.22, -0.4, 0.004), r: r * 0.2, col: "#5a1f24" }];   // (the mouth open, breathing)
    const wake = [-1, 1].map((s) => line3([[hd[0] - 0.35, 0.012, hd[2] + s * 0.2], [hd[0] - 0.75, 0.012, hd[2] + s * 0.3], [hd[0] - 1.15, 0.012, hd[2] + s * 0.36]], 0.006, "white", 0.1).map((l) => ({ ...l, alpha: 0.45 })));
    return [{ ...floor(4, 2.4), col: "water" }, fig, face, wake];
  }, { ...DCAM, at: [-0.05, 0.12, 0], span: 2.5, pitch: 0.3 }),
  climb: () => moving(3.6, (t) => { const x = mix(-0.75, 0.6, t), step = Math.max(0, Math.min(4, Math.floor((x + 0.74) / 0.28))), g = grounded({ ...gait(t * 5), face: R0, at: [x, 0, 0], lean: 0.15 });
    return [floor(), [0, 1, 2, 3, 4].map((i) => crate(-0.6 + i * 0.28, 0, [0.28, 0.16 * (i + 1), 0.7], i % 2 ? "wood" : "#b8875a")), figure({ ...g, at: add(g.at, [0, 0.16 * (step + 1) + (x < -0.74 ? -0.16 : 0), 0]) })]; }, { at: [0, 1.1, 0], span: 4.2, yaw: 0.3, pitch: 0.15 }),
  dance: () => moving(2, (t) => { const s = Math.sin(t * TAU), c = Math.cos(t * TAU); return [floor(3, 2), figure(grounded({ face: TOWARD + 0.3, at: [0, 0, 0], hips: [0.3 * s, -0.3 * s], knees: [0.3 * Math.max(0, s), 0.3 * Math.max(0, -s)], arms: [2.3 + 0.4 * s, 2.3 - 0.4 * s], elbows: [0.5, 0.5], lean: 0.1 * c })),
    text("♪", [-0.6 + 0.05 * s, 1.6, 0.2], 0.3, "hi"), text("♫", [0.6, 1.4 + 0.05 * c, 0.2], 0.3, "hi")]; }, PCAM),
  clap: () => moving(0.8, (t) => { const u = Math.abs(Math.sin(t * Math.PI)); return [floor(3, 2), man(0, 0, { arms: [1.2, 1.2], elbows: [0.9 + 0.5 * u, 0.9 + 0.5 * u] }), u < 0.3 ? [0, 1, 2].map((i) => { const a = 1 + i * 0.6; return limb([Math.cos(a) * 0.22, 1.25 + Math.sin(a) * 0.22, 0.6], [Math.cos(a) * 0.32, 1.25 + Math.sin(a) * 0.32, 0.6], 0.012, "hi"); }) : []]; }, PCAM),
  kneel: () => still(() => [floor(3, 2), figure(grounded({ face: TOWARD + 0.9, at: [0, 0, 0], hips: [0, 0], knees: [1.57, 1.57], arms: [0.2, 0.1], elbows: [0.3, 0.3] }))], PCAM),
  bow: () => still(() => [floor(3, 2), figure(grounded({ ...STAND, face: R0 - 0.4, at: [0, 0, 0], lean: 1.0, arms: [0.1, -0.1], elbows: [0.1, 0.1] }))], PCAM),
  kick: () => moving(2, (t) => { const k = keys(t, [[0.1, -0.6], [0.3, 1.3], [0.45, 0.2]]), bx = keys(t, [[0.28, 0.3], [0.8, 1.6]]);
    return [floor(4, 2), figure(grounded({ ...STAND, face: R0, at: [-0.3, 0, 0], hips: [k, -0.1], knees: [k < 0 ? 0.8 : 0.1, 0.1], arms: [-0.5, 0.6], elbows: [0.3, 0.3], lean: -0.1 })), ball([bx, 0.12 + Math.max(0, keys(t, [[0.28, 0], [0.5, 0.35], [0.8, 0]])), 0], 0.12, "white")]; }, { ...PCAM, at: [0.4, 0.8, 0], span: 3.6 }),
  shower: () => moving(1, (t) => [floor(3, 2), limb([0.35, 0, -0.2], [0.35, 2.05, -0.2], 0.02, "silver"), limb([0.35, 2.05, -0.2], [0.05, 2.05, -0.1], 0.02, "silver"), cylinder([0.05, 0, -0.1], 0.08, 0.04, "silver", 12, 1.98).slice(1),
    man(0, 0, { arms: [2.4, 2.4], elbows: [1.5, 1.5] }), Array.from({ length: 24 }, (_, i) => { const u = (t + (i * 0.37) % 1) % 1; return { k: "ball", c: [((i * 0.61) % 1 - 0.5) * 0.4, 1.95 - u * 1.9, -0.1 + ((i * 0.29) % 1) * 0.3], r: 0.015, col: "water", over: 1 }; })], { ...PCAM, at: [0, 1.05, 0], span: 3.6 }),
  bath: () => still(() => [floor(3, 2), crate(0, 0, [1.3, 0.45, 0.6], "white"), { k: "face", n: Y, col: "water", over: 0.2, p: [[-0.6, 0.4, -0.25], [0.6, 0.4, -0.25], [0.6, 0.4, 0.25], [-0.6, 0.4, 0.25]] }, { k: "ball", c: [-0.35, 0.58, 0], r: 0.12, col: "skin", over: 1 },
    Array.from({ length: 9 }, (_, i) => ({ k: "ball", c: [-0.1 + (i % 5) * 0.14, 0.43, -0.15 + Math.floor(i / 5) * 0.2], r: 0.03 + (i % 3) * 0.01, col: "white", over: 0.5 }))], { at: [0, 0.4, 0], span: 2, yaw: 0.3, pitch: 0.35 }),
  wake: () => still(() => [floor(3, 1.8), crate(0, 0, [1.9, 0.4, 0.75], "wood"), block([0.25, 0.45, 0], [1.3, 0.1, 0.7], "blue").map((f) => ({ ...f, over: 1 })), figure({ at: [-0.3, 0.45 - TH - SH + 0.05, 0], face: R0, hips: [1.5, 1.5], knees: [0, 0], arms: [2.8, 2.8], elbows: [0.2, 0.2], shadow: false, over: 0.5 }), { k: "ball", c: [1.1, 1.5, -0.8], r: 0.2, col: "sun", glow: true }], { at: [0, 0.75, 0], span: 3, yaw: 0.3, pitch: 0.2, bg: ["#ffd9a0", "#fff2dd"] }),
  knock: () => moving(1, (t) => { const u = Math.abs(Math.sin(t * TAU)); return [floor(3, 2), block([0.5, 0.75, 0], [0.06, 1.5, 1.2], "wall"), block([0.46, 0.6, 0], [0.03, 1.2, 0.5], "wood"), figure(grounded({ ...STAND, face: R0, at: [-0.2, 0, 0], arms: [1.6, 0.1], elbows: [0.3 + 0.4 * u, 0.2] })), u > 0.85 ? [0, 1, 2].map((i) => limb([0.4, 1.35 + (i - 1) * 0.12, 0.1 + i * 0.03], [0.3, 1.38 + (i - 1) * 0.2, 0.15], 0.012, "hi")) : []]; }, { ...PCAM, yaw: 0.15 }),
  cut: () => moving(1.2, (t) => { const o = 0.25 + 0.2 * Math.sin(t * TAU); return [floor(), crate(0, 0, [0.9, 0.006, 0.6], "white"), stroke([[-0.45, 0], [0.05, 0]], 0.006, "ink", 0.01), stroke([[0.05, 0], [0.45, 0]], 0.004, "mute", 0.01),
    // (the SCISSORS: two pieces crossing at the pivot, each a blade on one side and its handle on the other -- the handles
    //  bent apart, so that closed they never meet: a ring each, out to the side, on a shank from the pivot)
    [1, -1].map((s) => { const a = s * o, hd = Math.PI + s * (0.42 + 0.6 * o), P = (ang, L) => [0.05 + Math.cos(ang) * L, 0.05 + (s > 0 ? 0.004 : 0), Math.sin(ang) * L];
      const ring = P(hd, 0.2);
      return [limb(P(a, 0), P(a, 0.2), 0.014, "#7d8592"), limb(P(a, 0.2), P(a, 0.36), 0.008, "#7d8592"), limb(P(hd, 0), P(hd, 0.14), 0.012, "red"),
        line3(circlePts(0, 0, 1, 16).map(([x, z]) => [ring[0] + x * 0.065, ring[1], ring[2] + z * 0.05]), 0.016, "red", 0.5)]; }),
    { k: "ball", c: [0.05, 0.062, 0], r: 0.014, col: "ink", over: 1 }]; }, { at: [0, 0.05, 0], span: 1.4, pitch: 0.75 }),
  breathe: () => moving(3, (t) => { const u = Math.sin(t * TAU); return [head({ mouth: 0.02 }), u > 0 ? [0, 1, 2].map((i) => ({ k: "ball", c: [0.25 + i * 0.16 * u, 0.4 - i * 0.03, 0.5], r: 0.045 + i * 0.03 * u, col: "white", a: 0.8 - i * 0.2, over: 5 })) : []]; }, FCAM),
};
function act(kind) { return DO[kind]?.() ?? null; }

// ---- WHAT PEOPLE WEAR: a grey figure, the garment in colour ---------------------------------------------------------------

// ---- FOOD -------------------------------------------------------------------------------------------------------------------
const bowl = (c, r, col) => [cylinder(c, r, r * 0.55, "white", 22), { k: "face", n: Y, col, over: 0.1, p: circlePts(c[0], c[2], r * 0.9, 22).slice(0, -1).map(([x, z]) => [x, r * 0.5, z]) }];
const chain = (pts, rs, col) => pts.slice(1).map((q, i) => limb(pts[i], q, rs[i], col));

// ---- ANIMALS: built of balls and limbs, side on ----------------------------------------------------------------------------
// (a FOUR-LEGGED one: its body a thick limb, legs, a neck, a head with eyes; `o` its make: size, colour, ears, tail ...)
function quad({ s = 1, col = "brown", len = 0.5, r = 0.16, leg = 0.32, neck = [0.12, 0.12], hr = 0.12, snout = 0.07, ears = "round", tail = "thin", spots = null, horns = false, mane = null, extra = null, dark } = {}) {
  const y = leg + r * 0.6, hip = [-len / 2, y, 0], sh = [len / 2, y, 0], hc = [sh[0] + neck[0], y + neck[1] + r * 0.4, 0], out = [shade([0, 0, 0], len * 0.8, r * 1.5, 0, 0.15)];
  for (const [x, z] of [[-len / 2, -0.09], [len / 2, -0.09], [-len / 2 + 0.03, 0.09], [len / 2 - 0.03, 0.09]]) out.push(limb([x, y - r * 0.5, z], [x, 0.02, z], r * 0.3, dark ?? col, z < 0));
  out.push(limb(hip, sh, r, col), limb(sh, hc, r * 0.55, col), { k: "ball", c: hc, r: hr, col });
  if (snout) out.push({ k: "ball", c: add(hc, [hr * 0.85, -hr * 0.3, 0]), r: snout, col: snout > 0.06 ? col : "ink" }, { k: "ball", c: add(hc, [hr * 0.85 + snout * 0.9, -hr * 0.25, 0]), r: 0.018, col: "ink", over: 1 });
  out.push({ k: "ball", c: add(hc, [hr * 0.45, hr * 0.25, hr * 0.75]), r: 0.022, col: "ink", over: 1 });
  if (ears === "round") out.push({ k: "ball", c: add(hc, [-hr * 0.2, hr * 0.85, hr * 0.4]), r: hr * 0.35, col });
  if (ears === "pointed") for (const z of [0.4, -0.4]) out.push({ k: "face", n: Z, col, two: true, p: [add(hc, [-hr * 0.5, hr * 0.6, z * hr]), add(hc, [hr * 0.1, hr * 0.6, z * hr]), add(hc, [-hr * 0.25, hr * 1.3, z * hr])] });
  if (ears === "floppy") out.push(limb(add(hc, [-hr * 0.3, hr * 0.5, hr * 0.7]), add(hc, [-hr * 0.4, -hr * 0.4, hr * 0.85]), hr * 0.25, dark ?? col));
  if (ears === "long") for (const z of [0.3, -0.3]) out.push(limb(add(hc, [-hr * 0.2, hr * 0.6, z * hr]), add(hc, [-hr * 0.5, hr * 2.6, z * hr * 1.5]), hr * 0.22, col));
  if (horns) for (const z of [0.5, -0.5]) out.push(limb(add(hc, [0, hr * 0.7, z * hr]), add(hc, [hr * 0.3, hr * 1.4, z * hr * 1.6]), 0.015, "#e8e0c8"));
  if (tail === "thin") out.push(limb(hip, add(hip, [-0.18, -0.15, 0]), 0.02, col));
  if (tail === "up") out.push(...chain([hip, add(hip, [-0.12, 0.1, 0]), add(hip, [-0.14, 0.3, 0])], [0.03, 0.03], col));
  if (tail === "bushy") out.push(limb(add(hip, [-0.05, 0, 0]), add(hip, [-0.3, -0.12, 0]), r * 0.45, col), { k: "ball", c: add(hip, [-0.33, -0.13, 0]), r: r * 0.35, col: "white" });
  if (tail === "long") out.push(...chain([hip, add(hip, [-0.2, -0.05, 0]), add(hip, [-0.35, 0.05, 0])], [0.012, 0.01], col));
  if (tail === "curl") out.push(line3(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * TAU * 1.2; return add(hip, [-0.04 - 0.04 * Math.cos(a) - i * 0.005, 0.04 * Math.sin(a), 0]); }), 0.012, col, 0.2));
  if (tail === "hair") out.push(limb(add(hip, [0, 0.03, 0]), add(hip, [-0.12, -0.35, 0]), 0.04, dark ?? col));
  if (spots) out.push(spots.map(([x, yy, rr]) => ({ k: "ball", c: [x, y + yy, r * 0.75], r: rr, col: "ink", over: 0.3 })));
  if (mane) out.push(mane(hc, sh));
  if (extra) out.push(extra(hc, y));
  return xform(out, s);
}
const birdOf = ({ s = 1, col = "brown", beak = "orange", legs = "orange", tail = 0.12, wing, comb = false, swim = false } = {}) => xform([
  swim ? [] : [limb([-0.02, 0.2, 0.04], [-0.02, 0, 0.04], 0.012, legs), limb([0.02, 0.2, -0.04], [0.02, 0, -0.04], 0.012, legs), shade([0, 0, 0], 0.2, 0.12, 0, 0.15)],
  { k: "ball", c: [0, 0.32, 0], r: 0.16, col }, { k: "ball", c: [0.17, 0.48, 0], r: 0.1, col }, { k: "face", n: Z, col: tail ? col : col, two: true, p: [[-0.12, 0.34, 0], [-0.12 - tail * 2, 0.45, 0], [-0.12 - tail * 2, 0.3, 0]] },
  { k: "face", n: Z, col: beak, two: true, over: 1, p: [[0.25, 0.5, 0], [0.25, 0.44, 0], [0.36, 0.47, 0]] }, { k: "ball", c: [0.21, 0.51, 0.08], r: 0.018, col: "ink", over: 1 },
  { k: "face", n: Z, col: wing ?? col, over: 0.6, p: [[0.08, 0.38, 0.16], [-0.14, 0.4, 0.16], [-0.2, 0.3, 0.14], [0.02, 0.26, 0.16]] },
  comb ? [0, 1, 2].map((i) => ({ k: "ball", c: [0.12 + i * 0.04, 0.6 - (i === 1 ? -0.02 : 0), 0], r: 0.03, col: "red" })) : []], s, swim ? [0, -0.17, 0] : [0, 0, 0]);
const insect = (body, wings, legs = 6) => [shade([0, 0, 0], 0.18, 0.12, 0, 0.12), body, wings, legs ? Array.from({ length: legs }, (_, i) => { const x = -0.06 + (i % 3) * 0.06, z = i < 3 ? 1 : -1; return limb([x, 0.1, z * 0.03], [x + 0.03, 0, z * 0.1], 0.006, "ink"); }) : []];
const ACAM = { at: [0, 0.35, 0], span: 1.9, yaw: 0.3, pitch: 0.15 };
const ANIMAL = {
  dog: () => quad({ col: "#a8743a", ears: "floppy", dark: "#7a5228", tail: "up", snout: 0.07 }),
  cat: () => quad({ s: 0.8, col: "#e0913c", ears: "pointed", tail: "up", snout: 0.045, len: 0.42, r: 0.13, leg: 0.28, extra: (hc) => [-1, 1].map((s) => [limb(add(hc, [0.13, -0.03, 0.06 * s]), add(hc, [0.25, -0.01 + 0.02 * s, 0.1 * s]), 0.004, "ink")]) }),
  horse: () => quad({ s: 1.2, col: "#8b5a2b", dark: "#5a3a1a", len: 0.62, r: 0.17, leg: 0.48, neck: [0.15, 0.32], hr: 0.1, snout: 0.075, ears: "pointed", tail: "hair", mane: (hc, sh) => limb(add(sh, [0, 0.15, 0]), add(hc, [-0.08, 0.06, 0]), 0.035, "#3a2410") }),
  cow: () => quad({ s: 1.1, col: "white", dark: "#e0e0e0", len: 0.62, r: 0.2, leg: 0.32, hr: 0.12, snout: 0.08, horns: true, tail: "thin", spots: [[-0.15, 0.05, 0.08], [0.1, -0.03, 0.07], [0.22, 0.08, 0.05], [-0.05, -0.08, 0.05]], extra: (hc) => ({ k: "ball", c: add(hc, [0.1, -0.06, 0]), r: 0.075, col: "pink", over: 0.5 }) }),
  pig: () => quad({ col: "#f2a0b4", len: 0.5, r: 0.19, leg: 0.18, neck: [0.08, 0.04], hr: 0.13, snout: 0.065, ears: "pointed", tail: "curl" }),
  sheep: () => [quad({ col: "white", dark: "ink", len: 0.5, r: 0.2, leg: 0.25, hr: 0.09, snout: 0.05, ears: "floppy", tail: null }).map((it) => it.col === "white" && it.k === "ball" && it.r < 0.1 ? { ...it, col: "ink" } : it), Array.from({ length: 12 }, (_, i) => ({ k: "ball", c: [-0.28 + (i % 6) * 0.11, 0.38 + Math.floor(i / 6) * 0.12, 0.05 * Math.sin(i)], r: 0.11, col: "white" }))],
  mouse: () => quad({ s: 0.6, col: "#9a9aa4", len: 0.3, r: 0.12, leg: 0.08, neck: [0.06, 0.02], hr: 0.1, snout: 0.035, ears: "round", tail: "long" }),
  rabbit: () => quad({ s: 0.8, col: "#c8b8a0", len: 0.3, r: 0.17, leg: 0.12, neck: [0.06, 0.12], hr: 0.11, snout: 0.035, ears: "long", tail: null, extra: (hc, y) => ({ k: "ball", c: [-0.2, y + 0.05, 0], r: 0.06, col: "white" }) }),
  bear: () => quad({ s: 1.2, col: "#6b4423", len: 0.5, r: 0.22, leg: 0.24, neck: [0.1, 0.06], hr: 0.14, snout: 0.07, ears: "round", tail: null }),
  lion: () => quad({ s: 1.1, col: "#d9a45a", len: 0.55, r: 0.17, leg: 0.32, hr: 0.12, snout: 0.06, ears: "round", tail: "long", mane: (hc) => Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return { k: "ball", c: add(hc, [-0.04 + Math.cos(a) * 0.13, Math.sin(a) * 0.15, -0.03]), r: 0.08, col: "#8b5a2b" }; }) }),
  fox: () => quad({ s: 0.85, col: "#e0702c", len: 0.45, r: 0.13, leg: 0.24, hr: 0.11, snout: 0.05, ears: "pointed", tail: "bushy" }),
  elephant: () => quad({ s: 1.4, col: "#9a9aa4", len: 0.5, r: 0.25, leg: 0.3, neck: [0.06, 0.05], hr: 0.17, snout: 0, ears: null, tail: "thin",
    extra: (hc) => [chain([add(hc, [0.13, -0.05, 0]), add(hc, [0.22, -0.2, 0]), add(hc, [0.24, -0.38, 0]), add(hc, [0.3, -0.45, 0])], [0.06, 0.05, 0.04], "#9a9aa4"), { k: "face", n: Z, col: "#8a8a94", two: true, over: 0.6, p: circlePts(0, 0, 1, 14).slice(0, -1).map(([x, y]) => add(hc, [-0.08 + x * 0.12, -0.03 + y * 0.16, 0.13])) }, limb(add(hc, [0.1, -0.1, 0.08]), add(hc, [0.18, -0.2, 0.1]), 0.015, "white")] }),
  giraffe: () => quad({ s: 1.1, col: "#e8b85a", dark: "#c99a40", len: 0.42, r: 0.15, leg: 0.6, neck: [0.25, 0.75], hr: 0.08, snout: 0.05, ears: "pointed", horns: true, tail: "thin", spots: [[-0.12, 0.04, 0.04], [0.05, -0.03, 0.045], [0.16, 0.05, 0.035], [-0.02, 0.07, 0.035]] }),
  bird: () => birdOf({ col: "#5d8fd8", wing: "#3f6fb8" }),
  chicken: () => birdOf({ s: 1.2, col: "white", beak: "#f4c430", legs: "#f4c430", comb: true, tail: 0.08 }),
  duck: () => [{ ...floor(2.4, 1.6), col: "water" }, birdOf({ col: "white", beak: "orange", swim: true, tail: 0.06 })],
  fish: () => [{ k: "face", n: Z, col: "orange", two: true, p: circlePts(0, 0, 1, 24).slice(0, -1).map(([x, y]) => [x * 0.3, 0.4 + y * 0.15, 0]) }, { k: "face", n: Z, col: "orange", two: true, p: [[-0.26, 0.4, 0], [-0.45, 0.55, 0], [-0.45, 0.25, 0]] }, { k: "ball", c: [0.18, 0.44, 0.01], r: 0.025, col: "ink", over: 1 }, { k: "face", n: Z, col: "#d86a1c", two: true, over: 0.2, p: [[0, 0.52, 0.005], [0.1, 0.62, 0.005], [-0.12, 0.55, 0.005]] }],
  snake: () => [shade([0, 0, 0], 0.5, 0.2, 0, 0.1), line3(Array.from({ length: 24 }, (_, i) => { const u = i / 23; return [-0.6 + u * 1.1, 0.04, 0.15 * Math.sin(u * TAU * 1.5)]; }), 0.04, "#4caf50", 0), { k: "ball", c: [0.53, 0.06, 0.12], r: 0.06, col: "#4caf50" }, { k: "ball", c: [0.56, 0.1, 0.17], r: 0.012, col: "ink", over: 1 }, limb([0.59, 0.05, 0.13], [0.68, 0.05, 0.15], 0.006, "red")],
  frog: () => [shade([0, 0, 0], 0.2, 0.15, 0, 0.12), { k: "ball", c: [0, 0.12, 0], r: 0.14, col: "#5aa83a" }, [-1, 1].map((s) => [{ k: "ball", c: [0.08, 0.24, s * 0.07], r: 0.045, col: "#5aa83a" }, { k: "ball", c: [0.11, 0.25, s * 0.08], r: 0.02, col: "ink", over: 1 }, limb([-0.05, 0.05, s * 0.12], [0.12, 0.01, s * 0.16], 0.03, "#4a9830")])],
  snail: () => [shade([0, 0, 0], 0.25, 0.1, 0, 0.12), limb([-0.2, 0.03, 0], [0.25, 0.03, 0], 0.035, "#c8b8a0"), limb([0.22, 0.03, 0], [0.27, 0.12, 0], 0.03, "#c8b8a0"), [-1, 1].map((s) => limb([0.27, 0.12, s * 0.02], [0.3, 0.2, s * 0.04], 0.008, "#c8b8a0")),
    { k: "ball", c: [-0.02, 0.17, 0], r: 0.15, col: "#a0522d" }, line3(Array.from({ length: 30 }, (_, i) => { const a = i / 29 * TAU * 2, r = 0.13 * (1 - i / 32); return [-0.02 + Math.cos(a) * r, 0.17 + Math.sin(a) * r, 0.15]; }), 0.008, "#6b3a1a", 2)],
  spider: () => [{ k: "ball", c: [0, 0.12, 0], r: 0.1, col: "ink" }, { k: "ball", c: [0.13, 0.1, 0], r: 0.06, col: "ink" }, Array.from({ length: 8 }, (_, i) => { const z = i < 4 ? 1 : -1, x = -0.06 + (i % 4) * 0.06; return chain([[0.1, 0.1, z * 0.04], [x + 0.05, 0.22, z * 0.15], [x * 1.6, 0, z * 0.25]], [0.008, 0.007], "ink"); }), shade([0, 0, 0], 0.25, 0.2, 0, 0.1)],
  bee: () => [insect([[-0.08, 0, 0.08].map((x, i) => ({ k: "ball", c: [x, 0.16, 0], r: 0.06, col: i === 1 ? "ink" : "yellow" })), { k: "ball", c: [0.13, 0.17, 0], r: 0.045, col: "ink" }], [-1, 1].map((s) => ({ k: "face", n: Y, col: "white", a: 0.7, two: true, over: 1, p: circlePts(0, 0, 1, 12).slice(0, -1).map(([x, z]) => [x * 0.06, 0.24, s * (0.08 + z * 0.04 + 0.04)]) })))],
  butterfly: () => [insect(limb([-0.12, 0.2, 0], [0.12, 0.2, 0], 0.025, "ink"), [-1, 1].flatMap((s) => [{ k: "face", n: Y, col: "#3f7fd8", two: true, over: 1, p: circlePts(0, 0, 1, 14).slice(0, -1).map(([x, z]) => [0.05 + x * 0.1, 0.22, s * (0.16 + z * 0.12)]) }, { k: "face", n: Y, col: "orange", two: true, over: 1, p: circlePts(0, 0, 1, 14).slice(0, -1).map(([x, z]) => [-0.09 + x * 0.07, 0.22, s * (0.12 + z * 0.08)]) }]), 0), limb([0.12, 0.2, 0.02], [0.2, 0.3, 0.05], 0.005, "ink"), limb([0.12, 0.2, -0.02], [0.2, 0.3, -0.05], 0.005, "ink")],
  turtle: () => [shade([0, 0, 0], 0.3, 0.2, 0, 0.12), (() => { const c0 = [0, -0.08, 0], r = 0.28, out = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) { const P = (ii, jj) => { const la = 0.3 + (Math.PI / 2 - 0.3) * jj / 4, lo = ii / 16 * TAU; return add(c0, [Math.cos(la) * Math.cos(lo) * r, Math.sin(la) * r * 0.8, Math.cos(la) * Math.sin(lo) * r]); }; out.push({ k: "face", n: unit([Math.cos(i / 16 * TAU), 1.2 - j * 0.1, Math.sin(i / 16 * TAU)]), col: (i + j) % 2 ? "#5a7a3a" : "#4a6a2a", p: [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)] }); } return out; })(),
    { k: "ball", c: [0.32, 0.08, 0], r: 0.07, col: "#8fb06a" }, { k: "ball", c: [0.36, 0.1, 0.05], r: 0.012, col: "ink", over: 1 }, [[0.15, 0.17], [-0.15, 0.17], [0.15, -0.17], [-0.15, -0.17]].map(([x, z]) => ({ k: "ball", c: [x, 0.03, z], r: 0.05, col: "#8fb06a" }))],
  wolf: () => quad({ col: "#8a8a92", dark: "#6a6a72", len: 0.5, r: 0.15, leg: 0.34, hr: 0.12, snout: 0.06, ears: "pointed", tail: "bushy" }).map((it) => it.col === "white" ? { ...it, col: "#8a8a92" } : it),
  tiger: () => quad({ s: 1.1, col: "#e8862a", len: 0.6, r: 0.16, leg: 0.3, hr: 0.12, snout: 0.055, ears: "round", tail: "long", extra: (hc, y) => [-0.2, -0.1, 0, 0.1, 0.2].map((x) => limb([x, y + 0.15, 0.08], [x + 0.03, y - 0.1, 0.14], 0.018, "ink")) }),
  zebra: () => quad({ s: 1.15, col: "white", dark: "#e8e8e8", len: 0.55, r: 0.16, leg: 0.42, neck: [0.13, 0.26], hr: 0.1, snout: 0.07, ears: "pointed", tail: "hair", mane: (hc, sh) => limb(add(sh, [0, 0.15, 0]), add(hc, [-0.08, 0.06, 0]), 0.03, "ink"), extra: (hc, y) => [-0.24, -0.14, -0.04, 0.06, 0.16].map((x) => limb([x, y + 0.15, 0.07], [x + 0.04, y - 0.12, 0.14], 0.02, "ink")) }),
  donkey: () => quad({ col: "#8f8a86", dark: "#6f6a66", len: 0.5, r: 0.16, leg: 0.36, neck: [0.12, 0.2], hr: 0.1, snout: 0.07, ears: "long", tail: "hair" }),
  goat: () => quad({ s: 0.9, col: "white", dark: "#d8d8d8", len: 0.45, r: 0.15, leg: 0.32, neck: [0.1, 0.14], hr: 0.1, snout: 0.05, ears: "floppy", horns: true, tail: "up", extra: (hc) => limb(add(hc, [0.08, -0.08, 0]), add(hc, [0.06, -0.2, 0]), 0.02, "#d8d8d8") }),
  deer: () => quad({ s: 1.05, col: "#a8693a", len: 0.48, r: 0.14, leg: 0.42, neck: [0.12, 0.26], hr: 0.09, snout: 0.05, ears: "pointed", tail: null, extra: (hc) => [0.6, -0.6].map((z) => [limb(add(hc, [0, 0.08, z * 0.1]), add(hc, [-0.05, 0.35, z * 0.25]), 0.012, "#6b4423"), limb(add(hc, [-0.03, 0.22, z * 0.17]), add(hc, [0.08, 0.3, z * 0.2]), 0.01, "#6b4423"), limb(add(hc, [-0.05, 0.3, z * 0.22]), add(hc, [-0.15, 0.4, z * 0.25]), 0.01, "#6b4423")]) }),
  camel: () => quad({ s: 1.2, col: "#d6aa6a", len: 0.5, r: 0.16, leg: 0.5, neck: [0.2, 0.2], hr: 0.08, snout: 0.05, ears: "round", tail: "thin", extra: (hc, y) => [{ k: "ball", c: [-0.08, y + 0.18, 0], r: 0.14, col: "#d6aa6a" }, { k: "ball", c: [0.14, y + 0.16, 0], r: 0.12, col: "#d6aa6a" }] }),
  panda: () => quad({ s: 1.1, col: "white", dark: "ink", len: 0.42, r: 0.22, leg: 0.2, neck: [0.1, 0.06], hr: 0.15, snout: 0.05, ears: "round", tail: null, extra: (hc) => [{ k: "ball", c: add(hc, [0.07, 0.03, 0.09]), r: 0.045, col: "ink", over: 0.5 }, { k: "ball", c: add(hc, [-0.03, 0.13, 0.07]), r: 0.05, col: "ink" }, { k: "ball", c: [0.15, 0.4, 0.05], r: 0.13, col: "ink", over: 0.2 }] }),
  polarbear: () => quad({ s: 1.2, col: "#f4f4f0", len: 0.5, r: 0.22, leg: 0.24, neck: [0.12, 0.04], hr: 0.13, snout: 0.075, ears: "round", tail: null }),
  hedgehog: () => [shade([0, 0, 0], 0.25, 0.18, 0, 0.12), { k: "ball", c: [0, 0.13, 0], r: 0.15, col: "#6b4a2a" }, Array.from({ length: 40 }, (_, i) => { const a = i * 2.4, b = Math.acos(1 - (i + 0.5) / 40), d = [Math.cos(b) * -1, Math.sin(b) * Math.abs(Math.cos(a)) + 0.1, Math.sin(b) * Math.sin(a)]; return d[0] > 0.6 ? null : limb([d[0] * 0.13, 0.13 + d[1] * 0.13, d[2] * 0.13], [d[0] * 0.22, 0.13 + d[1] * 0.22, d[2] * 0.22], 0.008, "#3a2a1a"); }), { k: "ball", c: [0.17, 0.08, 0], r: 0.06, col: "#c8a078" }, { k: "ball", c: [0.23, 0.07, 0], r: 0.015, col: "ink", over: 1 }, { k: "ball", c: [0.16, 0.12, 0.05], r: 0.012, col: "ink", over: 1 }],
  squirrel: () => [quad({ s: 0.55, col: "#c0602a", len: 0.3, r: 0.13, leg: 0.12, neck: [0.06, 0.1], hr: 0.1, snout: 0.035, ears: "pointed", tail: null }), chain([[-0.1, 0.16, 0], [-0.22, 0.22, 0], [-0.22, 0.42, 0], [-0.12, 0.5, 0]], [0.06, 0.07, 0.06], "#c0602a")],
  penguin: () => [shade([0, 0, 0], 0.15, 0.15, 0, 0.15), { k: "ball", c: [0, 0.28, 0], r: 0.17, col: "ink" }, { k: "ball", c: [0.07, 0.28, 0], r: 0.13, col: "white" }, { k: "ball", c: [0, 0.52, 0], r: 0.1, col: "ink" }, { k: "ball", c: [0.08, 0.55, 0.04], r: 0.015, col: "white", over: 1 }, { k: "face", n: Z, col: "orange", two: true, over: 1, p: [[0.08, 0.53, 0], [0.08, 0.49, 0], [0.18, 0.51, 0]] }, [-1, 1].map((s) => [limb([0, 0.38, s * 0.16], [-0.02, 0.2, s * 0.2], 0.03, "ink"), { k: "ball", c: [0.04, 0.03, s * 0.06], r: 0.035, col: "orange" }])],
  owl: () => [limb([-0.3, 0.3, 0], [0.3, 0.3, 0], 0.03, "wood"), { k: "ball", c: [0, 0.48, 0], r: 0.16, col: "#9a7a5a" }, { k: "ball", c: [0, 0.68, 0], r: 0.12, col: "#9a7a5a" }, [-1, 1].map((s) => [{ k: "ball", c: [0.08, 0.7, s * 0.05], r: 0.045, col: "white", over: 0.5 }, { k: "ball", c: [0.11, 0.7, s * 0.05], r: 0.022, col: "ink", over: 1 }, { k: "face", n: Z, col: "#9a7a5a", two: true, p: [[0, 0.76, s * 0.06], [0, 0.76, s * 0.11], [-0.02, 0.86, s * 0.1]] }]), { k: "face", n: Z, col: "orange", two: true, over: 1, p: [[0.12, 0.66, 0], [0.12, 0.62, 0], [0.16, 0.63, 0]] }],
  swan: () => [{ ...floor(2.4, 1.6), col: "water" }, { k: "ball", c: [0, 0.05, 0], r: 0.2, col: "white" }, line3([[0.15, 0.1, 0], [0.24, 0.3, 0], [0.18, 0.48, 0], [0.24, 0.55, 0]], 0.035, "white", 0.2), { k: "ball", c: [0.25, 0.55, 0], r: 0.05, col: "white" }, { k: "face", n: Z, col: "orange", two: true, over: 1, p: [[0.28, 0.57, 0], [0.28, 0.53, 0], [0.37, 0.53, 0]] }],
  whale: () => [{ k: "face", n: Z, col: "#3a5a8a", two: true, p: circlePts(0, 0, 1, 26).slice(0, -1).map(([x, y]) => [x * 0.55, 0.4 + y * (y > 0 ? 0.22 : 0.16), 0]) }, { k: "face", n: Z, col: "#3a5a8a", two: true, p: [[-0.5, 0.42, 0], [-0.75, 0.6, 0], [-0.68, 0.42, 0], [-0.75, 0.28, 0]] }, { k: "ball", c: [0.35, 0.45, 0.01], r: 0.02, col: "ink", over: 1 }, { k: "face", n: Z, col: "#c8d8e8", two: true, over: 0.2, p: circlePts(0, 0, 1, 16).slice(8).map(([x, y]) => [0.1 + x * 0.42, 0.37 + y * 0.12, 0.005]) }, [0, 1, 2].map((i) => limb([0.2, 0.62, 0], [0.12 + i * 0.08, 0.82, 0], 0.012, "water"))],
  shark: () => [{ k: "face", n: Z, col: "#7f8a96", two: true, p: circlePts(0, 0, 1, 22).slice(0, -1).map(([x, y]) => [x * 0.5, 0.4 + y * 0.12, 0]) }, { k: "face", n: Z, col: "#6f7a86", two: true, p: [[-0.1, 0.5, 0], [0, 0.75, 0], [0.12, 0.5, 0]] }, { k: "face", n: Z, col: "#6f7a86", two: true, p: [[-0.45, 0.4, 0], [-0.68, 0.62, 0], [-0.6, 0.4, 0], [-0.66, 0.25, 0]] }, { k: "ball", c: [0.34, 0.44, 0.01], r: 0.018, col: "ink", over: 1 }, Array.from({ length: 6 }, (_, i) => ({ k: "face", n: Z, col: "white", two: true, over: 1, p: [[0.3 + i * 0.025, 0.36, 0.006], [0.3125 + i * 0.025, 0.33, 0.006], [0.325 + i * 0.025, 0.36, 0.006]] }))],
  crocodile: () => [shade([0, 0, 0], 0.6, 0.15, 0, 0.12), chain([[-0.7, 0.06, 0], [-0.35, 0.08, 0], [0, 0.1, 0], [0.3, 0.09, 0], [0.55, 0.07, 0]], [0.03, 0.08, 0.1, 0.06], "#4a7a3a"), Array.from({ length: 8 }, (_, i) => ({ k: "ball", c: [-0.4 + i * 0.1, 0.17, 0], r: 0.025, col: "#3a6a2a" })), [[-0.2, 1], [-0.2, -1], [0.2, 1], [0.2, -1]].map(([x, s]) => limb([x, 0.07, s * 0.06], [x + 0.04, 0, s * 0.16], 0.03, "#4a7a3a")), [-1, 1].map((s) => ({ k: "ball", c: [0.3, 0.16, s * 0.04], r: 0.025, col: "#d8c040" }))],
  fly: () => [insect([{ k: "ball", c: [-0.03, 0.12, 0], r: 0.07, col: "#333a40" }, { k: "ball", c: [0.08, 0.13, 0], r: 0.05, col: "#333a40" }, [-1, 1].map((s) => ({ k: "ball", c: [0.11, 0.15, s * 0.03], r: 0.025, col: "#a02020", over: 1 }))], [-1, 1].map((s) => ({ k: "face", n: Y, col: "#dfefff", a: 0.75, two: true, over: 1, p: circlePts(0, 0, 1, 12).slice(0, -1).map(([x, z]) => [-0.05 + x * 0.09, 0.19, s * (0.08 + z * 0.04)]) })))],
  ant: () => [insect([{ k: "ball", c: [-0.12, 0.1, 0], r: 0.07, col: "#3a1a10" }, { k: "ball", c: [0, 0.1, 0], r: 0.04, col: "#3a1a10" }, { k: "ball", c: [0.1, 0.12, 0], r: 0.05, col: "#3a1a10" }, [-1, 1].map((s) => limb([0.12, 0.15, s * 0.02], [0.2, 0.25, s * 0.06], 0.005, "#3a1a10"))], [])],
  worm: () => [shade([0, 0, 0], 0.4, 0.1, 0, 0.1), line3(Array.from({ length: 16 }, (_, i) => { const u = i / 15; return [-0.4 + u * 0.8, 0.04 + 0.08 * Math.max(0, Math.sin(u * TAU * 1.5)), 0]; }), 0.035, "#d88a8a", 0), { k: "ball", c: [0.4, 0.04, 0], r: 0.036, col: "#d88a8a" }],
};
function animal(kind) {
  const f = ANIMAL[kind]; if (!f) return null;
  const big = { horse: 1.25, giraffe: 1.6, elephant: 1.3, cow: 1.1, bear: 1.05, lion: 1.05, zebra: 1.25, camel: 1.4, tiger: 1.1, polarbear: 1.2, panda: 1.1, deer: 1.3, swan: 1.0 }[kind] ?? 1, small = { snake: 0.7, frog: 0.55, snail: 0.6, spider: 0.6, bee: 0.5, butterfly: 0.55, turtle: 0.7, mouse: 0.6, fish: 0.9, hedgehog: 0.6, squirrel: 0.65, fly: 0.45, ant: 0.45, worm: 0.6, penguin: 0.75, crocodile: 1.0 }[kind];
  const sea = { whale: 1, shark: 1 }[kind];
  if (sea) return still(() => f(), { at: [0, 0.42, 0], span: 1.7, yaw: 0.0001, pitch: 0, bg: deep("#3a7ab8", "#9fd0ef") });
  const own = { squirrel: { ...ACAM, at: [0, 0.27, 0], span: 1.35, pitch: 0.25 }, penguin: { ...ACAM, at: [0, 0.33, 0], span: 1.3, pitch: 0.2 }, owl: { ...ACAM, at: [0, 0.55, 0], span: 1.2, pitch: 0.1 }, horse: { ...ACAM, at: [0.15, 0.62, 0], span: 2.7 }, giraffe: { ...ACAM, at: [0.15, 0.95, 0], span: 3.6 }, snake: { ...ACAM, at: [0, 0.15, 0], span: 1.7, pitch: 0.4 } }[kind];
  const cam = own ? own : small ? { ...ACAM, at: [0, 0.18, 0], span: 1.6 * small, pitch: 0.35 } : { ...ACAM, at: [0.05, 0.35 * big, 0], span: 1.9 * big };
  return still(() => [kind === "fish" ? [] : kind === "duck" ? [] : floor(4, 3), f()], kind === "fish" ? { at: [0, 0.4, 0], span: 1.4, yaw: 0.0001, pitch: 0, bg: ["#5aa0d8", "#bfe0f5"] } : cam);
}

// ---- HOW THINGS FEEL ------------------------------------------------------------------------------------------------------
const FEEL = {
  strong: () => moving(2.4, (t) => { const u = keys(t, [[0.1, 0], [0.45, 1], [0.75, 1], [0.95, 0]]), f = man(0, 0, { arms: [mix(0.4, 3.0, u), mix(0.4, 3.0, u)], elbows: [mix(1.2, 0.1, u), mix(1.2, 0.1, u)] }), a = handOf(f), b = handOf(f, "far"), y = (a[1] + b[1]) / 2;
    return [floor(3, 2), f, limb([-0.6, y, (a[2] + b[2]) / 2], [0.6, y, (a[2] + b[2]) / 2], 0.02, "ink"), [-0.55, -0.45, 0.45, 0.55].map((x) => cylinder([x, 0, (a[2] + b[2]) / 2], 0.05, 0.001, "ink", 14, y - 0.12).slice(1).map((it) => ({ ...it, p: it.p.map(([px, py, pz]) => [px, py === y - 0.12 ? y - 0.15 : y + 0.15, pz]) })))]; }, { ...PCAM, at: [0, 1.2, 0], span: 4.4 }),
  weak: () => still(() => [floor(3, 2), figure(grounded({ hips: [0.3, 0.3], knees: [0.5, 0.5], arms: [0.9, 0.9], elbows: [0.2, 0.2], lean: 0.7, face: TOWARD + 0.9, at: [-0.15, 0, 0] })), crate(0.25, 0, [0.4, 0.35, 0.35], "ink"), text("?", [0.1, 1.5, 0.2], 0.2, "mute"), { k: "ball", c: [-0.05, 1.3, 0.25], r: 0.03, col: "water" }], PCAM),
  clean: () => still(() => [floor(), crate(0, 0, [0.6, 0.45, 0.45], "white"), flatStar([0.38, 0.6, 0.3], 0.08, "hi"), flatStar([-0.32, 0.55, 0.3], 0.06, "hi"), flatStar([0.15, 0.75, 0.3], 0.05, "hi")], { at: [0, 0.3, 0], span: 1.8 }),
  dirty: () => still(() => [floor(), crate(0, 0, [0.6, 0.45, 0.45], "white"), [[0.1, 0.3, 0.226, 0.07], [-0.15, 0.15, 0.226, 0.05], [0.2, 0.12, 0.226, 0.04], [-0.05, 0.452, 0.05, 0.08]].map(([x, y, z, r]) => z > 0.2 ? { k: "face", n: Z, col: "#6b4a2a", over: 0.2, p: circlePts(0, 0, 1, 12).slice(0, -1).map(([a, b]) => [x + a * r * (1 + 0.3 * Math.sin(a * 5)), y + b * r, z]) } : flat(circlePts(x, z, r, 12), "#6b4a2a", y + 0.003)), flat(circlePts(0.45, 0.3, 0.12, 12), "#6b4a2a", 0.004)], { at: [0, 0.3, 0], span: 1.8 }),
  wet: () => moving(1.5, (t) => [floor(), crate(0, 0, [0.6, 0.45, 0.45], "#5d8fd8"), flat(circlePts(0, 0, 0.5, 20).map(([x, z]) => [x * 1.2, z * 0.9]), "water", 0.004, 0.6), [[-0.2, 0.226], [0.1, 0.226], [0.28, 0.1]].map(([x, z], i) => { const u = (t + i / 3) % 1; return { k: "ball", c: [x, 0.02 + 0.4 * (1 - u * u), z], r: 0.03, col: "water", over: 1 }; }), [[0.2, 0.3], [-0.1, 0.2]].map(([x, y]) => ({ k: "ball", c: [x, y, 0.23], r: 0.025, col: "water", over: 1 }))], { at: [0, 0.3, 0], span: 1.8 }),
  light: () => still(() => [{ ...floor(2, 2), col: "#e8d8b5" }, block([0, 0.6, -1], [2, 1.2, 0.05], "#f6efe0"), block([-1, 0.6, 0], [0.05, 1.2, 2], "#ece3cf"), limb([0, 1.2, 0], [0, 1.0, 0], 0.01, "ink"), { k: "ball", c: [0, 0.95, 0], r: 0.08, col: "window", glow: true }, table(0.2)], { at: [0, 0.55, 0], span: 2.6, yaw: 0.5, pitch: 0.35, bg: ["#fff7df", "#fff7df"] }),
  dark: () => still(() => [{ ...floor(2, 2), col: "#2a2836" }, block([0, 0.6, -1], [2, 1.2, 0.05], "#34324a"), block([-1, 0.6, 0], [0.05, 1.2, 2], "#2c2a3e"), limb([0, 1.2, 0], [0, 1.0, 0], 0.01, "ink"), { k: "ball", c: [0, 0.95, 0], r: 0.08, col: "#555" }, tint(table(0.2), "#3e3a52")], { at: [0, 0.55, 0], span: 2.6, yaw: 0.5, pitch: 0.35, bg: ["#15141f", "#15141f"] }),
  soft: () => moving(2, (t) => { const d = keys(t, [[0.15, 0], [0.45, 1], [0.7, 1], [0.95, 0]]), h = 0.22 - d * 0.1; return [floor(), crate(0, 0, [0.8, h, 0.55], "#dfe3ff"), { k: "ball", c: [0.05, h + 0.08, 0.05], r: 0.08, col: "skin" }, [-0.04, 0.04, 0.12].map((x) => limb([x, h + 0.05, 0.08], [x, h + 0.02, 0.12], 0.025, "skin"))]; }, { at: [0, 0.15, 0], span: 1.6 }),
  hard: () => moving(1.2, (t) => { const y = keys(t, [[0, 0.5], [0.35, 0.28, (u) => u * u], [0.55, 0.42], [0.75, 0.28, (u) => u * u]]); return [floor(), box([0, 0.12, 0], [0.4, 0.12, 0.3], "grey", { axes: [X, Y, Z] }), ball([0, y, 0], 0.08, "red"), y < 0.3 ? [0, 1, 2, 3].map((i) => { const a = 0.5 + i * 0.7; return limb([Math.cos(a) * 0.14, 0.26 + Math.sin(a) * 0.05, 0.1], [Math.cos(a) * 0.22, 0.28 + Math.sin(a) * 0.08, 0.1], 0.008, "hi"); }) : []]; }, { at: [0, 0.25, 0], span: 1.4 }),
};
function feel(kind) { return FEEL[kind]?.() ?? null; }

// ---- MORE THINGS: furniture, school, music, sport, the street -------------------------------------------------------------

export const DAILY = { rel, do: act, animal, feel };
export const DAILY_SPECS = {
  rel: [...Object.keys(REL), ...Object.keys(RELX)], do: Object.keys(DO),
  animal: Object.keys(ANIMAL), feel: Object.keys(FEEL),
};
