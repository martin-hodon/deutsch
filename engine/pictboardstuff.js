// pictboardstuff.js -- BOARDS added 2026-12-05 (engine/pictflat.js has what a board is; engine/pictboards.js gathers them):
// FABRICS (swatches hanging from two rails, each with its own weave or sheen, and below them a coat's lining, a
// tassel, scraps and fluff), the DOORWAY (a flat's door on the landing: its frame, hinges, knob and lock, the bunch of
// keys, the fuse box, the lift), the SHIP'S SIDES (a cruise liner with a cabin cut open, a wreck below, a shipyard; the
// ship from above, port red and starboard green; the captain, a sailor, a passenger on the quay), the POST DESK (the
// counter window, PO boxes, a stamp, a rubber stamp, ink, a stapler and a hole punch) and PLACES (a wall of 35 small
// views: town places, travelling, the house outside).
import { darker, lighter } from "./pictflat.js";
import { worker } from "./pictboardwork.js";

const INK = "#3a3a44", SKIN = "#f4cfae", WHITE = "#fbfbf8", SILVER = "#c9cdd4", STEEL = "#9aa1ab", BRASS = "#d4a83a";
const WOOD = "#9a6a40", NAVY = "#2c3e6b", WATER = "#4f9bd9", RED = "#d8402a";
const TAU = 2 * Math.PI;
const plainBg = (P) => (P.dark ? "#2a2838" : "#f3f1f8");

// ---- FABRICS: twelve swatches on two rails, then the lining, a tassel, scraps and fluff ----------------------------
// (a swatch: a square of cloth hanging from a clip, its hem in soft waves; its texture drawn inside it)
const SW = [[-20, -19], [0, -20], [20, -19], [21, 0], [22, 17], [11, 21], [0, 17], [-11, 21], [-22, 17], [-21, 0]];
const swatch = (col, tex) => (d) => {
  d.blob(SW, col, { line: 0 });
  d.inside(SW, () => tex(d, col));
  d.blob(SW, null, { edge: darker(col, 0.6), line: 1 });
  d.rect(-4, -24, 8, 6, "#8a8f96", { r: 1 });
};
const grid = (x0, x1, y0, y1, sx, sy, f) => { for (let y = y0, j = 0; y <= y1; y += sy, j++) for (let x = x0, i = 0; x <= x1; x += sx, i++) f(x, y, i, j); };
const SWATCHES = [
  ["silk", swatch("#e86a9a", (d, c) => {
    for (const [y, w] of [[-10, 3.2], [3, 2.4], [14, 2.8]]) d.curve([[-24, y], [-8, y - 6], [6, y + 3], [24, y - 4]], w, lighter(c, 0.5), { line: 0 });
    for (const y of [-3, 9]) d.curve([[-24, y], [-6, y - 5], [8, y + 2], [24, y - 5]], 1.4, darker(c, 0.84), { line: 0 });
  })],
  ["linen", swatch("#e2d3b0", (d, c) => {
    for (let v = -21; v <= 22; v += 2.2) { d.line([[v, -21], [v, 22]], 0.5, darker(c, 0.86), { line: 0 }); d.line([[-22, v], [22, v]], 0.5, darker(c, 0.9), { line: 0 }); }
    for (const [x, y, l] of [[-14, -9, 9], [3, 1, 11], [-8, 11, 8], [7, -14, 7], [-2, -4, 6]]) d.line([[x, y], [x + l, y]], 1.2, darker(c, 0.8), { line: 0 });
  })],
  ["denim", swatch("#3d5f98", (d, c) => {
    for (let k = -50; k < 30; k += 2.6) d.line([[k, 22], [k + 22, -22]], 0.7, lighter(c, 0.25), { line: 0 });
    d.line([[10, -21], [13, 22]], 3, darker(c, 0.8), { line: 0 });
    for (const x of [7.5, 15.5]) d.line([[x, -21], [x + 3, 22]], 0.8, "#e8a040", { line: 0, dash: [1.8, 1.2] });
  })],
  ["nylon", swatch("#f06a2a", (d, c) => {
    grid(-22, 22, -22, 22, 5, 5, (x, y) => { d.line([[x, -22], [x, 22]], 0.7, darker(c, 0.82), { line: 0 }); d.line([[-22, y], [22, y]], 0.7, darker(c, 0.82), { line: 0 }); });
    d.curve([[-24, -6], [-6, -12], [24, -2]], 3, lighter(c, 0.5), { line: 0 });
  })],
  ["fleece", swatch("#7fb0d8", (d, c) => {
    grid(-22, 22, -22, 22, 3.2, 3, (x, y, i, j) => d.circle(x + (j % 2) * 1.6, y, 1.2, (i + j) % 3 ? lighter(c, 0.35) : darker(c, 0.88), { line: 0 }));
  })],
  ["velvet", swatch("#8e1c40", (d, c) => {
    d.ell(-5, -4, 18, 15, lighter(c, 0.14), { line: 0 }); d.ell(-7, -6, 11, 8, lighter(c, 0.28), { line: 0 }); d.ell(-8, -7, 5, 3.5, lighter(c, 0.42), { line: 0 });
    d.curve([[8, -22], [12, 0], [10, 22]], 3, darker(c, 0.7), { line: 0 });
  })],
  ["satin", swatch("#ecd9a8", (d, c) => {
    d.curve([[-24, -13], [-4, -4], [24, -12]], 4.5, lighter(c, 0.65), { line: 0 });
    d.curve([[-24, -4], [-2, 4], [24, -3]], 2, darker(c, 0.84), { line: 0 });
    d.curve([[-24, 8], [0, 14], [24, 5]], 3.5, lighter(c, 0.6), { line: 0 });
  })],
  ["cashmere", swatch("#c49a6c", (d, c) => {
    grid(-22, 22, -22, 22, 5, 4, (x, y) => d.line([[x - 2.2, y - 1.8], [x, y + 1.2], [x + 2.2, y - 1.8]], 1, darker(c, 0.82), { line: 0 }));
  })],
  ["flannel", swatch("#b83a2e", (d) => {
    for (const v of [-14, 2, 18]) { d.rect(v - 3, -22, 6, 44, "#5a1e1a", { line: 0 }); d.rect(-22, v - 3, 44, 6, "#5a1e1a", { line: 0 }); }
    for (const x of [-14, 2, 18]) for (const y of [-14, 2, 18]) d.rect(x - 3, y - 3, 6, 6, "#2a1010", { line: 0 });
    for (const v of [-6, 10]) { d.line([[v, -22], [v, 22]], 0.7, "#e8c040", { line: 0 }); d.line([[-22, v], [22, v]], 0.7, "#e8c040", { line: 0 }); }
  })],
  ["plush", swatch("#d6964e", (d, c) => {
    grid(-22, 22, -22, 22, 3, 3, (x, y, i, j) => d.line([[x, y], [x + 1.5 + (i % 2), y - 2.6]], 1.5, (i + 2 * j) % 3 ? lighter(c, 0.25) : darker(c, 0.82), { line: 0 }));
  })],
  ["cotton", (d) => {
    swatch("#f8f6f0", (d, c) => { for (let v = -21; v <= 22; v += 2.6) d.line([[v, -21], [v, 22]], 0.5, darker(c, 0.92), { line: 0 }); })(d);
    d.line([[16, 22], [12, 10]], 1.2, "#7a5a3a", { line: 0 });
    for (const [x, y] of [[8, 9], [14, 8], [11, 4]]) d.circle(x, y, 4, WHITE, { edge: "#c8c4bc", line: 0.7 });
    for (const a of [1.6, 2.4, 0.8]) d.poly([[11, 12], [11 + Math.cos(a) * 6, 12 + Math.sin(a) * 3], [11 + Math.cos(a + 0.4) * 3, 12 + Math.sin(a + 0.4) * 2]], "#8a6a3a", { line: 0 });
  }],
  ["leather", swatch("#8a5530", (d, c) => {
    grid(-22, 22, -22, 22, 3.6, 3.4, (x, y, i, j) => d.circle(x + (j % 2) * 1.8, y, 0.55, darker(c, 0.78), { line: 0 }));
    const st = SW.map(([x, y]) => [x * 0.8, y * 0.8]);
    d.line([...st, st[0]], 0.8, "#e8c890", { line: 0, dash: [2, 1.5], smooth: true });
  })],
];
const fabrics = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, plainBg(P), { line: 0 });
    for (const y of [17, 77]) d.line([[4, y], [336, y]], 3, "#8a6a44");
    // (the coat the lining is in, open; the jumper the fluff is on)
    d.poly([[22, 132], [40, 124], [50, 134], [60, 124], [78, 132], [80, 196], [20, 196]], "#4a5262");
    d.poly([[40, 124], [50, 134], [46, 150], [36, 128]], "#3a4150");
    for (const y of [150, 166, 182]) d.circle(44, y, 1.8, "#2a2e38", { line: 0 });
    d.rect(250, 128, 82, 68, "#2c3a6a", { r: 4 });
    grid(254, 328, 132, 192, 6, 5, (x, y) => d.line([[x - 2, y - 1.5], [x, y + 1], [x + 2, y - 1.5]], 0.8, "#24305a", { line: 0 }));
  },
  parts: [
    ...SWATCHES.map(([id, draw], i) => [id, 30 + (i % 6) * 56, 40 + Math.floor(i / 6) * 60, 1, draw, { box: [-22, -20, 22, 21] }]),
    ["lining", 0, 0, 1, (d) => {
      const L = [[50, 134], [60, 124], [78, 132], [80, 196], [50, 196]];
      d.poly(L, "#7a4aa0");
      d.inside(L, () => { for (let k = 30; k < 110; k += 6) d.line([[k, 200], [k + 40, 120]], 1.6, "#9a6ac0", { line: 0 }); }, { poly: true });
      d.poly(L, null, { edge: "#4a2a6a", line: 1 });
      d.line([[60, 150], [72, 150]], 1.2, "#4a2a6a", { line: 0 });
      d.poly([[80, 132], [92, 140], [90, 196], [80, 196]], "#4a5262");
    }, { box: [48, 122, 94, 198] }],
    ["tassel", 130, 126, 1, (d) => {
      d.ell(0, 3, 4, 5, null, { edge: "#b0302c", line: 1.8 });
      d.line([[0, 8], [0, 14]], 2, "#b0302c");
      d.ell(0, 17, 5.5, 4.5, "#d4a020");
      d.rect(-6, 21, 12, 4, "#b0302c", { r: 1 });
      d.poly([[-6, 25], [6, 25], [11, 64], [-11, 64]], "#d4a020");
      for (let x = -9; x <= 9; x += 2.2) d.line([[x * 0.5, 26], [x, 63]], 0.6, "#a87a10", { line: 0 });
    }, { box: [-12, -4, 12, 66] }],
    ["scrap", 210, 164, 1, (d) => {
      d.poly([[-26, -10], [-4, -20], [6, -6], [-8, 8], [-24, 4]], "#e05a5a");
      for (const [x, y] of [[-16, -6], [-8, -12], [-12, 0], [-2, -6]]) d.circle(x, y, 1.6, "#fbe0a0", { line: 0 });
      const Z = [[-6, 4]]; for (let i = 1; i <= 10; i++) Z.push([-6 + i * 3, 4 + (i % 2 ? -2 : 0)]); Z.push([26, 18], [-2, 24]);
      d.poly(Z, "#4aa0c8");
      d.inside(Z, () => { for (let k = -8; k < 30; k += 4) { d.rect(k, -4, 2, 30, "#e8f4fb", { line: 0 }); d.rect(-8, k - 6, 36, 2, "#e8f4fb", { line: 0 }); } }, { poly: true });
      d.poly([[-22, 12], [-6, 10], [-2, 26], [-20, 28]], "#6aa84a");
    }, { box: [-28, -22, 28, 30] }],
    ["fluff", 0, 0, 1, (d) => {
      for (const [x, y, r] of [[266, 146, 4], [300, 140, 3], [318, 162, 4.5], [280, 176, 3.5], [304, 186, 3], [262, 188, 2.5]]) {
        d.blob([[x - r, y], [x - r * 0.4, y - r * 0.9], [x + r * 0.5, y - r * 0.7], [x + r, y + r * 0.1], [x + r * 0.3, y + r * 0.8], [x - r * 0.6, y + r * 0.7]], "#e4e0ea", { line: 0.6 });
        for (const a of [0.3, 2.1, 4.0]) d.line([[x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 1.6, y + Math.sin(a + 0.4) * r * 1.6]], 0.5, "#e4e0ea", { line: 0 });
      }
    }, { box: [254, 134, 328, 194] }],
  ],
};

// ---- THE DOORWAY: a flat's door on the landing, the fuse box, the lift -------------------------------------------------
const doorway = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3a3748" : "#e8e0cf", { line: 0 });
    d.rect(0, 172, 340, 28, P.dark ? "#4a4658" : "#b8a58a", { line: 0 });
    for (let x = 0; x < 340; x += 24) d.line([[x, 172], [x - 10, 200]], 0.6, P.dark ? "#3a3748" : "#9a8a70", { line: 0 });
    d.rect(0, 166, 340, 6, P.dark ? "#5a566a" : "#cfc4ae", { line: 0 });
    d.rect(76, 172, 60, 8, "#7a5a3a", { r: 2 });
  },
  parts: [
    ["doorframe", 0, 0, 1, (d) => { const F = "#f0ece2"; d.rect(54, 26, 104, 10, F); d.rect(54, 30, 10, 142, F); d.rect(148, 30, 10, 142, F); }, { box: [54, 26, 158, 172] }],
    ["flatdoor", 0, 0, 1, (d) => {
      d.rect(64, 36, 84, 136, WOOD);
      for (const [y, h] of [[46, 50], [108, 54]]) { d.rect(74, y, 64, h, darker(WOOD, 0.9)); d.rect(78, y + 4, 56, h - 8, WOOD, { line: 0.6 }); }
    }, { box: [64, 36, 148, 172] }],
    ["hinge", 0, 0, 1, (d) => { for (const y of [50, 144]) { d.rect(60, y, 9, 15, "#c9b070", { r: 1 }); d.line([[64.5, y - 1], [64.5, y + 16]], 2.2, "#a89050"); for (const k of [4, 11]) d.circle(66.5, y + k, 0.9, INK, { line: 0 }); } }, { front: true, box: [56, 46, 74, 162] }],
    ["doorknob", 0, 0, 1, (d) => { d.circle(134, 102, 7, "#b8902a"); d.circle(134, 102, 5, BRASS); d.circle(132.4, 100.4, 1.6, "#fff1c0", { line: 0 }); }, { front: true, box: [124, 92, 144, 112] }],
    ["lock", 0, 0, 1, (d) => { d.rect(129, 114, 10, 20, BRASS, { r: 4 }); d.circle(134, 121, 2, INK, { line: 0 }); d.poly([[132.8, 122], [135.2, 122], [136, 128], [132, 128]], INK, { line: 0 }); }, { front: true, box: [126, 112, 142, 136] }],
    ["keybunch", 0, 0, 1, (d) => {
      d.line([[184, 88], [184, 96]], 2, STEEL);
      d.circle(184, 102, 6, null, { edge: SILVER, line: 1.6 });
      const key = (a, col, l) => { d.g.save(); d.g.translate(184, 106); d.g.rotate(a); d.circle(0, 5, 3.6, col); d.circle(0, 5, 1.1, "#e8e0cf", { line: 0.4 }); d.rect(-1.2, 8, 2.4, l, col, { line: 0.6 }); d.poly([[1.2, 8 + l - 6], [4, 8 + l - 5], [4, 8 + l - 3], [1.2, 8 + l - 2]], col, { line: 0.6 }); d.g.restore(); };
      key(0.45, BRASS, 16); key(0.05, SILVER, 19); key(-0.4, "#b8bec8", 15);
      d.g.save(); d.g.translate(184, 106); d.g.rotate(-0.9); d.rect(-3, 4, 7, 12, "#e0302c", { r: 2 }); d.g.restore();
    }, { box: [170, 86, 200, 134] }],
    ["fuse", 0, 0, 1, (d) => {
      d.rect(172, 30, 34, 46, "#d8d6d0", { r: 2 }); d.rect(176, 34, 26, 38, "#f0eee8", { line: 0.6 });
      for (const y of [40, 56]) for (let i = 0; i < 4; i++) { d.rect(178 + i * 6, y, 5, 10, WHITE, { line: 0.6 }); d.rect(179.5 + i * 6, y + (i % 3 ? 2 : 5), 2, 3, i === 2 && y === 56 ? "#e0302c" : INK, { line: 0 }); }
      d.poly([[206, 30], [214, 34], [214, 80], [206, 76]], "#c8c6c0");
      d.poly([[189, 22], [194, 22], [191, 26], [195, 26], [188, 33], [190, 27], [186, 27]], "#f2c430", { line: 0.6 });
    }, { box: [170, 20, 216, 80] }],
    ["lift", 0, 0, 1, (d) => {
      d.rect(224, 40, 92, 132, "#8a8f96");
      d.rect(232, 48, 76, 124, SILVER, { line: 0.6 });
      d.line([[270, 48], [270, 172]], 1.4, "#7a7f88", { line: 0 });
      for (const x of [240, 300]) d.line([[x, 56], [x, 166]], 0.8, lighter(SILVER, 0.5), { line: 0 });
      d.rect(250, 22, 40, 14, "#2a2a32", { r: 2 }); d.text("3", 262, 29, 9, "#f4a040"); d.poly([[276, 33], [280, 25], [284, 33]], "#f4a040", { line: 0 });
      d.rect(322, 94, 12, 26, "#8a8f96", { r: 2 }); for (const y of [101, 113]) d.circle(328, y, 3, "#f2f0ea");
      d.poly([[326.6, 102], [328, 99.6], [329.4, 102]], INK, { line: 0 }); d.poly([[326.6, 112], [328, 114.4], [329.4, 112]], INK, { line: 0 });
    }, { box: [222, 20, 336, 172] }],
  ],
};

// ---- THE SHIP'S SIDES: a cruise liner, its cabin, a wreck below, a shipyard; the ship from above; the people on the quay
const shipsides = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3a4a6e" : "#cfe6f5", { line: 0 });
    d.rect(0, 140, 196, 60, WATER, { water: true, line: 0 });
    d.rect(0, 192, 196, 8, "#d8c08a", { line: 0 });
    d.rect(192, 140, 148, 60, "#a8a39a", { line: 0 }); d.line([[192, 141], [340, 141]], 2, "#7a766e", { line: 0 });
    d.rect(256, 6, 78, 92, P.dark ? "#2c2a3a" : "#ffffff", { r: 4, edge: "#8a8aa0" });
    d.rect(260, 10, 70, 84, WATER, { water: true, line: 0 });
  },
  parts: [
    ["liner", 0, 0, 1, (d) => {
      d.poly([[60, 30], [74, 30], [76, 50], [58, 50]], RED); d.rect(58, 26, 18, 5, INK);
      d.poly([[92, 30], [106, 30], [108, 50], [90, 50]], RED); d.rect(90, 26, 18, 5, INK);
      d.rect(44, 50, 84, 14, WHITE); d.rect(30, 64, 118, 20, WHITE); d.rect(20, 84, 140, 24, WHITE);
      for (const [y, x0, x1] of [[56, 48, 124], [72, 34, 144], [92, 24, 156]]) for (let x = x0; x < x1; x += 7) d.rect(x, y, 4.5, 4, "#4a7ab8", { line: 0 });
      for (const x of [34, 62, 90, 118]) d.ell(x + 6, 106, 7, 3, "#f08a2a");
      const H = [[8, 108], [168, 108], [188, 104], [180, 150], [24, 150], [10, 132]];
      d.poly(H, WHITE); d.inside(H, () => { d.rect(0, 130, 200, 22, NAVY, { line: 0 }); d.rect(0, 127, 200, 3, RED, { line: 0 }); }, { poly: true });
      d.poly(H, null, { edge: "#5a5a6a" });
    }, { box: [8, 26, 188, 150] }],
    ["cabin", 0, 0, 1, (d) => {
      d.rect(36, 112, 50, 30, "#efe2c8", { edge: INK, line: 1.4 });
      d.rect(40, 130, 30, 6, "#4a6ab8"); d.rect(40, 127, 9, 4, WHITE, { r: 1.5 }); d.rect(40, 136, 30, 4, WOOD, { line: 0.6 });
      d.circle(77, 122, 5, "#8a8f96"); d.circle(77, 122, 3.6, "#7ab8e8", { line: 0 });
      d.rect(54, 114, 6, 4, "#f4c430", { r: 1 });
    }, { front: true, box: [34, 110, 88, 144] }],
    ["shipwreck", 0, 0, 1, (d) => {
      d.poly([[30, 186], [40, 166], [70, 168], [76, 176], [82, 170], [104, 176], [100, 194], [34, 194]], "#6a5a4a");
      for (const x of [46, 58, 90]) d.line([[x, 170], [x - 2, 192]], 0.8, "#4a3e32", { line: 0 });
      d.line([[60, 168], [70, 148]], 2.2, "#5a4a3a"); d.line([[70, 148], [80, 152]], 1.6, "#5a4a3a");
      d.circle(46, 180, 2.4, "#3a3028", { line: 0 }); d.circle(92, 184, 2.4, "#3a3028", { line: 0 });
      for (const x of [112, 120]) d.curve([[x, 194], [x - 3, 184], [x + 2, 176]], 1.4, "#3a8a4a", { line: 0 });
    }, { box: [28, 146, 124, 196] }],
    ["shipyard", 0, 0, 1, (d) => {
      d.poly([[194, 150], [250, 132], [252, 140], [196, 158]], "#8a7a6a");
      d.poly([[206, 132], [242, 120], [240, 134], [214, 144]], "#b5533c");
      for (let i = 0; i < 6; i++) d.arc(212 + i * 5.5, 128 - i * 1.6, 7, Math.PI * 0.95, Math.PI * 1.75, 1.1, "#7a4030");
      for (const x of [200, 246]) d.line([[x, 150], [x, 56]], 3, "#f2c430");
      d.line([[196, 58], [250, 58]], 4, "#f2c430");
      d.rect(218, 60, 8, 6, "#3a3a44"); d.line([[222, 66], [222, 108]], 0.8, INK, { line: 0 }); d.line([[219, 108], [222, 112], [225, 108]], 1, INK, { line: 0 });
    }, { box: [192, 52, 254, 158] }],
    ["port", 0, 0, 1, (d) => {
      d.poly([[295, 16], [286, 32], [282, 52], [282, 80], [286, 88], [295, 90]], "#e0605a", { line: 0.8 });
      d.rect(288, 50, 7, 22, "#f4e8e6", { line: 0.6 });
      d.circle(281, 40, 3.4, "#e0302c");
    }, { box: [276, 14, 296, 92] }],
    ["starboard", 0, 0, 1, (d) => {
      d.poly([[295, 16], [304, 32], [308, 52], [308, 80], [304, 88], [295, 90]], "#4aa860", { line: 0.8 });
      d.rect(295, 50, 7, 22, "#e6f4e8", { line: 0.6 });
      d.circle(309, 40, 3.4, "#2ea84a");
    }, { box: [294, 14, 314, 92] }],
    ["captain", 268, 192, 0.42, (d) => worker(d, { shirt: NAVY, legs: NAVY, hair: "#e8e4dc", beard: true, hat: "cap", hatc: NAVY, top: WHITE }), { box: [-22, -110, 22, 2] }],
    ["sailor", 296, 192, 0.42, (d) => {
      worker(d, { shirt: WHITE, legs: NAVY, hair: "#6b4226" });
      for (const y of [-64, -58, -52, -46, -40]) d.line([[-13, y], [13, y]], 1.6, NAVY, { line: 0 });
      d.poly([[-10, -70], [10, -70], [0, -60]], NAVY, { line: 0 });
      d.rect(-11, -106, 22, 8, WHITE, { r: 2 }); d.ell(0, -98, 14, 3, WHITE);
    }, { box: [-22, -110, 22, 2] }],
    ["passenger", 324, 192, 0.42, (d) => {
      worker(d, { shirt: "#e8823a", legs: "#5a6478", hair: "#3a2a1c", long: true });
      d.rect(22, -40, 18, 34, "#3a7ab8", { r: 3 }); d.line([[26, -40], [26, -48], [36, -48], [36, -40]], 2, INK, { line: 0 });
    }, { box: [-22, -110, 42, 2] }],
  ],
  groups: { crew: ["captain", "sailor"] },
};

// ---- THE POST DESK: the counter window, PO boxes; on the desk a letter with its stamp, a rubber stamp, ink, a stapler, a
//  hole punch
const postdesk = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#33384a" : "#e6ece8", { line: 0 });
    d.rect(0, 140, 340, 10, "#b98757", { line: 0 }); d.rect(0, 150, 340, 50, P.dark ? "#5a4434" : "#8a6040", { line: 0 });
    d.rect(18, 152, 88, 36, WHITE, { r: 1 }); d.line([[18, 152], [62, 172], [106, 152]], 0.8, "#c8c4bc", { line: 0 });
    for (const y of [176, 181]) d.line([[40, y], [76, y]], 1, "#9a96a0", { line: 0 });
  },
  parts: [
    ["counter", 0, 0, 1, (d) => {
      d.rect(14, 14, 124, 122, "#8a6a44");
      const G = [[22, 22], [130, 22], [130, 112], [22, 112]];
      d.inside(G, () => {
        d.rect(22, 22, 108, 90, "#dcecf6", { line: 0 });
        d.g.save(); d.g.translate(76, 160); d.g.scale(0.9, 0.9); worker(d, { shirt: "#f2c430", legs: NAVY, hair: "#6b4226", glasses: true }); d.g.restore();
        for (const x of [36, 104]) d.line([[x, 112], [x + 22, 22]], 3, "#f4fafe", { line: 0 });
      }, { poly: true });
      d.rect(22, 22, 108, 90, null, { edge: "#6a5034", line: 1.2 });
      d.rect(52, 104, 48, 10, "#5a4430", { r: [5, 5, 0, 0] });
      d.rect(10, 112, 132, 10, "#b98757");
    }, { box: [10, 12, 142, 136] }],
    ["pobox", 0, 0, 1, (d) => {
      d.rect(160, 16, 170, 110, "#5a5a64");
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
        const x = 166 + i * 41, y = 22 + j * 34;
        d.rect(x, y, 36, 30, "#c9a648", { r: 1 }); d.rect(x + 4, y + 4, 18, 8, "#3a3a44", { line: 0.6 });
        d.text(String(j * 4 + i + 1), x + 13, y + 21, 8, "#5a4410"); d.circle(x + 29, y + 20, 1.8, INK, { line: 0 });
      }
    }, { box: [158, 14, 332, 128] }],
    ["stamp", 0, 0, 1, (d) => {
      d.rect(84, 155, 17, 20, WHITE, { edge: "#b0aca4", line: 0.6 });
      for (let i = 0; i <= 8; i++) { d.circle(84 + i * 2.1, 155, 0.7, "#d0ccc4", { line: 0 }); d.circle(84 + i * 2.1, 175, 0.7, "#d0ccc4", { line: 0 }); }
      d.rect(86.5, 157.5, 12, 15, "#3f86c4", { line: 0 });
      d.circle(92.5, 163, 3, "#f4c430", { line: 0 }); d.rect(86.5, 167, 12, 5.5, "#4a9a4a", { line: 0 });
    }, { box: [82, 153, 103, 177] }],
    ["rubberstamp", 0, 0, 1, (d) => {
      d.ell(150, 150, 9, 6, "#c0392b"); d.rect(146, 154, 8, 14, WOOD);
      d.rect(137, 167, 26, 9, "#3a3a44", { r: 2 }); d.rect(138, 176, 24, 3, "#c0392b", { line: 0 });
      d.rect(170, 180, 18, 8, "#c0392b", { r: 1 }); d.text("✓", 179, 184, 7, WHITE);
    }, { box: [134, 142, 190, 190] }],
    ["ink", 0, 0, 1, (d) => {
      d.poly([[200, 188], [198, 172], [204, 164], [216, 164], [222, 172], [220, 188]], "#2a3a6a");
      d.rect(204, 156, 12, 8, INK, { r: 1 }); d.rect(202, 174, 16, 8, "#f2ead8", { line: 0.6 });
      d.line([[214, 158], [228, 128]], 1.6, "#6a4a8a"); d.poly([[214, 158], [212, 166], [216, 160]], SILVER, { line: 0.6 });
      d.blob([[226, 186], [230, 182], [236, 184], [238, 189], [231, 191]], "#2a3a8a", { line: 0 });
    }, { box: [196, 126, 240, 192] }],
    ["stapler", 0, 0, 1, (d) => {
      d.rect(236, 176, 56, 8, "#3a3a44", { r: 3 });
      d.poly([[238, 172], [286, 164], [292, 168], [290, 174], [240, 177]], "#c0392b");
      d.circle(241, 174, 3.4, "#8a8f96"); d.rect(282, 175, 8, 2, SILVER, { line: 0 });
    }, { box: [234, 160, 294, 186] }],
    ["holepunch", 0, 0, 1, (d) => {
      d.rect(298, 178, 36, 8, "#8a8f96", { r: 2 });
      for (const x of [306, 326]) d.rect(x - 3.5, 168, 7, 11, "#6a6f78", { line: 0.6 });
      d.poly([[300, 166], [330, 156], [334, 162], [302, 171]], "#3a3a44");
      for (const [x, y] of [[304, 192], [312, 195], [326, 193]]) d.circle(x, y, 1.6, WHITE, { line: 0.5 });
    }, { box: [296, 152, 336, 198] }],
  ],
};

// ---- PLACES: a wall of 35 small views -- the town's places, travelling, the house outside ---------------------------
const SKYC = "#cfe6f5", GRASS = "#9fcf84", ROAD = "#6a6a74", STONE = "#c4b89a", NIGHT = "#1a1d3a", SAND = "#e8d29a", TREE = "#3f8a34";
const tile = (top, ground, gy = 6) => (d) => { d.rect(-22, -18, 44, 36, top, { line: 0 }); if (ground) d.rect(-22, gy, 44, 18 - gy, ground, { line: 0 }); };
const tree = (d, x, y, s = 1) => { d.rect(x - 0.8 * s, y - 2 * s, 1.6 * s, 5 * s, "#6b4a2a", { line: 0 }); d.circle(x, y - 5 * s, 4.5 * s, TREE, { line: 0 }); };
const stars = (d) => { for (let i = 0; i < 12; i++) d.circle(-20 + (i * 29) % 41, -16 + (i * 17) % 33, 0.6, "#ffffff", { line: 0 }); };
const starPts = (n, r0, r1, cx = 0, cy = 0) => Array.from({ length: 2 * n }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? r0 : r1; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const crenel = (d, x0, x1, y, col) => { for (let x = x0; x < x1; x += 4) d.rect(x, y - 2.5, 2.4, 2.6, col, { line: 0 }); };
const camel = (d, x, y, s) => {
  const C = "#b07a3a";
  for (const dx of [-4, -2, 3, 5]) d.line([[x + dx * s, y], [x + dx * s, y + 7 * s]], 1.1 * s, C, { line: 0 });
  d.ell(x, y - 1 * s, 6 * s, 3 * s, C, { line: 0 }); d.ell(x - 0.5 * s, y - 3.5 * s, 3 * s, 2.5 * s, C, { line: 0 });
  d.line([[x + 5 * s, y - 1 * s], [x + 7.5 * s, y - 6 * s]], 1.6 * s, C, { line: 0 }); d.ell(x + 8.5 * s, y - 6.2 * s, 2 * s, 1.1 * s, C, { line: 0 });
};
const PLACES = [
  // (the town's places)
  ["ferriswheel", (d) => {
    tile(SKYC, GRASS, 13)(d); d.line([[-9, 13], [0, -3], [9, 13]], 1.6, "#7a7f88", { line: 0 });
    d.circle(0, -3, 13, null, { edge: "#c0392b", line: 1.6 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; d.line([[0, -3], [Math.cos(a) * 13, -3 + Math.sin(a) * 13]], 0.5, "#c0392b", { line: 0 }); d.rect(Math.cos(a) * 13 - 2, -3 + Math.sin(a) * 13, 4, 3.5, ["#f4c430", "#3a7ae0", "#2ea84a", "#e0302c"][i % 4], { line: 0 }); }
    d.circle(0, -3, 1.6, INK, { line: 0 });
  }],
  ["carpark", (d) => {
    tile(SKYC, ROAD, 14)(d); d.rect(-18, -14, 30, 28, "#c9c5bc", { line: 0.6 });
    for (const y of [-11, -3, 5]) { d.rect(-16, y, 26, 5, "#4a4a54", { line: 0 }); d.rect(-13 + (y + 11) % 9, y + 1.5, 6, 3.5, ["#e0302c", "#3a7ae0", "#f4c430"][(y + 11) / 8], { r: 1, line: 0 }); }
    d.line([[17, 14], [17, -4]], 1, "#7a7f88", { line: 0 }); d.rect(13, -14, 9, 10, "#2c62c8", { r: 1, line: 0 }); d.text("P", 17.5, -8.8, 8, "#ffffff");
  }],
  ["churchtower", (d) => {
    tile(SKYC, GRASS, 12)(d); d.rect(2, 0, 18, 12, "#e8dcc4", { line: 0.6 }); d.poly([[0, 0], [11, -7], [22, 0]], "#9a3a2a", { line: 0 });
    d.rect(-13, -2, 12, 14, "#ece2cc", { line: 0.6 }); d.poly([[-14, -2], [-7, -15], [0, -2]], "#4a6a7a", { line: 0 });
    d.line([[-7, -15], [-7, -19]], 0.8, "#d4a83a", { line: 0 }); d.line([[-8.6, -17.4], [-5.4, -17.4]], 0.8, "#d4a83a", { line: 0 });
    d.circle(-7, 3, 3, WHITE, { line: 0.6 }); d.line([[-7, 3], [-7, 1]], 0.6, INK, { line: 0 }); d.line([[-7, 3], [-5.6, 3.6]], 0.6, INK, { line: 0 }); d.rect(-9, 8, 4, 4, "#5a3a24", { line: 0 });
  }],
  ["sportsground", (d) => {
    tile(SKYC, null)(d); for (const x of [-16, -6, 6, 16]) tree(d, x, -6, 0.7);
    d.poly([[-22, 18], [-15, -6], [15, -6], [22, 18]], "#c4553a", { line: 0 }); d.poly([[-16, 15], [-11, -3], [11, -3], [16, 15]], "#5aa84a", { line: 0 });
    d.poly([[-14, 13], [-10, -1.5], [10, -1.5], [14, 13]], null, { edge: "#ffffff", line: 0.8 }); d.line([[-12, 5.5], [12, 5.5]], 0.8, "#ffffff", { line: 0 }); d.ell(0, 5.5, 4, 1.8, null, { edge: "#ffffff", line: 0.8 });
    d.rect(-3, -3.5, 6, 2, null, { edge: "#ffffff", line: 0.8 }); d.rect(-4, 13, 8, 2.5, null, { edge: "#ffffff", line: 0.8 });
  }],
  ["industrial", (d) => {
    tile(SKYC, "#a8a39a", 10)(d); d.rect(-20, 0, 32, 10, "#b8b4aa", { line: 0.6 });
    d.poly([[-20, 0], [-20, -6], [-12, 0], [-12, -6], [-4, 0], [-4, -6], [4, 0], [4, -6], [12, 0]], "#7a96b0", { line: 0.6 });
    d.rect(14, -12, 4, 22, "#a0523a", { line: 0 }); for (const [x, y, r] of [[16, -14, 2.5], [19, -16, 3], [14, -17, 2]]) d.circle(x, y, r, "#d8d8dc", { line: 0 });
    d.rect(-2, 4, 5, 6, "#5a5a64", { line: 0 }); d.ell(-14, 5, 4, 4, "#d8d8dc", { a0: Math.PI, a1: TAU, close: true, line: 0.6 });
  }],
  ["warehouse", (d) => {
    tile(SKYC, "#a8a39a", 10)(d); d.rect(-20, -4, 40, 14, "#7a8a9a", { line: 0.6 });
    d.ell(0, -4, 20, 8, "#6a7a8a", { a0: Math.PI, a1: TAU, close: true });
    for (const x of [-16, -4, 8]) { d.rect(x, 1, 9, 9, "#c9cdd4", { line: 0.6 }); for (const y of [3.5, 6, 8.5]) d.line([[x, y], [x + 9, y]], 0.4, "#8a8f96", { line: 0 }); }
  }],
  ["policestation", (d) => {
    tile(SKYC, "#a8a39a", 12)(d); d.rect(-18, -10, 30, 22, "#e8e4dc", { line: 0.6 }); d.rect(-18, -10, 30, 4, "#2c4a9a", { line: 0 });
    for (const x of [-15, -8, 2]) d.rect(x, -3, 5, 4, "#7ab8e8", { line: 0 }); d.rect(-6, 4, 6, 8, "#5a5a64", { line: 0 });
    d.poly(starPts(5, 1, 2.2, -3, -8), "#f4c430", { line: 0 }); d.circle(-3, 2, 1.4, "#3a7ae0", { line: 0 });
    d.rect(4, 9, 17, 5, WHITE, { r: 2 }); d.rect(4, 11, 17, 1.4, "#2c4a9a", { line: 0 }); d.rect(10, 7, 4, 2, "#3a7ae0", { line: 0 });
    d.circle(8, 14.5, 1.8, INK, { line: 0 }); d.circle(17, 14.5, 1.8, INK, { line: 0 });
  }],
  ["firestation", (d) => {
    tile(SKYC, "#a8a39a", 12)(d); d.rect(-20, -6, 30, 18, "#c84a3a", { line: 0.6 }); d.rect(12, -16, 8, 28, "#b8402e", { line: 0.6 });
    d.rect(14, -13, 4, 4, "#7ab8e8", { line: 0 });
    for (const x of [-17, -5]) d.rect(x, 0, 10, 12, "#3a3a44", { r: [4, 4, 0, 0], line: 0 });
    d.rect(-16, 4, 8, 8, "#e0302c", { r: 1 }); d.rect(-15, 5, 6, 3, "#7ab8e8", { line: 0 }); d.circle(-12, 3.5, 1, "#3a7ae0", { line: 0 });
  }],
  ["fortress", (d) => {
    d.rect(-22, -18, 44, 36, GRASS, { line: 0 }); d.ell(0, 0, 21, 17, WATER, { line: 0 });
    d.poly(starPts(5, 9, 16), STONE); d.poly(starPts(5, 5, 7), "#8fbf74", { line: 0.6 });
    d.rect(-2, -2, 4, 4, "#9a3a2a", { line: 0.6 });
  }],
  ["citywalls", (d) => {
    tile(SKYC, GRASS, 10)(d); for (const x of [-16, -8, 8, 16]) d.poly([[x - 4, -2], [x, -8], [x + 4, -2]], "#c0503a", { line: 0 });
    d.rect(-22, -2, 44, 12, STONE, { line: 0.6 }); crenel(d, -22, 22, -2, STONE);
    d.rect(-5, -11, 10, 21, "#b8ac90", { line: 0.6 }); d.poly([[-6, -11], [0, -17], [6, -11]], "#9a3a2a", { line: 0 });
    d.rect(-3, 2, 6, 8, "#3a3a44", { r: [3, 3, 0, 0], line: 0 });
  }],
  ["drawbridge", (d) => {
    tile(SKYC, GRASS, 8)(d); d.rect(-22, 8, 44, 10, WATER, { water: true, line: 0 });
    d.rect(-22, -14, 26, 22, STONE, { line: 0.6 }); crenel(d, -22, 4, -14, STONE);
    d.rect(-10, -4, 10, 12, "#3a3a44", { r: [5, 5, 0, 0], line: 0 });
    d.poly([[-10, 8], [0, 8], [18, 12], [18, 14], [-10, 10]], "#8a5f3a", { line: 0.6 });
    for (const x of [-9, -1]) d.line([[x, -4], [x + 18, 12]], 0.6, INK, { line: 0 });
  }],
  ["minaret", (d) => {
    tile(SKYC, SAND, 12)(d); d.rect(-20, 2, 20, 10, "#f2ead8", { line: 0.6 }); d.ell(-10, 2, 7, 7, "#4a9a8a", { a0: Math.PI, a1: TAU, close: true });
    d.rect(6, -9, 6, 21, "#f2ead8", { line: 0.6 }); d.rect(4, -5, 10, 2, "#e0d4b8", { line: 0.6 });
    d.poly([[6, -9], [9, -17], [12, -9]], "#4a9a8a", { line: 0 }); d.arc(-10, -8, 1.6, 0.6, 5.6, 0.7, "#d4a83a");
  }],
  ["maze", (d) => {
    d.rect(-22, -18, 44, 36, "#e8d8a8", { line: 0 });
    const H = (pts) => d.line(pts, 2.6, "#3e8a3a", { line: 0, cap: "square" });
    H([[-19, -15], [19, -15], [19, 15], [3, 15]]); H([[-3, 15], [-19, 15], [-19, -15]]);
    H([[-13, -9], [13, -9], [13, 9], [-13, 9], [-13, -3]]); H([[-7, -3], [7, -3], [7, 3], [0, 3]]); H([[0, -15], [0, -9]]); H([[-19, 3], [-13, 3]]);
  }],
  ["escalator", (d) => {
    tile("#e8e4f0", "#c9c5d6", 14)(d); d.poly([[-20, 14], [-12, 14], [16, -10], [16, -16], [10, -16], [-20, 8]], "#9aa1ab", { line: 0.6 });
    for (let i = 0; i < 7; i++) { const x = -14 + i * 4, y = 10 - i * 3.6; d.line([[x, y], [x + 4, y], [x + 4, y - 3.6]], 0.8, "#5a5f68", { line: 0 }); }
    d.line([[-20, 4], [12, -20]], 1.8, INK, { line: 0 });
  }],
  ["ruin", (d) => {
    tile(SKYC, GRASS, 10)(d); d.poly([[-18, 10], [-18, -8], [-14, -12], [-12, -4], [-8, -6], [-8, 10]], STONE, { line: 0.6 });
    d.poly([[-2, 10], [-2, -2], [2, -6], [8, -4], [12, -10], [16, -6], [16, 10]], STONE, { line: 0.6 });
    d.ell(7, 10, 5, 8, "#5a5a64", { a0: Math.PI, a1: TAU, close: true, line: 0 }); d.rect(-14, 0, 3, 5, "#5a5a64", { line: 0 });
    for (const [x, y, r] of [[-5, 11, 2], [-6, 13, 1.6], [19, 12, 1.8], [-21, 12, 1.4]]) d.circle(x, y, r, "#a89c80", { line: 0 });
  }],
  ["compass", (d) => {
    d.rect(-22, -18, 44, 36, "#efe2c0", { line: 0 }); for (const y of [-10, 2, 12]) d.curve([[-22, y], [-8, y - 3], [8, y + 2], [22, y - 2]], 0.6, "#c8b890", { line: 0 });
    d.circle(0, 0, 14, "#c9a648"); d.circle(0, 0, 11.5, WHITE, { line: 0.6 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; d.line([[Math.cos(a) * 9, Math.sin(a) * 9], [Math.cos(a) * 11, Math.sin(a) * 11]], 0.6, INK, { line: 0 }); }
    d.poly([[-2.4, 0], [0, -10], [2.4, 0]], "#e0302c", { line: 0 }); d.poly([[-2.4, 0], [0, 10], [2.4, 0]], "#c9cdd4", { line: 0 }); d.circle(0, 0, 1.2, INK, { line: 0 });
  }],
  ["playground", (d) => {
    tile(SKYC, GRASS, 10)(d); d.rect(4, 8, 16, 6, SAND, { line: 0 });
    d.line([[-20, 10], [-14, -10], [-8, 10]], 1.4, "#c0392b", { line: 0 }); d.line([[-14, -10], [2, -10]], 1.4, "#c0392b", { line: 0 }); d.line([[2, -10], [6, 10]], 1.4, "#c0392b", { line: 0 });
    d.line([[-5, -10], [-5, 3]], 0.5, INK, { line: 0 }); d.line([[-1, -10], [-1, 3]], 0.5, INK, { line: 0 }); d.rect(-6, 3, 6, 1.6, "#f4c430", { line: 0 });
    d.line([[12, 10], [12, -6]], 1, "#7a7f88", { line: 0 }); d.line([[12, -6], [21, 9]], 2.4, "#3a7ae0", { line: 0 }); d.line([[9, 10], [9, -6], [12, -6]], 0.6, "#7a7f88", { line: 0 });
  }],
  ["avenue", (d) => {
    tile(SKYC, GRASS, -2)(d); d.poly([[-4, -2], [4, -2], [14, 18], [-14, 18]], "#8a8a94", { line: 0 }); d.line([[0, -1], [0, 18]], 0.8, "#ffffff", { line: 0, dash: [2, 2] });
    for (const [x, y, s] of [[18, 16, 1.1], [13, 7, 0.8], [9, 2, 0.55], [6.5, -1, 0.4]]) { tree(d, x, y, s); tree(d, -x, y, s); }
  }],
  ["well", (d) => {
    tile(SKYC, GRASS, 8)(d); d.rect(-11, 0, 22, 12, STONE, { line: 0.6 });
    for (const y of [4, 8]) d.line([[-11, y], [11, y]], 0.5, "#8a7e64", { line: 0 }); for (const x of [-5, 1, 7]) d.line([[x, 0], [x, 4]], 0.5, "#8a7e64", { line: 0 });
    for (const x of [-10, 8]) d.rect(x, -11, 2, 11, "#6b4a2a", { line: 0 }); d.poly([[-14, -10], [0, -17], [14, -10]], "#9a3a2a", { line: 0.6 });
    d.line([[-9, -7], [9, -7]], 1, "#6b4a2a", { line: 0 }); d.line([[0, -7], [0, -2]], 0.5, INK, { line: 0 }); d.rect(-2, -2, 4, 3.5, "#8a6040", { line: 0.5 });
  }],
  // (the house outside)
  ["veranda", (d) => {
    tile(SKYC, GRASS, 12)(d); d.rect(-18, -10, 36, 22, "#e8dcc4", { line: 0.6 }); d.poly([[-21, -10], [0, -18], [21, -10]], "#9a3a2a", { line: 0 });
    d.rect(-8, -8, 6, 5, "#7ab8e8", { line: 0 }); d.rect(4, -8, 6, 5, "#7ab8e8", { line: 0 });
    d.poly([[-21, -2], [21, -2], [22, 1], [-22, 1]], "#7a5a3a", { line: 0 });
    for (const x of [-19, -7, 6, 18]) d.rect(x, 1, 1.6, 11, WHITE, { line: 0.5 });
    d.line([[-20, 7], [20, 7]], 1, WHITE, { line: 0.5 }); for (let x = -18; x < 19; x += 3) d.line([[x, 7], [x, 11]], 0.5, WHITE, { line: 0 });
    d.rect(-22, 11, 44, 2, "#b98757", { line: 0 });
  }],
  ["roofterrace", (d) => {
    tile(SKYC, null)(d); d.rect(-18, -2, 36, 20, "#c9c5bc", { line: 0.6 });
    for (const x of [-14, -4, 6]) for (const y of [3, 11]) d.rect(x, y, 6, 4, "#7ab8e8", { line: 0 });
    d.line([[-18, -7], [18, -7]], 0.8, INK, { line: 0 }); for (let x = -18; x <= 18; x += 3) d.line([[x, -7], [x, -2]], 0.5, INK, { line: 0 });
    d.line([[4, -2], [4, -14]], 0.8, INK, { line: 0 }); d.poly([[-4, -12], [4, -17], [12, -12]], "#e0302c", { line: 0 }); d.poly([[1, -12], [4, -17], [7, -12]], WHITE, { line: 0 });
    d.circle(-12, -5, 3, TREE, { line: 0 }); d.rect(-14, -4, 4, 2, "#b5533c", { line: 0 }); d.poly([[10, -2], [12, -6], [17, -6], [15, -2]], "#3a7ae0", { line: 0 });
  }],
  // (travelling)
  ["spaceship", (d) => {
    tile(NIGHT, null)(d); stars(d);
    d.poly([[-8, 0], [-14, -11], [-3, -2]], "#a8b0c0"); d.poly([[-8, 2], [-14, 13], [-3, 3]], "#a8b0c0");
    d.poly([[-13, -2], [-22, 1], [-13, 4]], "#f4a040", { line: 0 }); d.ell(2, 1, 15, 4.5, "#d8dce4"); d.ell(11, 0, 4, 2.4, "#6ab8e8");
  }],
  ["astronaut", (d) => {
    tile(NIGHT, null)(d); stars(d); d.circle(20, 20, 14, "#3a7ae0", { line: 0 }); d.blob([[10, 12], [16, 8], [20, 12], [14, 16]], "#4aa860", { line: 0 });
    d.rect(-9, -6, 4, 13, "#c9cdd4", { r: 1 });
    for (const s of [-1, 1]) d.line([[s * 3, 10], [s * 4, 17]], 4, WHITE);
    d.line([[-5, 0], [-10, 7]], 3.6, WHITE); d.line([[5, 0], [10, -6]], 3.6, WHITE);
    d.rect(-6, -4, 12, 15, WHITE, { r: 3 }); d.rect(-3, 1, 6, 4, "#3a7ae0", { line: 0 });
    d.circle(0, -9, 6.5, WHITE); d.ell(0.5, -9, 4.4, 3.4, "#e8a040");
  }],
  ["carriage", (d) => {
    tile(SKYC, "#c8b88a", 12)(d);
    for (const x of [11, 16]) d.line([[x, 3], [x + 1, 12]], 1.4, "#5a3a24", { line: 0 });
    d.ell(14, 2, 6, 3.5, "#5a3a24"); d.line([[19, 1], [21, -5]], 2.6, "#5a3a24", { line: 0 }); d.ell(21.5, -6, 2.4, 1.6, "#5a3a24", { rot: 0.5 });
    for (const x of [9, 20]) d.line([[x, 3], [x - 1, 12]], 1.4, "#5a3a24", { line: 0 });
    d.line([[-4, 4], [10, 2]], 1, "#6b4a2a", { line: 0 });
    d.rect(-18, -10, 16, 13, "#2a3a5a", { r: 3 }); d.rect(-15, -7, 6, 5, "#cfe6f5", { line: 0 }); d.rect(-19, -12, 18, 2.4, "#1a2a48", { line: 0 });
    d.line([[-2, -3], [3, -3], [3, 3]], 0.8, "#1a2a48", { line: 0 });
    d.wheel(-15, 9, 5, { wood: true }); d.wheel(-3, 10, 3.8, { wood: true });
  }],
  ["caravan", (d) => {
    tile("#f6e2b0", null)(d); d.ell(-6, 22, 30, 14, "#e8c880", { line: 0 }); d.ell(18, 20, 18, 10, "#dcb870", { line: 0 });
    d.circle(14, -11, 3.5, "#f4a020", { line: 0 });
    camel(d, -13, 4, 1); camel(d, 1, 3, 0.85); camel(d, 13, 2, 0.7);
    d.rect(-15, -5, 3, 3, "#3a7ae0", { line: 0 }); d.circle(-13.5, -6.5, 1.3, SKIN, { line: 0 });
  }],
  ["rescueheli", (d) => {
    tile(SKYC, GRASS, 14)(d); d.line([[-6, 0], [-20, -3]], 2.4, "#f2c430"); d.circle(-20, -4, 3, null, { edge: INK, line: 0.6 });
    d.line([[3, -6], [3, -9]], 1, INK, { line: 0 }); d.line([[-14, -9], [20, -9]], 1, INK, { line: 0 });
    d.ell(4, 0, 10, 6, "#f2c430"); d.ell(9, -1, 4, 3, "#7ab8e8", { a0: -Math.PI / 2, a1: Math.PI / 2, close: true, line: 0 });
    d.rect(-1, -2, 2, 6, "#e0302c", { line: 0 }); d.rect(-3, 0, 6, 2, "#e0302c", { line: 0 });
    d.line([[-4, 9], [14, 9]], 0.9, INK, { line: 0 }); for (const x of [-1, 10]) d.line([[x, 5], [x, 9]], 0.7, INK, { line: 0 });
  }],
  ["motorcyclist", (d) => {
    tile(SKYC, ROAD, 13)(d); d.wheel(-11, 8, 5); d.wheel(11, 8, 5);
    d.poly([[-11, 8], [-4, 1], [7, 1], [11, 8], [4, 6], [-4, 6]], "#e0302c"); d.ell(2, 0, 5, 2.4, "#c0201c");
    d.line([[8, 0], [11, 8]], 1.2, "#5a5f68", { line: 0 });
    d.line([[-4, -1], [1, 5], [5, 6]], 2.6, "#3a3a44", { line: 0 }); d.line([[-4, -1], [-1, -10]], 4, "#3a3a44", { line: 0 }); d.line([[-1, -9], [7, -3]], 2, "#3a3a44", { line: 0 });
    d.circle(0, -13, 4, "#f2c430"); d.ell(2, -13, 2.4, 1.5, INK, { line: 0 });
  }],
  ["cyclist", (d) => {
    tile(SKYC, ROAD, 13)(d);
    for (const x of [-11, 11]) { d.circle(x, 7, 6, null, { edge: INK, line: 1.4 }); d.circle(x, 7, 0.8, INK, { line: 0 }); }
    d.line([[-11, 7], [-2, 7], [-5, -2], [8, -2], [-2, 7]], 1.2, "#2ea84a", { line: 0 }); d.line([[8, -2], [11, 7]], 1.2, "#2ea84a", { line: 0 }); d.line([[8, -2], [7, -5], [10, -5]], 1, INK, { line: 0 });
    d.line([[-5, -4], [-1, 2], [-2, 7]], 2.2, "#3a3a44", { line: 0 }); d.line([[-5, -4], [1, -12]], 3, "#3a7ae0", { line: 0 }); d.line([[1, -11], [8, -5]], 1.6, "#3a7ae0", { line: 0 });
    d.circle(3, -14, 2.8, SKIN); d.ell(3, -15.6, 3.4, 1.8, "#e0302c", { a0: Math.PI, a1: TAU, close: true });
  }],
  ["puncture", (d) => {
    tile(SKYC, ROAD, 12)(d);
    d.ell(-2, 9.5, 16, 3.2, "#2b2b33"); d.circle(-2, -1, 12, "#2b2b33"); d.ell(-2, 8.5, 13, 2.6, "#2b2b33", { line: 0 });
    d.circle(-2, -1, 6, SILVER); d.circle(-2, -1, 1.6, "#8a8f96", { line: 0 });
    d.line([[6, 8], [10, 4]], 1.2, "#c9cdd4", { line: 0.4 }); d.line([[9, 3], [11.5, 5.5]], 1.8, "#c9cdd4", { line: 0.4 });
    for (const [x0, y0, x1, y1] of [[13, 3, 19, 0], [13, 6, 20, 6], [12, 0, 16, -5]]) d.line([[x0, y0], [x1, y1]], 0.8, "#5a7ab8", { line: 0 });
  }],
  ["wintertyre", (d) => {
    tile("#e8f0f8", "#f4f8fb", 13)(d); d.circle(-3, 0, 13, "#2b2b33");
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; d.g.save(); d.g.translate(-3 + Math.cos(a) * 11, Math.sin(a) * 11); d.g.rotate(a); d.rect(-1.6, -1.8, 3.2, 3.6, "#4a4a54", { line: 0 }); d.line([[0, -1.6], [0, 1.6]], 0.4, "#2b2b33", { line: 0 }); d.g.restore(); }
    d.circle(-3, 0, 7, SILVER); d.circle(-3, 0, 2, "#8a8f96", { line: 0 });
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI; d.line([[15 + Math.cos(a) * 5, -11 + Math.sin(a) * 5], [15 - Math.cos(a) * 5, -11 - Math.sin(a) * 5]], 1, "#3a8ad8", { line: 0 }); }
  }],
  ["cablecar", (d) => {
    tile(SKYC, null)(d); d.poly([[-22, 18], [-10, -2], [-2, 6], [10, -10], [22, 6], [22, 18]], "#8d8aa0", { line: 0 }); d.poly([[6, -6], [10, -10], [14, -5], [10, -6]], WHITE, { line: 0 });
    d.line([[-22, -14], [22, -4]], 0.8, INK, { line: 0 }); d.line([[0, -9], [0, -3]], 0.8, INK, { line: 0 });
    d.rect(-6, -3, 12, 10, "#e0302c", { r: 2 }); d.rect(-4, -1, 3.5, 3.5, "#cfe6f5", { line: 0 }); d.rect(0.5, -1, 3.5, 3.5, "#cfe6f5", { line: 0 });
  }],
  ["sleepingbag", (d) => {
    tile(SKYC, GRASS, 4)(d); const B = [[-19, 8], [-17, 2], [8, 0], [18, 3], [19, 10], [10, 14], [-17, 14]];
    d.blob(B, "#4a8a5a"); for (const x of [-12, -6, 0]) d.line([[x, 1.4], [x, 14]], 0.6, "#2e6a3e", { line: 0 });
    d.ell(12, 6, 5, 4.5, "#2e6a3e"); d.circle(12.5, 6.5, 3, SKIN, { line: 0.5 }); d.line([[11, 6], [12.4, 6.4]], 0.5, INK, { line: 0 });
    d.line([[-17, 11], [6, 11]], 0.6, "#c9cdd4", { line: 0, dash: [1, 1] });
  }],
  ["tunnel", (d) => {
    tile(SKYC, null)(d); d.poly([[-22, 18], [-22, 0], [-8, -14], [4, -8], [14, -14], [22, -4], [22, 18]], "#7aa860", { line: 0 });
    d.ell(0, 18, 12, 15, "#b8b4aa", { a0: Math.PI, a1: TAU, close: true }); d.ell(0, 18, 8.5, 11, "#1e1e26", { a0: Math.PI, a1: TAU, close: true, line: 0 });
    d.circle(-3, 10, 0.8, "#f4e080", { line: 0 }); d.circle(3, 10, 0.8, "#f4e080", { line: 0 });
  }],
  ["underpass", (d) => {
    tile(SKYC, GRASS, -6)(d); d.rect(-22, -6, 44, 24, "#a8a39a", { line: 0 }); d.rect(-22, -6, 44, 3, "#5a5a64", { line: 0 });
    d.rect(4, -10, 12, 4, "#3a7ae0", { r: 1.5 }); d.circle(7, -6, 1.3, INK, { line: 0 }); d.circle(13, -6, 1.3, INK, { line: 0 });
    d.rect(-6, 2, 18, 16, "#3a3a44", { r: [7, 7, 0, 0], line: 0 }); d.rect(-4, 6, 14, 12, "#f0e6b8", { r: [5, 5, 0, 0], line: 0 });
    d.circle(3, 11, 1.4, INK, { line: 0 }); d.line([[3, 12.5], [3, 16], [1.5, 18]], 1, INK, { line: 0 }); d.line([[3, 16], [4.5, 18]], 1, INK, { line: 0 });
    for (let i = 0; i < 5; i++) d.rect(-22 + i * 3, -3 + i * 4.2, 13 - i * 3, 4.2, "#c4beb2", { line: 0.4 });
  }],
  ["restarea", (d) => {
    tile(SKYC, GRASS, 2)(d); d.rect(-22, 12, 44, 6, "#5a5a64", { line: 0 }); d.line([[-22, 15], [22, 15]], 0.7, WHITE, { line: 0, dash: [3, 3] });
    tree(d, 14, 0, 1.2); d.rect(-6, 1, 14, 2, "#8a5f3a", { line: 0.5 }); for (const x of [-4, 6]) d.line([[x, 3], [x - 1, 8]], 1, "#8a5f3a", { line: 0 }); d.rect(-6, 5, 14, 1.4, "#8a5f3a", { line: 0 });
    d.line([[-16, 12], [-16, -2]], 1, "#7a7f88", { line: 0 }); d.rect(-21, -14, 10, 12, "#2c62c8", { r: 1 });
    d.rect(-19, -9, 6, 1.2, WHITE, { line: 0 }); for (const x of [-18, -14]) d.line([[x, -8], [x, -5]], 0.8, WHITE, { line: 0 }); d.rect(-19, -12, 6, 1, WHITE, { line: 0 });
  }],
];
const FRAME = [[-22, -18], [22, -18], [22, 18], [-22, 18]];
const places = {
  bg(d, P) { d.rect(0, 0, 340, 200, P.dark ? "#2c2a3a" : "#f6f5fb", { line: 0 }); },
  parts: PLACES.map(([id, draw], i) => [id, 25 + (i % 7) * 48.3, 21 + Math.floor(i / 7) * 39.5, 1, (d) => d.inside(FRAME, () => draw(d), { poly: true }), { box: [-22, -18, 22, 18] }]),
};

export const STUFF = { fabrics, doorway, shipsides, postdesk, places };
