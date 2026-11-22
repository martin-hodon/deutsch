// pictboardlife.js -- BOARDS of people and what they do (engine/pictflat.js has what a board is; engine/pictboards.js
// gathers them): the BODY (each part of a standing figure, and where it hurts: `body knee pain`), a party, music,
// play and sport, the classroom, the castle and its people, the town's buildings.
import { frock } from "./pictflat.js";
const INK = "#3a3a44", SKIN = "#f4cfae", WHITE = "#fbfbf8", GOLD = "#e6b83a", SILVER = "#c9cdd4";

// (a person, flat: standing -- or sitting, side on, facing left; drawn from the feet, 0 0, up ~100)
function person(d, { shirt = "#5d86cf", legs = "#4a4a58", hair = "#6b4226", dress = false, sit = false, beard = false, long = false } = {}) {
  if (sit) {
    d.line([[4, -40], [-14, -40], [-16, -4]], 9, legs); d.ell(-20, -2, 7, 4, INK);
    d.rect(-2, -76, 18, 40, shirt, { r: 7 }); d.line([[2, -66], [-14, -52]], 6, shirt); d.circle(-16, -50, 4, SKIN);
    d.circle(6, -90, 12, SKIN); d.blob([[-6, -92], [0, -104], [14, -102], [18, -88], [12, -92]], hair); d.circle(-1, -91, 1.4, INK, { line: 0 });
    return;
  }
  if (dress) frock(d, shirt);
  else { d.rect(-12, -36, 10, 34, legs, { r: 3 }); d.rect(2, -36, 10, 34, legs, { r: 3 }); d.rect(-14, -68, 28, 36, shirt, { r: 7 }); }
  if (dress) { d.rect(-9, -12, 6, 10, SKIN, { line: 0.6 }); d.rect(3, -12, 6, 10, SKIN, { line: 0.6 }); }
  d.ell(-8, 0, 7, 3.5, INK); d.ell(8, 0, 7, 3.5, INK);
  d.line([[-14, -62], [-20, -34]], 6, shirt); d.line([[14, -62], [20, -34]], 6, shirt); d.circle(-20, -31, 4, SKIN); d.circle(20, -31, 4, SKIN);
  d.rect(-4, -74, 8, 7, SKIN, { line: 0 });
  if (long) for (const s of [-1, 1]) d.blob([[s * 9, -98], [s * 15, -92], [s * 16, -70], [s * 10, -68], [s * 10, -86]], hair);   // (long hair: two locks down the sides, the face left clear -- one sheet behind it read as a beard)
  d.circle(0, -86, 13, SKIN); d.blob([[-13, -88], [-10, -100], [10, -100], [13, -88], [8, -94], [-6, -94]], hair);
  d.circle(-4.5, -86, 1.4, INK, { line: 0 }); d.circle(4.5, -86, 1.4, INK, { line: 0 }); d.arc(0, -82, 4, 0.3, Math.PI - 0.3, 1.2, "#b8604a");
  if (beard) d.blob([[-11, -84], [-8, -74], [0, -70], [8, -74], [11, -84], [0, -78]], hair);
}

// ---- THE BODY: a standing figure, every part its own -------------------------------------------------------------
const SH = "#5d86cf", LEG = "#4a5a7a";
const joint = (x, y, r = 5.5, c = SKIN) => (d) => d.circle(x, y, r, c, { edge: "#c99a7a" });
const body = {
  bg: (d, P) => d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#f3f1f8", { line: 0 }),
  parts: [
    ["leg", 0, 0, 1, (d) => { d.line([[160, 130], [158, 184]], 13, SKIN, { edge: "#c99a7a" }); d.line([[180, 130], [182, 184]], 13, SKIN, { edge: "#c99a7a" }); d.rect(150, 126, 40, 24, LEG, { r: 4 }); }, { go: [0, 0], box: [148, 128, 192, 186] }],
    ["foot", 0, 0, 1, (d) => { d.ell(154, 190, 11, 5, SKIN, { edge: "#c99a7a" }); d.ell(186, 190, 11, 5, SKIN, { edge: "#c99a7a" }); }, { go: [0, 0], box: [142, 184, 198, 196] }],
    ["arm", 0, 0, 1, (d) => { d.line([[148, 64], [134, 92], [128, 118]], 10, SKIN, { edge: "#c99a7a" }); d.line([[192, 64], [206, 92], [212, 118]], 10, SKIN, { edge: "#c99a7a" }); }, { go: [0, 0], box: [124, 60, 216, 120] }],
    ["torso", 0, 0, 1, (d) => { d.poly([[144, 58], [196, 58], [190, 126], [150, 126]], SH, { r: 6 }); d.ell(170, 58, 8, 4, "#4a6fb3", { a0: 0, a1: Math.PI }); }, { go: [0, 0], box: [146, 58, 194, 124] }],
    ["hip", 0, 0, 1, (d) => { d.rect(150, 120, 40, 14, LEG, { r: 3 }); d.rect(150, 120, 40, 4, "#2b2b33", { line: 0 }); }, { go: [0, 0], box: [146, 116, 194, 136] }],
    ["neck", 0, 0, 1, (d) => d.rect(164, 44, 12, 16, SKIN, { edge: "#c99a7a" }), { go: [0, 0], box: [162, 44, 178, 58] }],
    ["head", 0, 0, 1, (d) => { d.ell(170, 28, 17, 20, SKIN, { edge: "#c99a7a" }); d.blob([[153, 26], [156, 10], [170, 6], [184, 10], [187, 26], [180, 16], [160, 16]], "#6b4226"); d.circle(164, 28, 1.6, INK, { line: 0 }); d.circle(176, 28, 1.6, INK, { line: 0 }); d.arc(170, 34, 5, 0.4, Math.PI - 0.4, 1.4, "#b8604a"); }, { go: [0, 0], box: [152, 8, 188, 48] }],
    ["shoulder", 0, 0, 1, (d) => { joint(148, 64, 7, SH)(d); joint(192, 64, 7, SH)(d); }, { go: [0, 0], box: [140, 56, 200, 72] }],
    ["elbow", 0, 0, 1, (d) => { joint(134, 92)(d); joint(206, 92)(d); }, { go: [0, 0], box: [128, 86, 212, 98] }],
    ["wrist", 0, 0, 1, (d) => { joint(129, 116, 4.5)(d); joint(211, 116, 4.5)(d); }, { go: [0, 0], box: [124, 111, 216, 121] }],
    ["hand", 0, 0, 1, (d) => { d.blob([[122, 120], [134, 120], [134, 130], [128, 136], [122, 130]], SKIN, { edge: "#c99a7a" }); d.blob([[206, 120], [218, 120], [218, 130], [212, 136], [206, 130]], SKIN, { edge: "#c99a7a" }); }, { go: [0, 0], box: [120, 118, 220, 138] }],
    ["knee", 0, 0, 1, (d) => { joint(159, 158, 6.5)(d); joint(181, 158, 6.5)(d); }, { go: [0, 0], box: [152, 151, 188, 165] }],
    ["ankle", 0, 0, 1, (d) => { joint(158, 182, 5)(d); joint(182, 182, 5)(d); }, { go: [0, 0], box: [152, 177, 188, 187] }],
  ],
  // (where it hurts: red jags round the part, and the part reddened -- pulsing with its glow)
  marks: {
    pain(d, [x0, y0, x1, y1], u) {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + 8 + 3 * u, ry = (y1 - y0) / 2 + 8 + 3 * u;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * Math.PI + 0.3, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, ox = Math.cos(a) * 9, oy = Math.sin(a) * 9;
        d.line([[x, y], [x + ox * 0.5 - oy * 0.3, y + oy * 0.5 + ox * 0.3], [x + ox, y + oy]], 2.4, "#e0302c", { line: 0 }); }
    },
  },
};

// ---- A PARTY ------------------------------------------------------------------------------------------------------
const party = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3e3a4c" : "#f7ecef", { line: 0 }); d.rect(0, 176, 340, 24, P.dark ? "#5a4a3c" : "#d9b58c", { line: 0 });
    d.rect(178, 14, 90, 64, "#ffffff"); d.rect(182, 18, 82, 56, "#1c2340", { line: 0 });
    d.curve([[0, 8], [40, 22], [90, 10], [140, 22], [176, 10]], 1, "#9a8a9a", { line: 0 });
    for (let i = 0; i < 8; i++) { const x = 10 + i * 21, y = 12 + (i % 2) * 6; d.poly([[x - 6, y], [x + 6, y], [x, y + 12]], ["#e0525c", "#f4c430", "#3f7fd8", "#5cb85c"][i % 4], { line: 0.6 }); }
    d.rect(96, 136, 104, 6, "#a9784b"); d.rect(104, 142, 5, 34, "#8b5e3c"); d.rect(187, 142, 5, 34, "#8b5e3c");
  },
  parts: [
    ["balloon", 40, 96, 1, (d) => { for (const [x, y, c] of [[-14, -44, "#e0525c"], [6, -54, "#3f7fd8"], [20, -36, "#f4c430"]]) { d.curve([[x, y + 18], [x + 2, y + 40], [0, 70]], 1, "#7a7a84", { line: 0 }); d.ell(x, y, 13, 16, c); d.ell(x - 4, y - 6, 3, 5, "#ffffff", { line: 0 }); } }, { go: [0, -6] }],
    ["fireworks", 223, 46, 1, (d) => { for (const [x, y, r, c] of [[-14, -6, 16, "#f4c430"], [18, 4, 12, "#e0525c"], [4, 14, 8, "#5cb85c"]]) for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI; d.line([[x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 2, c, { line: 0 }); } }, { go: [0, 0] }],
    ["cake", 148, 136, 1, (d) => { d.ell(0, 0, 40, 5, "#e9eef4", { edge: "#9aa8b5" }); d.rect(-32, -34, 64, 32, "#f2c6d4", { r: 4 }); d.blob([[-34, -32], [-30, -40], [30, -40], [34, -32], [24, -26], [12, -30], [0, -26], [-12, -30], [-24, -26]], "#ffffff"); d.rect(-32, -16, 64, 4, "#e0525c", { line: 0 }); }],
    ["candle", 148, 96, 1, (d) => { for (const x of [-16, 0, 16]) { d.rect(x - 2.5, -20, 5, 20, ["#3f7fd8", "#f4c430", "#5cb85c"][(x / 16 + 1) | 0], { line: 0.6 }); d.blob([[x, -32], [x + 4, -24], [x, -20], [x - 4, -24]], "#ffb52e", { edge: "#f08a2c" }); } }, { go: [0, -3] }],
    ["gift", 234, 176, 1, (d) => { d.rect(-24, -38, 48, 38, "#5cb85c"); d.rect(-27, -46, 54, 10, "#4caf50"); d.rect(-4, -46, 8, 46, "#e0525c", { line: 0 }); d.blob([[0, -46], [-14, -58], [-16, -48]], "#e0525c"); d.blob([[0, -46], [14, -58], [16, -48]], "#e0525c"); }],
    ["ring", 100, 176, 1, (d) => { d.rect(-16, -18, 32, 18, "#7a1f4a", { r: 3 }); d.rect(-16, -30, 32, 12, "#8e2a5a", { r: 3 }); d.circle(0, -30, 9, null, { edge: GOLD, line: 3 }); d.poly([[-4, -40], [4, -40], [6, -36], [0, -32], [-6, -36]], "#bfe8ff"); }],
    ["christmastree", 300, 176, 1, (d) => {
      d.rect(-6, -14, 12, 14, "#8b5a2b"); for (const [y, w] of [[-14, 34], [-46, 28], [-74, 20]]) d.poly([[-w, y], [0, y - 40], [w, y]], "#2f7a3a");
      d.each([[-12, -24], [10, -32], [-6, -56], [8, -64], [0, -40], [-16, -36]], (x, y, i) => d.circle(x, y, 3.5, ["#e0525c", "#f4c430", "#3f7fd8"][i % 3]));
      d.poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 4 : 9; return [Math.cos(a) * q, -116 + Math.sin(a) * q]; }), "#f4c430");
    }],
    ["bell", 300, 30, 0.9, (d) => { d.line([[0, -20], [0, -10]], 1.5, "#9a8a6a", { line: 0 }); d.blob([[-4, -10], [4, -10], [10, 4], [14, 14], [-14, 14], [-10, 4]], GOLD); d.circle(0, 16, 4, "#b38b1e"); }],
  ],
};

// ---- MUSIC -------------------------------------------------------------------------------------------------------
const music = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#2e2a3e" : "#efe9f6", { line: 0 }); d.rect(0, 178, 340, 22, P.dark ? "#4a3e34" : "#c8a27a", { line: 0 }); for (const [x, y] of [[150, 30], [200, 20], [250, 36]]) { d.circle(x, y, 4, "#8e5bc4", { line: 0 }); d.line([[x + 3.5, y], [x + 3.5, y - 16]], 1.5, "#8e5bc4", { line: 0 }); } },
  parts: [
    ["piano", 62, 178, 1, (d) => { d.rect(-54, -100, 108, 64, "#2b2b33", { r: 4 }); d.rect(-54, -40, 108, 14, WHITE); for (let x = -50; x < 54; x += 8) d.line([[x, -40], [x, -26]], 0.8, "#9a9aa4", { line: 0 }); for (let x = -46; x < 50; x += 8) if ((x + 46) % 56 !== 16) d.rect(x + 2, -40, 4, 8, INK, { line: 0 }); d.rect(-50, -26, 6, 26, "#2b2b33"); d.rect(44, -26, 6, 26, "#2b2b33"); }],
    ["guitar", 150, 178, 1, (d) => { d.rect(-3.5, -122, 7, 70, "#6b4226"); d.rect(-6, -132, 12, 12, "#4a2e1a", { r: 2 }); d.blob([[0, -62], [-16, -58], [-14, -40], [-22, -24], [-18, -4], [0, 2], [18, -4], [22, -24], [14, -40], [16, -58]], "#e0913a"); d.circle(0, -34, 7, "#3a2412"); d.rect(-8, -16, 16, 4, "#3a2412", { line: 0 }); for (const x of [-2, 0, 2]) d.line([[x, -122], [x, -14]], 0.6, "#f4f4f4", { line: 0 }); }],
    ["violin", 204, 178, 1, (d) => { d.rect(-3, -110, 6, 50, "#3a2412"); d.blob([[0, -66], [-12, -62], [-10, -48], [-15, -36], [-12, -18], [0, -14], [12, -18], [15, -36], [10, -48], [12, -62]], "#b5532e"); d.line([[24, -110], [-20, -20]], 1.5, "#8b6a4a", { line: 0 }); }],
    ["drum", 262, 178, 1, (d) => { d.rect(-30, -50, 60, 44, "#d9534f"); d.ell(0, -50, 30, 8, "#f4f1e8"); d.ell(0, -6, 30, 8, "#d9534f", { a0: 0, a1: Math.PI }); for (const x of [-20, -6, 8, 22]) d.line([[x - 6, -46], [x + 6, -10]], 1.5, GOLD, { line: 0 }); d.line([[-10, -60], [-30, -86]], 3, "#c08a5a"); d.line([[10, -60], [26, -88]], 3, "#c08a5a"); d.circle(-30, -86, 3.5, "#f4f1e8"); d.circle(26, -88, 3.5, "#f4f1e8"); }],
    ["trumpet", 310, 120, 1, (d) => { d.line([[-22, 0], [14, 0]], 5, GOLD); d.poly([[12, -3], [26, -12], [26, 12], [12, 3]], GOLD); d.each([[-8, -6], [-2, -6], [4, -6]], (x, y) => d.rect(x - 1.5, y - 4, 3, 7, "#c9a033", { line: 0.6 })); }],
  ],
};

// ---- PLAY AND SPORT ------------------------------------------------------------------------------------------------
const play = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3a4a6e" : "#d7ecf8", { line: 0 }); d.rect(0, 110, 180, 90, "#6fbf5a", { line: 0 }); d.line([[0, 196], [180, 150]], 2, "#ffffff", { line: 0 });
    d.rect(180, 0, 160, 200, P.dark ? "#3e3a4c" : "#f1e8dc", { line: 0 }); for (const y of [80, 140, 196]) d.rect(186, y, 150, 5, "#a9784b");
  },
  parts: [
    ["goal", 64, 132, 1, (d) => { d.inside([[-50, -60], [50, -60], [50, 0], [-50, 0]], () => { for (let x = -50; x < 54; x += 8) d.line([[x, -60], [x, 0]], 0.8, "#e8eef4", { line: 0 }); for (let y = -58; y < 2; y += 8) d.line([[-50, y], [50, y]], 0.8, "#e8eef4", { line: 0 }); }, { poly: true }); d.line([[-50, 0], [-50, -60], [50, -60], [50, 0]], 4, WHITE); }, { go: [0, 0] }],
    ["football", 118, 172, 1, (d) => { d.circle(0, -12, 12, WHITE, { edge: INK }); d.poly(Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return [Math.cos(a) * 4.5, -12 + Math.sin(a) * 4.5]; }), INK); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; d.line([[Math.cos(a) * 4.5, -12 + Math.sin(a) * 4.5], [Math.cos(a) * 11, -12 + Math.sin(a) * 11]], 0.8, INK, { line: 0 }); } }, { go: [-10, -8] }],
    ["ball", 30, 182, 1, (d) => { d.circle(0, -12, 12, "#e0525c"); d.arc(0, -12, 12, -2.2, -0.6, 3, "#ffffff"); }],
    ["trophy", 212, 80, 1, (d) => { d.rect(-12, -6, 24, 6, "#8b5e3c"); d.rect(-4, -18, 8, 12, GOLD); d.blob([[-14, -48], [14, -48], [12, -30], [0, -20], [-12, -30]], GOLD); d.arc(-14, -40, 7, Math.PI * 0.5, Math.PI * 1.5, 2.5, GOLD); d.arc(14, -40, 7, -Math.PI * 0.5, Math.PI * 0.5, 2.5, GOLD); }],
    ["medal", 262, 80, 1, (d) => { d.poly([[-10, -56], [-2, -56], [6, -26], [-2, -26]], "#3f7fd8"); d.poly([[10, -56], [2, -56], [-6, -26], [2, -26]], "#e0525c"); d.circle(0, -16, 11, GOLD); d.circle(0, -16, 7, null, { edge: "#b38b1e" }); }],
    ["racket", 312, 80, 1, (d) => { d.rect(-3, -22, 6, 22, INK, { r: 2 }); d.ell(0, -44, 14, 20, null, { edge: "#e0525c", line: 3 }); d.inside(Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * 2 * Math.PI) * 13, -44 + Math.sin(i / 16 * 2 * Math.PI) * 19]), () => { for (let x = -12; x <= 12; x += 4) d.line([[x, -64], [x, -24]], 0.6, "#9a9aa4", { line: 0 }); for (let y = -62; y <= -26; y += 4) d.line([[-14, y], [14, y]], 0.6, "#9a9aa4", { line: 0 }); }, { poly: true }); d.circle(18, -8, 6, "#d9e84a"); }],
    ["toy", 222, 140, 1, (d) => { d.circle(-12, -46, 6, "#b5803a"); d.circle(12, -46, 6, "#b5803a"); d.ell(0, -18, 15, 18, "#c48a4a"); d.circle(0, -40, 13, "#c48a4a"); d.ell(0, -36, 6, 4.5, "#e6c49a", { line: 0 }); d.circle(0, -38, 1.8, INK, { line: 0 }); d.circle(-5, -43, 1.4, INK, { line: 0 }); d.circle(5, -43, 1.4, INK, { line: 0 }); d.ell(-14, -6, 6, 5, "#c48a4a"); d.ell(14, -6, 6, 5, "#c48a4a"); }],
    ["robot", 290, 140, 1, (d) => { d.line([[0, -56], [0, -64]], 1.5, INK, { line: 0 }); d.circle(0, -65, 2.5, "#e0525c"); d.rect(-12, -56, 24, 18, SILVER, { r: 3 }); d.circle(-5, -47, 3, "#4fa3e0"); d.circle(5, -47, 3, "#4fa3e0"); d.rect(-16, -36, 32, 26, "#8a94a6", { r: 3 }); d.rect(-6, -30, 12, 8, "#f4c430", { line: 0.6 }); d.rect(-24, -34, 6, 18, SILVER, { r: 2 }); d.rect(18, -34, 6, 18, SILVER, { r: 2 }); d.rect(-12, -10, 9, 10, SILVER); d.rect(3, -10, 9, 10, SILVER); }],
    ["blocks", 316, 196, 1, (d) => { d.rect(-20, -18, 18, 18, "#3f7fd8"); d.rect(0, -18, 18, 18, "#f4c430"); d.rect(-10, -36, 18, 18, "#e0525c"); }],
    ["car", 240, 196, 1, (d) => { d.blob([[-22, -6], [-20, -14], [-8, -16], [-2, -24], [10, -24], [16, -14], [22, -12], [22, -6]], "#5cb85c"); d.circle(-12, -4, 5, INK); d.circle(12, -4, 5, INK); }],
  ],
};

// ---- THE CLASSROOM -----------------------------------------------------------------------------------------------
const desk = (d) => { d.rect(-26, -40, 40, 5, "#a9784b"); d.rect(-24, -35, 4, 35, "#8b5e3c"); d.rect(8, -35, 4, 35, "#8b5e3c"); };
const classroom = {
  bg: (d, P) => { d.rect(0, 0, 340, 182, P.dark ? "#3a4a48" : "#e4efe8", { line: 0 }); d.rect(0, 182, 340, 18, P.dark ? "#4a3e34" : "#c8a27a", { line: 0 }); },
  parts: [
    ["blackboard", 78, 70, 1, (d) => { d.rect(-62, -44, 124, 80, "#8b5e3c"); d.rect(-56, -38, 112, 68, "#2f5a44", { line: 0 }); d.text("2 + 3 = 5", -14, -18, 13, "#f4f4f4", { weight: 600 }); d.text("A b C", -20, 6, 12, "#f4f4f4", { weight: 600 }); d.rect(-30, 30, 20, 4, "#f4f4f4", { line: 0 }); }, { go: [0, 0] }],
    ["map", 206, 52, 1, (d) => { d.rect(-28, -26, 56, 46, "#f3ebcf"); d.blob([[-20, -14], [-6, -20], [4, -8], [-6, 6], [-18, 2]], "#9fd08a", { line: 0.8 }); d.blob([[6, 0], [20, -10], [24, 8], [10, 14]], "#9fd08a", { line: 0.8 }); d.line([[-28, -26], [28, -26]], 3, "#8b5e3c", { line: 0 }); }, { go: [0, 0] }],
    ["clock", 296, 40, 1, (d) => { d.circle(0, 0, 14, "#ffffff", { edge: INK, line: 2 }); d.line([[0, 0], [0, -9]], 2, INK, { line: 0 }); d.line([[0, 0], [6, 2]], 2, INK, { line: 0 }); }, { go: [0, 0] }],
    ["teacher", 162, 182, 1, (d) => { person(d, { shirt: "#8e5bc4", dress: true, hair: "#3a2412", long: true }); d.line([[-20, -32], [-46, -84]], 2, "#8b5e3c", { line: 0 }); }],
    ["desk", 0, 0, 1, (d) => { for (const x of [238, 306]) { d.g.save(); d.g.translate(x, 182); desk(d); d.g.restore(); } }, { box: [210, 140, 322, 182] }],
    ["pupil", 0, 0, 1, (d) => { d.g.save(); d.g.translate(250, 182); person(d, { sit: true, shirt: "#e0525c", hair: "#f4c430" }); d.g.restore(); d.g.save(); d.g.translate(318, 182); person(d, { sit: true, shirt: "#5cb85c", hair: "#6b4226" }); d.g.restore(); }, { box: [228, 80, 330, 182] }],
    ["book", 225, 142, 1, (d) => { d.poly([[-10, 0], [0, -4], [10, 0], [10, -2], [0, -6], [-10, -2]], "#3f7fd8"); d.poly([[-9, -2], [0, -6], [0, -9], [-9, -5]], WHITE); d.poly([[9, -2], [0, -6], [0, -9], [9, -5]], WHITE); }],
  ],
};

// ---- THE CASTLE AND ITS PEOPLE -------------------------------------------------------------------------------------
const castle = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#3a4a6e" : "#d7ecf8", { line: 0 }); d.rect(0, 170, 340, 30, "#8cc56a", { line: 0 }); },
  parts: [
    ["castle", 0, 0, 1, (d) => {
      const wall = "#b8b2a6", tower = "#a8a296";
      d.rect(60, 70, 220, 100, wall); for (let x = 60; x < 280; x += 16) d.rect(x, 62, 9, 9, wall, { line: 0.8 });
      for (const x of [40, 280]) { d.rect(x, 40, 40, 130, tower); for (let i = 0; i < 4; i++) d.rect(x + i * 11, 32, 7, 9, tower, { line: 0.8 }); d.rect(x + 15, 70, 10, 16, "#3a3a44", { r: 5 }); }
      d.rect(150, 30, 40, 40, tower); d.poly([[146, 30], [170, 2], [194, 30]], "#c0392b"); d.ell(170, 170, 22, 34, "#5a4632", { a0: Math.PI, a1: 2 * Math.PI, close: true });
      for (const x of [110, 220]) d.rect(x, 96, 12, 18, "#3a3a44", { r: 6 });
    }, { go: [0, 0], box: [40, 2, 320, 170] }],
    ["flag", 170, 2, 1, (d) => { d.line([[0, 0], [0, -0.1]], 0, INK); d.line([[0, 2], [0, -14]], 1.5, INK, { line: 0 }); d.poly([[0, -14], [18, -10], [0, -6]], "#f4c430"); }, { go: [0, 0], box: [-2, -16, 20, 4] }],
    ["king", 110, 196, 1, (d) => { person(d, { shirt: "#8e2a5a", legs: "#5a1f3e", hair: "#8a6a4a", beard: true }); d.poly([[-16, -66], [16, -66], [22, -2], [-22, -2]], "#a83a6a", { line: 0.8 }); d.rect(-14, -70, 28, 6, WHITE, { line: 0.6 }); }],
    ["queen", 170, 196, 1, (d) => { person(d, { shirt: "#3f5fbf", dress: true, hair: "#e6b83a", long: true }); }],
    ["crown", 0, 0, 1, (d) => { for (const [x, y] of [[110, 98], [170, 98]]) { d.poly([[x - 12, y], [x - 12, y - 12], [x - 6, y - 6], [x, y - 14], [x + 6, y - 6], [x + 12, y - 12], [x + 12, y]], GOLD); d.circle(x, y - 4, 2, "#e0525c", { line: 0 }); } }, { box: [96, 82, 184, 100] }],
    ["soldier", 250, 196, 1, (d) => { person(d, { shirt: "#6b7a5a", legs: "#4a5440", hair: "#3a2412" }); }],
    ["helmet", 250, 196, 1, (d) => { d.blob([[-15, -86], [-13, -100], [0, -106], [13, -100], [15, -86]], SILVER); d.rect(-2, -104, 4, 10, "#d9534f", { line: 0 }); }, { box: [-16, -108, 16, -84] }],
    ["sword", 274, 196, 1, (d) => { d.poly([[-2, -30], [2, -30], [2, -90], [0, -96], [-2, -90]], "#dfe2e6"); d.rect(-8, -32, 16, 4, GOLD); d.rect(-2, -28, 4, 10, "#6b4226"); }, { box: [-8, -96, 8, -18] }],
    ["shield", 228, 196, 1, (d) => { d.blob([[-14, -62], [14, -62], [14, -40], [0, -20], [-14, -40]], "#c0392b"); d.line([[0, -60], [0, -26]], 3, GOLD, { line: 0 }); d.line([[-12, -48], [12, -48]], 3, GOLD, { line: 0 }); }, { box: [-15, -64, 15, -20] }],
  ],
};

// ---- THE TOWN: its buildings -------------------------------------------------------------------------------------
const win = (d, x, y, w = 10, h = 12) => d.rect(x, y, w, h, "#bfe3f7", { line: 0.8 });
const town = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#3a4a6e" : "#d7ecf8", { line: 0 }); d.rect(0, 176, 340, 24, P.dark ? "#5a5a64" : "#c8c8d0", { line: 0 }); },
  parts: [
    ["house", 46, 176, 1, (d) => { d.rect(-34, -64, 68, 64, "#f0d0a8"); d.poly([[-40, -64], [0, -100], [40, -64]], "#c0392b"); d.rect(14, -92, 8, 16, "#8b5a3a"); d.rect(-8, -34, 16, 30, "#8b5a2b"); win(d, -26, -50); win(d, 16, -50); }],
    ["stairs", 46, 176, 1, (d) => { for (let i = 0; i < 3; i++) d.rect(-14 + i * 2, -4 - i * 0, 28 - i * 4, 4, "#a9a3b5", { line: 0.8 }); d.rect(-14, -4, 28, 4, "#a9a3b5"); d.rect(-11, -8, 22, 4, "#bab4c6"); }, { box: [-16, -10, 16, 2], front: true }],
    ["school", 138, 176, 1, (d) => { d.rect(-46, -76, 92, 76, "#f4e1a0"); d.poly([[-50, -76], [50, -76], [44, -86], [-44, -86]], "#a0522d"); d.rect(-10, -104, 20, 20, "#f4e1a0"); d.poly([[-14, -104], [0, -116], [14, -104]], "#a0522d"); d.circle(0, -94, 6, WHITE, { edge: INK }); for (const x of [-40, -24, 14, 30]) for (const y of [-68, -42]) win(d, x, y); d.rect(-10, -30, 20, 30, "#3f7fd8"); }],
    ["church", 228, 176, 1, (d) => { d.rect(-30, -70, 60, 70, "#efe9dc"); d.poly([[-34, -70], [0, -96], [34, -70]], "#8a8f99"); d.rect(14, -130, 20, 60, "#efe9dc"); d.poly([[12, -130], [24, -164], [36, -130]], "#8a8f99"); d.line([[24, -164], [24, -178]], 2, INK, { line: 0 }); d.line([[19, -172], [29, -172]], 2, INK, { line: 0 }); d.ell(-4, -46, 7, 11, "#e6b83a", { line: 0.8 }); d.ell(-4, -10, 8, 10, "#6b4a2a", { a0: Math.PI, a1: 2 * Math.PI, close: true }); d.rect(-12, -10, 16, 10, "#6b4a2a", { line: 0 }); }],
    ["hospital", 304, 176, 1, (d) => { d.rect(-30, -96, 60, 96, WHITE); d.rect(-8, -88, 16, 16, "#e0302c", { line: 0 }); d.rect(-3, -92, 6, 24, "#e0302c", { line: 0 }); d.rect(-12, -84, 24, 8, "#e0302c", { line: 0 }); for (const x of [-22, -6, 10]) for (const y of [-60, -40]) win(d, x, y, 12, 12); d.rect(-10, -22, 20, 22, "#7fb3d5"); }],
  ],
};

export const LIFE = { body, party, music, play, classroom, castle, town };
