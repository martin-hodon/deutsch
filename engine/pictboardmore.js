// pictboardmore.js -- BOARDS added 2026-12-04 (engine/pictflat.js has what a board is; engine/pictboards.js gathers
// them), each thing built from plain geometric parts -- a body an ellipse, a leg a rounded bar, a rope a curve:
// STONES AND METALS (a shelf of samples: ingots with their symbol, ores, gems, rocks, and the stuff of the earth),
// RIDING (a horse and its tack -- saddle, stirrup, bridle, reins --, its rider with spur and whip, the stable, a
// horseshoe, the fodder) and FISHING (an angler on a jetty with rod, reel, line, float, hook and bait, the fish, a
// landing net; a fishing boat with its fisherman and net).
import { darker, lighter } from "./pictflat.js";
import { worker } from "./pictboardwork.js";

const INK = "#3a3a44", SKIN = "#f4cfae", WATER = "#4f9bd9";
const sky = (P) => (P.dark ? "#3a4a6e" : "#cfe6f5");

// ---- STONES AND METALS: a shelf of four rows ------------------------------------------------------------------------
// (an ingot: a bar seen from above-front, its top lighter; its chemical symbol stamped on it -- the same in every language)
const ingot = (col, sym) => (d) => {
  d.poly([[-17, 8], [17, 8], [13, -4], [-13, -4]], col); d.poly([[-13, -4], [13, -4], [10, -10], [-10, -10]], lighter(col, 0.4));
  if (sym) d.text(sym, 0, 2, 8, darker(col, 0.5));
};
const lump = (col, pts = [[-16, 8], [-14, -4], [-4, -12], [8, -10], [16, -2], [15, 8]]) => (d) => d.blob(pts, col);
const SAMPLES = [
  // (the metals)
  ["lead", ingot("#6f7782", "Pb")], ["zinc", ingot("#a9b4bd", "Zn")], ["brass", ingot("#c9a648", "")], ["platinum", ingot("#dfe2e6", "Pt")],
  ["nickel", ingot("#b9b6a4", "Ni")],
  ["mercury", (d) => { d.ell(0, 6, 15, 3.5, "#9aa1ab", { line: 0 }); for (const [x, y, r] of [[-6, 0, 6], [6, 2, 4.5], [0, -7, 3.2], [11, -5, 2.2]]) { d.circle(x, y, r, "#c9cdd4"); d.circle(x - r * 0.35, y - r * 0.35, r * 0.3, "#ffffff", { line: 0 }); } d.text("Hg", -12, -9, 7, INK); }],
  ["rust", (d) => { d.rect(-16, -9, 32, 18, "#8a8f96", { r: 1 }); for (const [x, y, rx, ry] of [[-8, -2, 7, 5], [6, 3, 8, 4], [9, -5, 4, 3], [-11, 5, 4, 3]]) d.ell(x, y, rx, ry, "#b5531c", { line: 0 }); }],
  ["ore", (d) => { lump("#6d6a66")(d); for (const [x, y] of [[-8, 0], [2, -5], [8, 2], [-2, 4], [10, -3]]) d.poly([[x - 2, y], [x, y - 2.5], [x + 2.5, y], [x, y + 2]], "#d9b84a", { line: 0 }); }],
  ["magnet", (d) => { d.line([[-9, 9], [-9, -2]], 7, "#d23a32", { line: 0 }); d.line([[9, 9], [9, -2]], 7, "#d23a32", { line: 0 }); d.arc(0, -2, 9, Math.PI, 2 * Math.PI, 7, "#d23a32"); for (const x of [-9, 9]) d.rect(x - 3.5, 7, 7, 5, "#c9cdd4", { line: 0 }); }],
  ["sulphur", (d) => { lump("#e8d23a")(d); d.text("S", 0, 0, 9, "#8a7a10"); }],
  // (the gems and crystals)
  ["crystal", (d) => { for (const [x, h, w] of [[-8, 18, 5], [0, 24, 6], [8, 16, 5]]) d.poly([[x - w, 10], [x - w, 10 - h + 5], [x, 10 - h], [x + w, 10 - h + 5], [x + w, 10]], "#cfe8f6", { a: 0.9 }); d.ell(0, 10, 16, 3, "#8a8f96", { line: 0 }); }],
  ["quartz", (d) => { for (const [x, h, r] of [[-7, 16, -0.25], [2, 22, 0], [10, 14, 0.3]]) { d.g.save(); d.g.translate(x, 10); d.g.rotate(r); d.poly([[-4, 0], [-4, -h + 5], [0, -h], [4, -h + 5], [4, 0]], "#f3eef6"); d.line([[0, -h], [0, 0]], 0.6, "#c9bfd6", { line: 0 }); d.g.restore(); } }],
  ["emerald", (d) => { d.poly([[-10, -10], [10, -10], [14, -4], [14, 4], [10, 10], [-10, 10], [-14, 4], [-14, -4]], "#1e9a5a"); d.rect(-7, -6, 14, 12, "#38c47a", { line: 0.6 }); }],
  ["gem", (d) => { d.poly([[-14, -4], [-8, -11], [8, -11], [14, -4], [0, 12]], "#d8344a"); d.line([[-14, -4], [14, -4]], 0.8, "#8a1a2a", { line: 0 }); for (const x of [-4, 4]) d.line([[x, -11], [x * 1.6, -4], [0, 12]], 0.8, "#8a1a2a", { line: 0 }); d.poly([[-6, -9], [-2, -9], [-5, -5]], "#ffffff", { line: 0 }); }],
  ["amber", (d) => { d.blob([[-13, 6], [-11, -6], [0, -12], [11, -6], [13, 6], [0, 11]], "#e8a02a", { a: 0.95 }); d.ell(0, 0, 3, 1.6, "#5a3410", { line: 0 }); for (const s of [-1, 1]) d.line([[0, 0], [s * 5, -3]], 0.8, "#5a3410", { line: 0 }); d.circle(-6, -5, 2, "#fff1c0", { line: 0 }); }],
  ["diamondcut", (d) => { d.poly([[-14, -3], [-8, -10], [8, -10], [14, -3], [0, 12]], "#e8f4fb"); d.line([[-14, -3], [14, -3]], 0.8, "#9ab8cc", { line: 0 }); for (const x of [-4, 4]) d.line([[x, -10], [x * 1.6, -3], [0, 12]], 0.8, "#9ab8cc", { line: 0 }); }],
  ["mica", (d) => { for (let i = 0; i < 4; i++) d.poly([[-14 + i, 6 - i * 4], [12 + i, 4 - i * 4], [14 - i, 0 - i * 4], [-12 - i, 2 - i * 4]], i % 2 ? "#d6d0bf" : "#e9e4d6", { line: 0.6 }); }],
  // (the rocks)
  ["marble", (d) => { d.rect(-16, -10, 32, 20, "#f2f0ec", { r: 1 }); d.curve([[-14, -6], [-4, -2], [2, 4], [14, 6]], 0.9, "#a8a4ae", { line: 0 }); d.curve([[-8, 8], [0, 2], [10, -8]], 0.7, "#c2bec8", { line: 0 }); }],
  ["granite", (d) => { d.rect(-16, -10, 32, 20, "#b8b2ae", { r: 1 }); for (let i = 0; i < 26; i++) d.circle(-13 + (i * 37) % 27, -7 + (i * 53) % 15, 1 + (i % 3) * 0.4, ["#3a3a44", "#e6dcd6", "#c98a7a"][i % 3], { line: 0 }); }],
  ["sandstone", (d) => { d.rect(-16, -10, 32, 20, "#e0b880", { r: 2 }); for (const y of [-4, 2, 7]) d.line([[-15, y], [15, y + 1]], 0.8, "#c49a60", { line: 0 }); }],
  ["limestone", (d) => { d.rect(-16, -10, 32, 20, "#ece4cc", { r: 2 }); d.arc(-6, 0, 4, 0, 5, 0.8, "#c8bc98"); d.arc(7, -3, 3, 1, 6, 0.8, "#c8bc98"); d.arc(4, 5, 2, 0, 5, 0.8, "#c8bc98"); }],
  ["slag", (d) => { lump("#4a4642")(d); for (const [x, y, r] of [[-6, 0, 2], [3, -5, 1.6], [8, 3, 2.2], [-2, 5, 1.3]]) d.circle(x, y, r, "#26231f", { line: 0 }); }],
  ["alabaster", (d) => { d.blob([[-8, 10], [-11, 0], [-6, -8], [-7, -12], [7, -12], [6, -8], [11, 0], [8, 10]], "#f6f1e6"); d.ell(0, -12, 7, 2, "#e6dfd0"); }],
  // (the stuff of the earth)
  ["clay", lump("#b8643c", [[-15, 8], [-13, -2], [-6, -9], [6, -9], [13, -2], [15, 8]])],
  ["gravel", (d) => { for (let i = 0; i < 18; i++) d.ell(-12 + (i * 29) % 25, 8 - Math.floor(i / 6) * 5 - (i % 3), 3, 2.2, ["#9a948c", "#b8b0a4", "#7a746c"][i % 3], { line: 0.5 }); }],
  ["charcoal", (d) => { for (const [x, y, r] of [[-6, 4, -0.3], [4, 6, 0.2], [0, -2, 0.1]]) { d.g.save(); d.g.translate(x, y); d.g.rotate(r); d.rect(-12, -3, 24, 6, "#2a2826", { r: 2 }); d.line([[-10, -1], [10, -1]], 0.6, "#5a5652", { line: 0 }); d.g.restore(); } }],
  ["peat", (d) => { for (const [x, y] of [[-8, 4], [8, 4], [0, -5]]) d.rect(x - 8, y - 4, 16, 8, "#4a3424", { r: 1 }); }],
  ["wax", (d) => { d.rect(-12, -8, 24, 18, "#f4e2a0", { r: 2 }); d.blob([[-12, -8], [-8, -11], [8, -11], [12, -8], [10, -2], [6, -6], [2, 0], [-2, -6], [-8, -1]], "#fbefc4", { line: 0 }); }],
  ["tar", (d) => { d.blob([[-16, 6], [-12, -2], [-2, -4], [8, -6], [16, 2], [10, 9], [-6, 10]], "#1c1a1e"); d.ell(-3, 0, 6, 1.6, "#5a5862", { line: 0 }); }],
];
const minerals = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#2c2a3a" : "#efe9df", { line: 0 });
    for (const y of [48, 98, 148, 198]) d.rect(6, y - 4, 328, 6, P.dark ? "#6b5a4a" : "#b88a5a", { line: 0 });
  },
  parts: SAMPLES.map(([id, draw], i) => [id, 26 + (i % 7) * 48, 32 + Math.floor(i / 7) * 50, 1, draw]),
  groups: { metals: ["lead", "zinc", "brass", "platinum", "nickel", "mercury"], gems: ["emerald", "gem", "diamondcut", "amber", "crystal", "quartz"], rocks: ["marble", "granite", "sandstone", "limestone"] },
};

// ---- RIDING: the stable, the horse and its tack, the rider ---------------------------------------------------------
const HORSE = "#8a5a33", MANE = "#3a2a1c", LEATHER = "#5a3420", STEELC = "#9aa1ab";
const riding = {
  bg(d, P) { d.rect(0, 0, 340, 200, sky(P), { line: 0 }); d.rect(0, 176, 340, 24, P.dark ? "#4a5a3a" : "#b9cf8e", { line: 0 }); },
  parts: [
    ["stable", 0, 0, 1, (d) => {
      d.rect(8, 76, 104, 102, "#a9784b"); for (let x = 14; x < 112; x += 9) d.line([[x, 78], [x, 176]], 0.8, "#8a5f3a", { line: 0 });
      d.poly([[0, 80], [60, 40], [120, 80]], "#9a3a2a"); d.rect(36, 112, 40, 64, "#3a2a20"); d.rect(36, 144, 40, 32, "#b0844f"); d.line([[36, 144], [76, 176]], 2, "#8a5f3a", { line: 0 }); d.line([[76, 144], [36, 176]], 2, "#8a5f3a", { line: 0 });
    }, { box: [8, 40, 112, 178] }],
    ["horseshoe", 0, 0, 1, (d) => { d.arc(22, 100, 8, Math.PI * 0.95, Math.PI * 2.05, 4.5, STEELC); for (const a of [3.4, 4.1, 5.3, 6.0]) d.circle(22 + Math.cos(a) * 8, 100 + Math.sin(a) * 8, 0.9, INK, { line: 0 }); }, { box: [12, 88, 32, 106] }],
    ["cowbell", 0, 0, 1, (d) => { d.line([[96, 92], [96, 98]], 1.5, LEATHER, { line: 0 }); d.poly([[91, 112], [93, 99], [99, 99], [101, 112]], "#c9a648"); d.circle(96, 113, 1.6, INK, { line: 0 }); }, { box: [88, 90, 104, 116] }],
    ["fodder", 0, 0, 1, (d) => { d.poly([[120, 162], [158, 162], [154, 176], [124, 176]], "#8a5f3a"); for (let i = 0; i < 12; i++) d.line([[124 + i * 3, 164], [122 + i * 3.2, 154 - (i % 3) * 3]], 1.2, "#e6c84e", { line: 0 }); }, { box: [118, 150, 160, 178] }],
    ["horse", 0, 0, 1, (d) => {
      d.curve([[160, 122], [152, 140], [150, 162]], 7, MANE, { line: 0 });
      for (const [x0, x1] of [[176, 172], [218, 214]]) { d.line([[x0, 132], [x1, 172]], 7, darker(HORSE, 0.85), { line: 0 }); d.rect(x1 - 4, 170, 9, 6, MANE, { r: 1 }); }
      d.ell(200, 126, 44, 19, HORSE);
      d.poly([[228, 120], [236, 108], [254, 80], [266, 86], [254, 122], [238, 136]], HORSE, { line: 0 });
      d.ell(270, 92, 20, 9.5, HORSE, { rot: 0.72 }); d.circle(280, 103, 6, darker(HORSE, 0.85));
      d.poly([[256, 76], [258, 66], [262, 75]], HORSE); d.circle(266, 86, 1.6, INK, { line: 0 }); d.circle(283, 104, 1.2, INK, { line: 0 });
      d.curve([[254, 78], [246, 92], [238, 106], [230, 116]], 5, MANE, { line: 0 });
      for (const [x0, x1] of [[186, 190], [228, 232]]) { d.line([[x0, 132], [x1, 172]], 7, HORSE, { line: 0 }); d.rect(x1 - 4, 170, 9, 6, MANE, { r: 1 }); }
    }, { box: [150, 66, 290, 178] }],
    ["saddle", 0, 0, 1, (d) => { d.rect(184, 110, 34, 18, "#2c4a8a", { r: 3 }); d.blob([[186, 112], [188, 104], [196, 108], [208, 108], [214, 100], [218, 108], [212, 116], [190, 116]], LEATHER); }, { box: [182, 98, 220, 130] }],
    ["rider", 0, 0, 1, (d) => {
      d.line([[198, 106], [212, 120]], 7, "#e8e2d0", { line: 0 }); d.line([[212, 120], [204, 146]], 6, "#e8e2d0", { line: 0 }); d.rect(198, 142, 11, 8, INK, { r: 2 });
      d.rect(192, 72, 15, 36, "#b0302c", { r: 5 }); d.line([[203, 78], [216, 90], [226, 92]], 5, "#b0302c", { line: 0 }); d.circle(227, 92, 3, SKIN);
      d.rect(197, 64, 5, 7, SKIN, { line: 0 }); d.circle(200, 58, 8, SKIN); d.circle(203, 57, 1.1, INK, { line: 0 }); d.arc(203, 61, 2.2, 0.4, 2.6, 0.9, "#b8604a");
      d.blob([[191, 58], [192, 48], [200, 45], [209, 49], [210, 56]], INK); d.line([[206, 54], [214, 55]], 2, INK, { line: 0 });
    }, { box: [190, 44, 230, 150] }],
    ["stirrup", 0, 0, 1, (d) => { d.line([[200, 116], [202, 144]], 2, LEATHER, { line: 0 }); d.poly([[196, 152], [198, 144], [207, 144], [209, 152]], null, { edge: STEELC, line: 2 }); }, { box: [194, 114, 212, 154] }],
    ["spur", 0, 0, 1, (d) => { d.line([[198, 147], [192, 148]], 1.5, STEELC, { line: 0 }); d.circle(190, 148, 2.6, null, { edge: STEELC, line: 1.2 }); }, { box: [184, 142, 200, 154] }],
    ["bridle", 0, 0, 1, (d) => { d.line([[258, 80], [276, 102]], 1.8, LEATHER, { line: 0 }); d.line([[264, 92], [280, 92]], 1.8, LEATHER, { line: 0 }); d.line([[256, 82], [262, 78]], 1.8, LEATHER, { line: 0 }); d.circle(278, 102, 2, STEELC, { line: 0 }); }, { box: [254, 76, 284, 106] }],
    ["reins", 0, 0, 1, (d) => d.curve([[227, 92], [246, 104], [262, 106], [278, 102]], 1.6, LEATHER, { line: 0 }), { box: [224, 88, 280, 108] }],
    ["whip", 0, 0, 1, (d) => { d.line([[226, 94], [244, 62]], 1.6, INK, { line: 0 }); d.curve([[244, 62], [250, 56], [256, 60]], 0.8, INK, { line: 0 }); }, { box: [222, 52, 258, 96] }],
  ],
  groups: { tack: ["saddle", "stirrup", "bridle", "reins"] },
};

// ---- FISHING: the jetty and the angler, the boat and the fisherman --------------------------------------------------
const fishing = {
  bg(d, P) {
    d.rect(0, 0, 340, 96, sky(P), { line: 0 });
    d.rect(0, 94, 340, 106, WATER, { water: true, line: 0 });
    d.blob([[-10, 118], [30, 112], [70, 122], [84, 150], [78, 210], [-10, 210]], P.dark ? "#3d5a3a" : "#9fcf84", { line: 0 });
  },
  parts: [
    ["jetty", 0, 0, 1, (d) => { for (const x of [86, 116, 146]) d.rect(x, 128, 5, 30, "#6b4a2a", { line: 0 }); d.rect(60, 124, 96, 7, "#a9784b"); for (let x = 66; x < 156; x += 10) d.line([[x, 124], [x, 131]], 0.8, "#8a5f3a", { line: 0 }); }, { box: [60, 122, 156, 158] }],
    ["angler", 0, 0, 1, (d) => { d.g.save(); d.g.translate(128, 124); d.g.scale(0.46, 0.46); worker(d, { shirt: "#5a7a3a", legs: "#4a4a58", hat: "straw", raise: true }); d.g.restore(); }, { box: [116, 72, 142, 126] }],
    ["rod", 0, 0, 1, (d) => d.line([[138, 82], [222, 46]], 2, "#3a2a1c", { line: 0 }), { box: [136, 42, 224, 86] }],
    ["reel", 0, 0, 1, (d) => { d.circle(146, 82, 4.5, "#c9cdd4"); d.circle(146, 82, 1.5, INK, { line: 0 }); d.line([[146, 82], [150, 86]], 1.2, INK, { line: 0 }); }, { box: [140, 76, 152, 88] }],
    ["line", 0, 0, 1, (d) => { d.curve([[222, 46], [226, 80], [228, 110]], 0.7, INK, { line: 0 }); d.line([[228, 112], [228, 152]], 0.7, INK, { line: 0 }); }, { box: [218, 44, 234, 152] }],
    ["float", 0, 0, 1, (d) => { d.ell(228, 108, 3.5, 5, "#e0302c"); d.ell(228, 112, 3.5, 2.5, "#ffffff", { line: 0 }); }, { box: [222, 100, 234, 116] }],
    ["hook", 0, 0, 1, (d) => { d.line([[228, 152], [228, 160]], 1.2, STEELC, { line: 0 }); d.arc(225, 160, 3, 0, Math.PI, 1.2, STEELC); }, { box: [220, 150, 234, 166] }],
    ["bait", 0, 0, 1, (d) => d.curve([[226, 158], [222, 162], [224, 166], [229, 164]], 2.2, "#e08a8a", { line: 0 }), { box: [218, 154, 232, 170] }],
    ["fish", 0, 0, 1, (d) => { d.ell(262, 166, 15, 6.5, "#7a9ab0"); d.poly([[276, 166], [286, 159], [286, 173]], "#6a8aa0"); d.circle(253, 164, 1.4, INK, { line: 0 }); d.line([[262, 160], [266, 156], [270, 160]], 1, "#6a8aa0", { line: 0 }); }, { box: [244, 154, 288, 176] }],
    ["landingnet", 0, 0, 1, (d) => { d.line([[96, 124], [74, 104]], 2, "#6b4a2a", { line: 0 }); d.ell(68, 98, 9, 6, null, { edge: INK, line: 1.2 }); d.inside([[59, 98], [77, 98], [70, 114], [64, 114]], () => { for (let i = 0; i < 8; i++) { d.line([[58 + i * 3, 96], [62 + i * 2, 116]], 0.5, INK, { line: 0 }); d.line([[56, 100 + i * 2], [80, 100 + i * 2]], 0.5, INK, { line: 0 }); } }, { poly: true }); }, { box: [56, 90, 98, 126] }],
    ["fishingboat", 0, 0, 1, (d) => { d.poly([[244, 98], [336, 98], [326, 116], [252, 116]], "#c0392b"); d.rect(296, 78, 22, 20, "#f4f2ea"); d.rect(300, 82, 6, 6, "#9fd3f2", { line: 0.6 }); d.line([[308, 78], [308, 56]], 2, "#6b4a2a", { line: 0 }); d.line([[244, 102], [336, 102]], 1.5, "#f4f2ea", { line: 0 }); }, { box: [244, 54, 336, 118] }],
    ["fisherman", 0, 0, 1, (d) => { d.g.save(); d.g.translate(276, 98); d.g.scale(0.38, 0.38); worker(d, { shirt: "#f2c430", legs: "#f2c430", hat: "peak", hatc: "#f2c430", beard: true, hair: "#8a7a6a" }); d.g.restore(); }, { box: [266, 56, 288, 100] }],
    ["fishingnet", 0, 0, 1, (d) => { d.line([[252, 100], [240, 92]], 1.5, "#6b4a2a", { line: 0 }); const N = [[240, 92], [252, 104], [262, 140], [236, 146]]; d.poly(N, null, { edge: "#8a7a5a", line: 1 }); d.inside(N, () => { for (let i = 0; i < 10; i++) { d.line([[230 + i * 4, 88], [236 + i * 4, 150]], 0.6, "#8a7a5a", { line: 0 }); d.line([[228, 92 + i * 6], [266, 96 + i * 6]], 0.6, "#8a7a5a", { line: 0 }); } }, { poly: true }); }, { box: [234, 88, 264, 148] }],
  ],
  groups: { angling: ["rod", "reel", "line", "float", "hook", "bait"] },
};

// ---- LANDFORMS: a wall of 35 small views, each a sky, a ground and the one thing; the coasts seen from above as on a map
const SKYC = "#cfe6f5", GRASS = "#9fcf84", ROCK = "#8d8aa0", SAND = "#e8d29a", SNOW = "#f4f8fb", ICE = "#bfe0f2", MUD = "#6b5a3a", TREE = "#2f7a3a";
const tile = (top, ground, gy = 6) => (d) => { d.rect(-22, -18, 44, 36, top, { line: 0 }); if (ground) d.rect(-22, gy, 44, 18 - gy, ground, { line: 0 }); };
const pine = (d, x, y, s = 1) => { d.rect(x - 0.8 * s, y, 1.6 * s, 3 * s, "#6b4a2a", { line: 0 }); d.poly([[x - 4 * s, y + 0.5], [x, y - 9 * s], [x + 4 * s, y + 0.5]], TREE, { line: 0 }); };
const round = (d, x, y, s = 1, c = "#4f9a46") => { d.rect(x - 0.8 * s, y - 2 * s, 1.6 * s, 5 * s, "#6b4a2a", { line: 0 }); d.circle(x, y - 5 * s, 4.5 * s, c, { line: 0 }); };
const palm = (d, x, y) => { d.curve([[x, y], [x + 1, y - 7], [x + 3, y - 13]], 1.6, "#8a6a3a", { line: 0 }); for (const a of [-2.6, -1.9, -1.2, -0.5]) d.curve([[x + 3, y - 13], [x + 3 + Math.cos(a) * 5, y - 15 + Math.sin(a) * 2], [x + 3 + Math.cos(a) * 8, y - 11 + Math.sin(a) * 2]], 1.4, TREE, { line: 0 }); };
const FRAME = [[-22, -18], [22, -18], [22, 18], [-22, 18]];
const map = (d) => d.rect(-22, -18, 44, 36, WATER, { line: 0 });
const LANDFORMS = [
  ["spring", (d) => { tile(SKYC, GRASS)(d); d.blob([[-20, 8], [-18, -6], [-8, -10], [2, -4], [4, 8]], ROCK, { line: 0 }); d.ell(10, 12, 11, 3.5, WATER, { line: 0 }); d.curve([[2, 4], [6, 5], [8, 10]], 2.2, WATER, { line: 0 }); d.circle(4, 3, 1.5, "#ffffff", { line: 0 }); }],
  ["canal", (d) => { tile(SKYC, GRASS, -2)(d); d.poly([[-3, -2], [3, -2], [16, 18], [-16, 18]], "#a8a39a", { line: 0 }); d.poly([[-2, -2], [2, -2], [12, 18], [-12, 18]], WATER, { line: 0 }); for (const x of [-14, 14]) round(d, x, 4, 0.8); }],
  ["primeval", (d) => { tile(SKYC, "#3e6a34", 4)(d); for (const [x, y, s] of [[-16, 6, 1.4], [-4, 4, 1.7], [10, 6, 1.5], [18, 2, 1.2]]) { d.rect(x - s, y - 6, 2 * s, 14, "#5a3e24", { line: 0 }); d.circle(x, y - 10 * s / 1.4, 7 * s, "#2c5a26", { line: 0 }); } for (const x of [-10, 4, 14]) d.curve([[x, -10], [x + 1, -2], [x - 1, 6]], 0.8, "#6a9a3a", { line: 0 }); }],
  ["jungle", (d) => { tile("#9fd0a8", "#2f6a2a", 6)(d); palm(d, -12, 12); palm(d, 8, 10); for (const [x, y, r] of [[-18, 8, 6], [-4, 10, 7], [16, 12, 6], [2, 4, 4]]) d.circle(x, y, r, "#3f8a34", { line: 0 }); d.ell(-2, 2, 3, 1.6, "#e0302c", { line: 0 }); }],
  ["undergrowth", (d) => { tile(SKYC, GRASS)(d); for (const x of [-14, 6]) d.rect(x - 1.5, -16, 3, 24, "#6b4a2a", { line: 0 }); d.circle(-14, -16, 8, TREE, { line: 0 }); d.circle(6, -16, 9, TREE, { line: 0 }); for (const [x, r] of [[-18, 6], [-8, 7], [2, 6], [12, 7], [20, 5]]) d.circle(x, 8, r, "#5a9a3e", { line: 0 }); }],
  ["meadow", (d) => { tile(SKYC, GRASS, -2)(d); for (let i = 0; i < 16; i++) d.circle(-19 + (i * 23) % 39, 2 + (i * 7) % 15, 1.4, ["#ffffff", "#f4c430", "#e0525c", "#a26bd6"][i % 4], { line: 0 }); }],
  ["grove", (d) => { tile(SKYC, GRASS)(d); for (const [x, y, s] of [[-12, 8, 1], [-2, 6, 1.2], [9, 9, 1], [16, 6, 0.8], [-18, 6, 0.8]]) round(d, x, y, s); }],
  ["mound", (d) => { tile(SKYC, GRASS, 10)(d); d.ell(0, 10, 15, 9, "#8a6a44", { a0: Math.PI, a1: 2 * Math.PI, close: true, line: 0 }); d.ell(0, 10, 15, 9, "#9fcf84", { a0: Math.PI * 1.15, a1: Math.PI * 1.85, line: 0 }); }],
  ["plateau", (d) => { tile("#f2d9b0", "#d9a466", 10)(d); d.poly([[-20, 10], [-14, -6], [12, -6], [18, 10]], "#b8643c", { line: 0 }); d.rect(-14, -7, 26, 2.5, "#c98a5a", { line: 0 }); }],
  ["clearing", (d) => { d.rect(-22, -18, 44, 36, "#2c5a26", { line: 0 }); d.ell(0, 0, 13, 9, GRASS, { line: 0 }); for (const [x, y] of [[-18, -12], [-6, -14], [8, -14], [18, -10], [20, 4], [16, 14], [2, 14], [-12, 14], [-20, 2]]) d.circle(x, y, 4.5, "#3f7a34", { line: 0 }); }],
  ["ditch", (d) => { tile(SKYC, GRASS, 0)(d); d.poly([[-12, 0], [12, 0], [4, 14], [-4, 14]], MUD, { line: 0 }); d.rect(-4, 10, 8, 4, WATER, { line: 0 }); }],
  ["cliff", (d) => { tile(SKYC, WATER, 8)(d); d.poly([[-22, -8], [4, -8], [6, 0], [2, 8], [6, 18], [-22, 18]], ROCK, { line: 0 }); d.rect(-22, -10, 26, 3, GRASS, { line: 0 }); d.ell(8, 9, 4, 1.2, "#ffffff", { line: 0 }); }],
  ["crevasse", (d) => { tile(SKYC, SNOW, -4)(d); d.poly([[-6, -4], [6, -4], [2, 18], [-1, 18]], "#2c5a8a", { line: 0 }); d.poly([[-6, -4], [-1, -4], [-1, 18]], "#7ab8e0", { line: 0 }); }],
  ["landslide", (d) => { tile(SKYC, GRASS, 12)(d); d.poly([[-22, -14], [22, 12], [-22, 12]], "#7aa860", { line: 0 }); d.poly([[-14, -9], [-4, -3], [14, 12], [-8, 12]], "#8a6a44", { line: 0 }); for (const [x, y, r] of [[2, 6, 2.4], [8, 9, 2], [-4, 4, 1.8], [12, 11, 1.6]]) d.circle(x, y, r, ROCK, { line: 0 }); }],
  ["bog", (d) => { tile(SKYC, "#5a6a3a", 4)(d); d.ell(2, 11, 14, 4, "#4a5a52", { line: 0 }); for (const x of [-16, -12, 14, 18]) { d.line([[x, 8], [x, -2]], 1, "#6a7a3a", { line: 0 }); d.ell(x, -2, 1, 2.5, "#6b4a2a", { line: 0 }); } }],
  ["tundra", (d) => { tile("#dfe8f0", "#a6ab8a", 4)(d); for (const [x, y, r] of [[-12, 10, 5], [6, 8, 4], [16, 13, 4]]) d.ell(x, y, r, 1.6, SNOW, { line: 0 }); for (const x of [-4, 12]) d.circle(x, 4, 2, "#7a7a5a", { line: 0 }); }],
  ["savannah", (d) => { tile("#f6e2b0", "#d9be6a", 6)(d); d.line([[6, 6], [6, -4]], 1.6, "#6b4a2a", { line: 0 }); d.ell(6, -6, 12, 3, "#5a7a2a", { line: 0 }); for (let i = 0; i < 9; i++) d.line([[-20 + i * 5, 16], [-19 + i * 5, 11]], 0.8, "#b89a40", { line: 0 }); }],
  ["moor", (d) => { tile("#c9ced8", "#7a6a4a", 2)(d); for (const [x, y] of [[-10, 8], [8, 12]]) d.ell(x, y, 7, 2, "#3a3a44", { line: 0 }); for (const x of [-18, 0, 16]) d.ell(x, 4, 4, 2, "#a89a5a", { line: 0 }); }],
  ["heath", (d) => { tile(SKYC, "#8a9a5a", 4)(d); for (let i = 0; i < 20; i++) d.circle(-19 + (i * 17) % 39, 6 + (i * 5) % 11, 2, ["#a2559a", "#c07ab8", "#7a4a8a"][i % 3], { line: 0 }); }],
  ["quicksand", (d) => { tile(SKYC, SAND, -2)(d); for (const r of [3, 7, 11]) d.ell(0, 8, r, r * 0.35, null, { edge: "#b89a5a", line: 0.8 }); d.line([[3, 8], [6, -2]], 1.4, "#6b4a2a", { line: 0 }); }],
  ["rockface", (d) => { tile(SKYC, null)(d); d.poly([[-22, 18], [-22, -18], [12, -18], [8, -4], [14, 6], [10, 18]], ROCK, { line: 0 }); for (const pts of [[[-10, -14], [-6, -4], [-8, 6]], [[0, -10], [2, 2]], [[-16, 4], [-12, 14]]]) d.line(pts, 0.8, "#6a677c", { line: 0 }); }],
  ["avalanche", (d) => { tile(SKYC, null)(d); d.poly([[-22, 18], [-6, -16], [22, 18]], ROCK, { line: 0 }); d.poly([[-10, -8], [-6, -16], [-2, -8]], SNOW, { line: 0 }); for (const [x, y, r] of [[-2, -2, 4], [3, 4, 5.5], [9, 10, 6.5], [15, 15, 6]]) d.circle(x, y, r, SNOW, { line: 0 }); }],
  ["glacier", (d) => { tile(SKYC, null)(d); d.poly([[-22, 18], [-22, -4], [-8, -16], [0, -6], [10, -16], [22, -4], [22, 18]], ROCK, { line: 0 }); d.poly([[-6, -12], [8, -12], [6, 18], [-8, 18]], ICE, { line: 0 }); for (const y of [-2, 6, 14]) d.line([[-6, y], [5, y + 1]], 0.6, "#8ab8d6", { line: 0 }); }],
  ["oasis", (d) => { tile("#f6e2b0", SAND, 4)(d); d.ell(-2, 12, 12, 3.5, WATER, { line: 0 }); palm(d, -12, 10); palm(d, 6, 9); }],
  ["reef", (d) => { d.rect(-22, -18, 44, 36, "#4fb0d0", { line: 0 }); d.rect(-22, -18, 44, 6, SKYC, { line: 0 }); d.rect(-22, 14, 44, 4, SAND, { line: 0 }); for (const [x, c] of [[-14, "#e0606a"], [-4, "#f4a040"], [6, "#c070c0"], [15, "#e0606a"]]) { d.line([[x, 15], [x, 4]], 2, c, { line: 0 }); d.line([[x, 9], [x - 4, 3]], 1.6, c, { line: 0 }); d.line([[x, 7], [x + 4, 1]], 1.6, c, { line: 0 }); } }],
  ["geyser", (d) => { tile(SKYC, "#b8a888", 10)(d); d.rect(-1.5, -12, 3, 22, "#f4f8fb", { line: 0 }); for (const [x, y, r] of [[0, -14, 5], [-4, -10, 3.5], [4, -11, 4]]) d.circle(x, y, r, "#f4f8fb", { line: 0 }); d.ell(0, 11, 8, 2, "#7ab8d6", { line: 0 }); }],
  ["iceberg", (d) => { d.rect(-22, -18, 44, 18, SKYC, { line: 0 }); d.rect(-22, 0, 44, 18, "#3f86c4", { line: 0 }); d.poly([[-14, 18], [-18, 8], [-10, 0], [12, 0], [18, 10], [10, 18]], "#9fd0ec", { line: 0 }); d.poly([[-8, 0], [-4, -12], [2, -8], [6, -14], [10, 0]], SNOW, { line: 0 }); }],
  ["dam", (d) => { tile(SKYC, GRASS, 4)(d); d.rect(-22, 0, 18, 18, WATER, { line: 0 }); d.poly([[-6, -4], [2, -4], [8, 18], [-6, 18]], "#b8b4aa", { line: 0 }); d.rect(8, 12, 14, 6, WATER, { line: 0 }); }],
  // (seen from above)
  ["bay", (d) => { map(d); d.poly([[-22, -18], [22, -18], [22, 18], [12, 18], [10, 4], [0, -2], [-10, 4], [-12, 18], [-22, 18]], GRASS, { line: 0 }); }],
  ["lagoon", (d) => { map(d); d.blob([[-18, -14], [18, -14], [16, 0], [12, 10], [-14, 10], [-18, 0]], SAND, { line: 0 }); d.ell(0, -2, 11, 6, "#7ad0d8", { line: 0 }); }],
  ["delta", (d) => { d.rect(-22, -18, 44, 36, GRASS, { line: 0 }); d.rect(-22, 8, 44, 10, WATER, { line: 0 }); d.line([[0, -18], [0, -4]], 3, WATER, { line: 0 }); for (const x of [-14, -5, 5, 14]) d.curve([[0, -4], [x * 0.5, 2], [x, 9]], 1.6, WATER, { line: 0 }); }],
  ["rivermouth", (d) => { d.rect(-22, -18, 44, 36, GRASS, { line: 0 }); d.rect(-22, 6, 44, 12, WATER, { line: 0 }); d.poly([[-3, -18], [3, -18], [8, 7], [-8, 7]], WATER, { line: 0 }); }],
  ["fjord", (d) => { d.rect(-22, -18, 44, 36, "#8d8aa0", { line: 0 }); d.rect(-22, 10, 44, 8, WATER, { line: 0 }); d.poly([[-4, -16], [0, -16], [4, -4], [2, 10], [-4, 10], [-2, -4]], WATER, { line: 0 }); }],
  ["peninsula", (d) => { map(d); d.rect(-22, -18, 44, 8, GRASS, { line: 0 }); d.blob([[-6, -12], [6, -12], [8, 4], [2, 14], [-4, 12], [-8, 2]], GRASS, { line: 0 }); }],
  ["cape", (d) => { map(d); d.poly([[-22, -18], [8, -18], [0, -6], [10, 6], [-22, 14]], GRASS, { line: 0 }); d.poly([[10, 6], [14, 9], [8, 10]], GRASS, { line: 0 }); d.rect(8, 3, 2, 5, "#ffffff", { line: 0 }); d.rect(8, 3, 2, 1.5, "#e0302c", { line: 0 }); }],
];
const landforms = {
  bg(d, P) { d.rect(0, 0, 340, 200, P.dark ? "#2c2a3a" : "#f6f5fb", { line: 0 }); },
  parts: LANDFORMS.map(([id, draw], i) => [id, 25 + (i % 7) * 48.3, 21 + Math.floor(i / 7) * 39.5, 1, (d) => d.inside(FRAME, () => draw(d), { poly: true }), { box: [-22, -18, 22, 18] }]),
  groups: { coasts: ["bay", "lagoon", "delta", "rivermouth", "fjord", "peninsula", "cape", "cliff", "reef"], wetlands: ["bog", "moor", "quicksand"], ice: ["glacier", "crevasse", "iceberg", "avalanche", "tundra"] },
};

export const MORE = { minerals, riding, fishing, landforms };
