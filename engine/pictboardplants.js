// pictboardplants.js -- BOARDS added 2026-12-05 (engine/pictflat.js has what a board is; engine/pictboards.js gathers them):
// THE FLOWER INSIDE (a blossom cut down its middle -- petal, sepal, receptacle, nectary and nectar, ovary, style, stigma,
// filament and anther -- and beside it how plants grow: germ, shoot, tuber, pod, umbel, a blade of grass, achenes, a
// thorny stem, a cut peach's peel and flesh), MORE TREES twice (the woodland's; the fruit and nut trees, the hedge's,
// the flowering and far-off ones), SMALL PLANTS (garden and wayside flowers), FIELD WORK (the mill, the vineyard, the
// orchard, the plough and its ox, sowing, irrigation, the harvest, manure) and THE YARD (the cowshed, the kennel and its
// dog, the shepherd, the beekeeper, the lumberjack, the gardener, the hunter, a trap). Plain geometric parts.
import { darker, lighter } from "./pictflat.js";
import { worker } from "./pictboardwork.js";

const INK = "#3a3a44", LEAF = "#4f9e3a", WOOD = "#b98757";
const plainBg = (P) => (P.dark ? "#2a2838" : "#f3f1f8");
const sky = (P) => (P.dark ? "#33405e" : "#d4eaf6");
const ROWS2 = [96, 194], ROWS3 = [62, 128, 194];
// (items [id, draw, opts] in rows of `cols`, on the ground lines ys -- as pictboardgrow.js lays its shelves)
function lay(cols, ys, items) {
  const span = 316 / cols;
  return items.map(([id, draw, o = {}], i) => {
    const r = Math.floor(i / cols), c = i % cols, n = Math.min(cols, items.length - r * cols);
    return [id, 170 + (c - (n - 1) / 2) * span, ys[r], o.k ?? 1, draw, o];
  });
}
const grassBg = (ys) => (d, P) => { d.rect(0, 0, 340, 200, plainBg(P), { line: 0 }); for (const y of ys) { d.rect(4, y - 3, 332, 7, "#7aa84a", { line: 0, r: 3 }); for (let x = 8; x < 334; x += 6) d.line([[x, y], [x + 1.5, y - 6]], 1, "#6a983a", { line: 0 }); } };
const trunk = (d, h, w = 3.5, col = "#7a5030") => d.poly([[-w, 0], [-w * 0.7, -h], [w * 0.7, -h], [w, 0]], col);
const crownOf = (d, pts, r, col) => { for (const [x, y] of pts) d.circle(x, y, r, col); d.each(pts.slice(0, 3), (x, y) => d.circle(x - r * 0.3, y - r * 0.3, r * 0.35, lighter(col, 0.25), { line: 0 })); };
const dots = (d, pts, r, col) => d.each(pts, (x, y) => d.circle(x, y, r, col, { line: 0.6 }));
const CROWN = [[-10, -50], [10, -50], [0, -62], [-14, -38], [14, -38], [0, -42]];
const stalk = (d, h, leaves = [[0.35, 1], [0.55, -1]], col = LEAF) => { d.line([[0, 0], [0, -h]], 2, col, { line: 0 }); for (const [t, s] of leaves) d.blob([[0, -h * t], [s * 6, -h * t - 6], [s * 13, -h * t - 4], [s * 7, -h * t + 2]], col); };
const petals = (d, x, y, n, r, w, col, o = {}) => { for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n + (o.a0 ?? 0); d.ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.55, w, col, { rot: a, line: o.line ?? 0.8 }); } };
// (a leaf on a stem: from x, y toward angle a, `s` long)
const leafAt = (d, x, y, a, s, col = LEAF) => { const c = Math.cos(a), sn = Math.sin(a); d.blob([[x, y], [x + c * s * 0.5 - sn * s * 0.28, y + sn * s * 0.5 + c * s * 0.28], [x + c * s, y + sn * s], [x + c * s * 0.5 + sn * s * 0.28, y + sn * s * 0.5 - c * s * 0.28]], col); };
// (a pinnate leaf: a midrib from x, y at angle a, `n` pairs of leaflets)
const pinnate = (d, x, y, a, len, n, col, w = 2.2) => {
  const c = Math.cos(a), s = Math.sin(a); d.line([[x, y], [x + c * len, y + s * len]], 0.8, darker(col, 0.8), { line: 0 });
  for (let i = 1; i <= n; i++) { const t = i / (n + 0.5), px = x + c * len * t, py = y + s * len * t; for (const k of [-1, 1]) d.ell(px - s * k * w * 1.3, py + c * k * w * 1.3, w * 1.4, w * 0.7, col, { rot: a + k * 0.9, line: 0.5 }); }
  d.ell(x + c * len, y + s * len, w * 1.4, w * 0.7, col, { rot: a, line: 0.5 });
};
// (a person, as the other boards draw them: the worker from pictboardwork.js at x, y (the feet), scaled k; `more` drawn in its frame)
const person = (d, x, y, k, o, more) => { d.g.save(); d.g.translate(x, y); d.g.scale(k, k); worker(d, o); more?.(d); d.g.restore(); };

// ---- THE FLOWER INSIDE (a blossom cut down its middle) and HOW PLANTS GROW -----------------------------------------
const PETAL = "#f28ab4", SEPAL = "#3e8a3a", RECEP = "#9cc85a";
const PETAL_L = [[82, 132], [64, 120], [44, 98], [30, 70], [36, 54], [52, 62], [70, 92], [86, 124]];
const PETAL_B = [[88, 128], [76, 102], [66, 70], [70, 44], [82, 50], [88, 80], [92, 122]];
const SEPAL_L = [[82, 140], [64, 150], [46, 148], [58, 138], [80, 134]];
const STAMENS = [[[87, 130], [80, 104], [70, 76]], [[85, 132], [72, 112], [56, 92]]];
const flip = (pts) => pts.map(([x, y]) => [190 - x, y]);   // (the flower's other half: mirrored about x = 95)
const blossomBg = (d, P) => {
  d.rect(0, 0, 340, 200, plainBg(P), { line: 0 });
  d.circle(95, 104, 92, P.dark ? "#323048" : "#e9eef8", { line: 0 });
  d.line([[95, 146], [95, 198]], 6, "#5d9a3a");   // (the flower's stalk)
  d.line([[190, 10], [190, 190]], 1, P.dark ? "#4a4860" : "#d0ccdc", { line: 0 });
  for (const y of ROWS3) { d.rect(196, y, 140, 4, "#8a5a3a", { line: 0, r: 2 }); d.rect(196, y - 1, 140, 1.5, "#7aa84a", { line: 0 }); }
};
const soil = (d, w = 18, h = 8) => d.blob([[-w, 0], [-w * 0.7, -h * 0.7], [0, -h], [w * 0.7, -h * 0.7], [w, 0]], "#8a5a3a");
const growing = [
  ["germ", (d) => { soil(d); d.curve([[-2, -12], [-4, -6], [-2, -1]], 1.4, "#f4efd8"); d.ell(0, -14, 8, 5.5, "#d8b070", { rot: -0.2 }); d.line([[-6, -13], [6, -16]], 0.8, "#a8804a", { line: 0 }); d.curve([[2, -18], [3, -27], [8, -28]], 1.6, "#a8d860"); leafAt(d, 8, -28, -0.4, 6, "#a8d860"); }, { box: [-18, -32, 18, 0] }],
  ["shoot", (d) => { soil(d); d.curve([[0, -6], [1, -26], [0, -44]], 2, "#6ab84a"); for (const [y, s, l] of [[-22, -1, 12], [-22, 1, 12], [-36, -1, 9], [-36, 1, 9]]) leafAt(d, 0, y, s < 0 ? -2.5 : -0.65, l, "#7ac85a"); d.ell(0, -46, 2.5, 4, "#9ad86a"); }, { box: [-16, -52, 16, 0] }],
  ["tuber", (d) => {
    d.rect(-22, -18, 44, 18, "#8a5a3a", { line: 0, r: 2 }); d.curve([[0, -18], [-2, -34], [0, -50]], 1.8, LEAF);
    for (const [x, y, a] of [[0, -32, -2.4], [0, -32, -0.7], [0, -44, -2.2], [0, -44, -0.9]]) leafAt(d, x, y, a, 11);
    d.curve([[0, -18], [-6, -12], [-10, -8]], 1, "#e8dcc0", { line: 0 }); d.curve([[0, -18], [6, -10], [11, -7]], 1, "#e8dcc0", { line: 0 });
    for (const [x, y, rx] of [[-11, -7, 7], [11, -6, 6], [1, -5, 4.5]]) { d.ell(x, y, rx, rx * 0.72, "#d8b070"); d.circle(x - rx * 0.3, y - 1, 0.7, "#8a6a3a", { line: 0 }); }
  }, { box: [-22, -54, 22, 0] }],
  ["pod", (d) => { d.blob([[-22, -12], [-12, -20], [6, -21], [20, -15], [22, -10], [10, -8], [-10, -6]], "#5aa63a"); d.blob([[-18, -13], [-8, -18], [8, -18], [18, -13], [8, -11], [-8, -10]], "#c8e8a0", { line: 0 }); d.each([[-12, -14], [-5, -15], [2, -15], [9, -14], [15, -13]], (x, y) => d.circle(x, y, 3, "#6ac04a")); d.curve([[22, -10], [26, -14], [25, -20]], 1, "#4a8a2a", { line: 0 }); }, { box: [-23, -23, 27, -5] }],
  ["umbel", (d) => {
    d.line([[0, 0], [0, -30]], 1.8, "#5d9a3a", { line: 0 }); leafAt(d, 0, -12, -0.5, 12, "#5d9a3a");
    for (let i = 0; i < 7; i++) { const x = -18 + i * 6, y = -44 + Math.abs(x) * 0.18; d.line([[0, -30], [x, y]], 0.9, "#5d9a3a", { line: 0 }); d.each([[x - 2, y - 1], [x + 2, y - 1], [x, y - 3.5]], (p, q) => d.circle(p, q, 1.9, "#fbfbf0", { line: 0.5 })); }
  }, { box: [-22, -52, 22, 0] }],
  ["blade", (d) => { d.blob([[-8, 0], [-14, -16], [-20, -26], [-11, -14], [-4, 0]], "#8ac05a", { line: 0.5 }); d.blob([[6, 0], [12, -14], [17, -20], [10, -10], [9, 0]], "#8ac05a", { line: 0.5 }); d.blob([[-2, 0], [-3, -24], [2, -54], [3, -24], [3, 0]], "#5aae3a"); d.line([[0, -2], [1.2, -46]], 0.6, "#3e8a2a", { line: 0 }); }, { box: [-20, -56, 18, 0] }],
  ["achene", (d) => { for (const [x, y, a] of [[-12, -9, -0.3], [0, -10, 0.15], [12, -9, 0.5]]) { d.g.save(); d.g.translate(x, y); d.g.rotate(a); d.blob([[0, -9], [4, -4], [3.5, 5], [0, 8], [-3.5, 5], [-4, -4]], "#2a2a30"); for (const s of [-1.6, 0, 1.6]) d.line([[s, -6], [s * 1.2, 6]], 0.7, "#e8e4d8", { line: 0 }); d.g.restore(); } }, { box: [-18, -20, 18, 0] }],
  ["thorn", (d) => { d.line([[-14, -2], [14, -50]], 3, "#5a7a3a"); [0.15, 0.4, 0.62, 0.85].forEach((t, i) => { const x = -14 + 28 * t, y = -2 - 48 * t, s = i % 2 ? 1 : -1; d.poly([[x - 2, y + 1.5], [x + 1.5, y - 1.5], [x + s * 7, y + (s > 0 ? 2 : -3)]], "#b0483a", { line: 0.6 }); }); leafAt(d, 2, -30, -2.6, 12, "#3e8a3a"); }, { box: [-18, -54, 18, 0] }],
  ["peel", (d) => { d.circle(-10, -12, 11, "#f08a3a"); d.ell(-14, -15, 5, 6, "#e0503a", { line: 0 }); d.curve([[-10, -22], [-9, -25], [-6, -27]], 1.2, "#6a4a2a", { line: 0 }); leafAt(d, -8, -24, -0.6, 8, LEAF); d.circle(12, -12, 11.5, "#f08a3a"); }, { box: [-22, -28, 24, 0] }],
  ["flesh", (d) => { d.circle(12, -12, 9.2, "#fbd06a", { line: 0 }); d.ell(12, -12, 3.6, 4.8, "#9a5a3a"); d.line([[12, -16], [12, -8]], 0.6, "#6a3a2a", { line: 0 }); }, { box: [2, -22, 24, -2] }],
];
const blossom = {
  bg: blossomBg,
  parts: [
    ["petal", 0, 0, 1, (d) => { d.blob(PETAL_B, lighter(PETAL, 0.25)); d.blob(flip(PETAL_B), lighter(PETAL, 0.25)); d.blob(PETAL_L, PETAL); d.blob(flip(PETAL_L), PETAL); for (const P of [PETAL_L, flip(PETAL_L)]) d.curve([P[0], P[2], P[4]], 0.7, darker(PETAL, 0.85), { line: 0 }); }, { box: [28, 42, 162, 134] }],
    ["sepal", 0, 0, 1, (d) => { d.blob(SEPAL_L, SEPAL); d.blob(flip(SEPAL_L), SEPAL); }, { box: [44, 132, 146, 152] }],
    ["receptacle", 0, 0, 1, (d) => d.blob([[78, 130], [112, 130], [116, 137], [106, 148], [84, 148], [74, 137]], RECEP), { box: [72, 128, 118, 150] }],
    ["nectary", 0, 0, 1, (d) => { d.ell(82, 130, 6.5, 3.4, "#e6d040"); d.ell(108, 130, 6.5, 3.4, "#e6d040"); }, { box: [76, 126, 114, 134] }],
    ["nectar", 0, 0, 1, (d) => d.each([[79, 121], [111, 121]], (x, y) => { d.blob([[x, y - 8], [x + 4.5, y], [x, y + 4.5], [x - 4.5, y]], "#ffc020"); d.circle(x - 1.2, y - 0.5, 1.3, "#fff6c8", { line: 0 }); }), { box: [72, 112, 118, 128], front: true }],
    ["ovary", 0, 0, 1, (d) => { d.ell(95, 116, 11, 14, "#a8d070"); d.ell(95, 117, 7, 10, "#eef8d4", { line: 0.6 }); d.each([[92.5, 110], [97.5, 113], [92.5, 118], [97.5, 121]], (x, y) => d.circle(x, y, 2.1, "#f2d870")); }, { box: [83, 101, 107, 131] }],
    ["style", 0, 0, 1, (d) => d.line([[95, 103], [95, 60]], 3.6, "#b8d870"), { box: [91, 58, 99, 104] }],
    ["stigma", 0, 0, 1, (d) => d.blob([[86, 62], [85, 55], [90, 49], [95, 54], [100, 49], [105, 55], [104, 62]], "#e8b83a"), { box: [84, 47, 106, 64] }],
    ["filament", 0, 0, 1, (d) => { for (const S of STAMENS) { d.curve(S, 1.7, "#f6f0c8"); d.curve(flip(S), 1.7, "#f6f0c8"); } }, { box: [54, 74, 136, 134] }],
    ["anther", 0, 0, 1, (d) => { for (const S of STAMENS) for (const [x, y] of [S[2], flip(S)[2]]) { d.ell(x, y - 3, 3.2, 5.5, "#e8901a", { rot: (x - 95) * 0.012 }); d.each([[x - 4, y - 9], [x + 3, y - 11]], (p, q) => d.circle(p, q, 0.9, "#f6d23a", { line: 0 })); } }, { box: [50, 62, 140, 82] }],
    ...growing.map(([id, f, o], i) => { const j = Math.min(i, 8); return [id, 220 + (j % 3) * 48, ROWS3[Math.floor(j / 3)], 1, f, o]; }),
  ],
  groups: { stamen: ["filament", "anther"], pistil: ["stigma", "style", "ovary"], perianth: ["petal", "sepal"], flower: ["petal", "sepal", "receptacle", "nectary", "nectar", "ovary", "style", "stigma", "filament", "anther"] },
};

// ---- MORE TREES: THE WOODLAND'S (two rows) -------------------------------------------------------------------------
const woodland = {
  bg: grassBg(ROWS2),
  parts: lay(8, ROWS2, [
    ["beech", (d) => { trunk(d, 40, 4, "#9a9a94"); crownOf(d, [[-14, -52], [14, -52], [0, -68], [-20, -40], [20, -40], [0, -48], [-8, -62], [8, -62]], 12, "#2f7a2a"); }, { k: 0.82 }],
    ["linden", (d) => { trunk(d, 36, 4, "#6a5040"); d.blob([[0, -30], [-16, -40], [-23, -58], [-17, -76], [-6, -78], [0, -70], [6, -78], [17, -76], [23, -58], [16, -40]], "#5aa03a"); d.line([[0, -34], [0, -70]], 1, "#3e7a2a", { line: 0 }); for (const s of [-1, 1]) d.line([[0, -50], [s * 14, -62]], 0.8, "#3e7a2a", { line: 0 }); dots(d, [[-10, -50], [9, -46], [-12, -66], [12, -68], [-4, -42], [5, -60]], 2.2, "#f0e08a"); }, { k: 0.86 }],
    ["hornbeam", (d) => { trunk(d, 36, 3.5, "#8a8a84"); for (const x of [-1.5, 1.5]) d.line([[x, -2], [x * 0.8, -34]], 0.7, "#6a6a64", { line: 0 }); d.ell(0, -60, 17, 26, "#4a8a32"); d.ell(-5, -70, 6, 8, "#6aa84a", { line: 0 }); d.each([[-9, -52], [8, -60], [2, -44], [-4, -72]], (x, y) => { for (let i = 0; i < 3; i++) d.poly([[x - 3, y + i * 4], [x + 3, y + i * 4], [x, y + i * 4 + 4]], "#d0e08a", { line: 0.5 }); }); }, { k: 0.86 }],
    ["ash", (d) => { trunk(d, 46, 3.5, "#8a8478"); for (const [a, l] of [[-2.6, 24], [-2.1, 26], [-1.57, 22], [-1.05, 26], [-0.55, 24]]) pinnate(d, 0, -46, a, l, 4, "#6aae4a"); d.each([[-14, -40], [12, -42]], (x, y) => { for (const dx of [-2, 0, 2]) d.ell(x + dx, y + 4, 1, 4, "#b8904a", { line: 0.4 }); }); }, { k: 0.86 }],
    ["elm", (d) => { trunk(d, 22, 4, "#5a4a3a"); for (const s of [-1, 0.35, -0.35, 1]) d.line([[0, -20], [s * 18, -56]], 2.6, "#5a4a3a", { line: 0 }); crownOf(d, [[-20, -60], [-8, -68], [8, -68], [20, -60], [0, -62], [-26, -54], [26, -54]], 10, "#3e7a32"); }, { k: 0.82 }],
    ["aspen", (d) => { d.rect(-2.5, -62, 5, 62, "#e2e2d6", { edge: "#9a9890" }); d.each([[0, -12], [0, -28], [0, -44]], (x, y) => d.poly([[x - 2.5, y], [x, y - 3], [x + 2.5, y], [x, y + 3]], "#4a4a44", { line: 0 })); d.ell(0, -64, 15, 22, "#b0c048"); for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 2 + (i % 6) * 2.2; d.circle(Math.cos(a) * r, -64 + Math.sin(a) * r * 1.4, 3.4, i % 2 ? "#c8d850" : "#e8d64a", { line: 0.5 }); } }],
    ["alder", (d) => { trunk(d, 40, 3, "#4a4038"); d.blob([[0, -90], [-12, -70], [-17, -48], [-12, -32], [12, -32], [17, -48], [12, -70]], "#2e6a32"); d.each([[-8, -52], [6, -46], [2, -66], [-6, -38]], (x, y) => d.ell(x, y, 2, 2.8, "#5a3a24", { line: 0.5 })); d.each([[10, -60], [-10, -64], [12, -40]], (x, y) => d.line([[x, y], [x + 1, y + 8]], 1.6, "#8a5a6a", { line: 0 })); }],
    ["planetree", (d) => { trunk(d, 40, 4.5, "#c0b898"); d.each([[-1, -8], [1, -22], [-1.5, -32], [1.5, -14]], (x, y, i) => d.ell(x, y, 2.6, 4, ["#8a8a6a", "#e2dcc0", "#8a8a6a", "#a8a070"][i], { line: 0 })); crownOf(d, [[-12, -52], [12, -52], [0, -64], [-20, -42], [20, -42], [0, -46]], 12, "#5a9a3a"); d.each([[-10, -36], [8, -34], [-18, -32]], (x, y) => { d.line([[x, y - 6], [x, y]], 0.6, INK, { line: 0 }); d.circle(x, y + 2, 2.6, "#a8804a"); }); }, { k: 0.82 }],
    ["sycamore", (d) => { trunk(d, 38, 4, "#7a6a5a"); crownOf(d, [[-12, -52], [12, -52], [0, -66], [-16, -40], [16, -40], [0, -46]], 12, "#3e8a2a"); d.each([[-10, -36], [10, -34], [-2, -30]], (x, y) => { d.ell(x - 3, y + 3, 4, 1.6, "#d8c080", { rot: 0.7 }); d.ell(x + 3, y + 3, 4, 1.6, "#d8c080", { rot: -0.7 }); d.circle(x, y, 1.2, "#a8804a", { line: 0 }); }); }, { k: 0.86 }],
    ["robinia", (d) => { trunk(d, 38, 3.5, "#6a5a48"); for (const x of [-2, 0, 2]) d.line([[x, -2], [x * 0.7, -36]], 0.7, "#4a3a2a", { line: 0 }); for (const [x, y, r] of [[-12, -50, 10], [10, -52, 11], [0, -64, 10], [-16, -40, 8], [16, -40, 8]]) d.circle(x, y, r, "#7ab84a"); d.each([[-12, -44], [6, -46], [14, -36], [-4, -56], [-18, -36]], (x, y) => { for (let i = 0; i < 5; i++) d.circle(x, y + i * 2.6, 2 - i * 0.2, "#fbfbf0", { line: 0.5 }); }); }, { k: 0.86 }],
    ["cedar", (d) => { trunk(d, 54, 4, "#6a4a34"); for (const [y, w] of [[-20, 30], [-34, 26], [-48, 19], [-60, 11]]) { d.line([[0, y + 2], [-w * 0.6, y - 1]], 1.6, "#6a4a34", { line: 0 }); d.ell(0, y, w, 4.5, "#2f5a48"); d.ell(-w * 0.3, y - 2, w * 0.4, 1.6, "#4a7a62", { line: 0 }); } }, { k: 0.86 }],
    ["redwood", (d) => { d.poly([[-6, 0], [-3, -88], [3, -88], [6, 0]], "#a0482a"); d.line([[-1, -4], [-1, -40]], 0.7, "#7a3018", { line: 0 }); d.line([[2, -10], [1.5, -50]], 0.7, "#7a3018", { line: 0 }); for (let i = 0; i < 6; i++) { const y = -44 - i * 9, w = 13 - i * 1.8; d.poly([[-w, y], [0, y - 13], [w, y]], "#2a5a3a"); } d.poly([[-2.5, -96], [0, -104], [2.5, -96]], "#2a5a3a"); }],
    ["yew", (d) => { trunk(d, 14, 4, "#8a3a2a"); d.blob([[0, -70], [-14, -58], [-20, -38], [-16, -16], [16, -16], [20, -38], [14, -58]], "#1e4a2e"); d.each([[-10, -40], [-4, -26], [6, -34], [10, -50], [-2, -54], [12, -24]], (x, y) => d.circle(x, y, 2, "#e0302a", { line: 0.5 })); }],
    ["juniper", (d) => { d.blob([[0, -62], [-7, -50], [-10, -26], [-8, -4], [8, -4], [10, -26], [7, -50]], "#4a7a5a"); for (const y of [-50, -36, -22, -10]) d.curve([[-6, y], [0, y - 4], [6, y]], 0.8, "#2e5a40", { line: 0 }); d.each([[-4, -40], [4, -30], [-3, -18], [3, -50], [5, -12]], (x, y) => d.circle(x, y, 2, "#5a6ab8", { line: 0.5 })); d.rect(-2, -4, 4, 4, "#6a4a34", { line: 0 }); }],
    ["thuja", (d) => { trunk(d, 8, 2.5, "#7a5030"); d.blob([[0, -84], [-6, -66], [-12, -36], [-12, -14], [0, -6], [12, -14], [12, -36], [6, -66]], "#6aa040"); for (const [x, y] of [[-5, -60], [4, -48], [-6, -36], [5, -26], [-4, -18], [1, -70]]) for (const a of [-0.6, 0, 0.6]) d.line([[x, y], [x + Math.sin(a) * 5, y - Math.cos(a) * 5]], 1, "#8ac05a", { line: 0 }); }],
    ["ginkgo", (d) => { trunk(d, 40, 3.5, "#7a6a5a"); for (const s of [-1, 1]) d.line([[0, -30], [s * 12, -46]], 2, "#7a6a5a", { line: 0 }); for (const [x, y, a] of [[-14, -50, -0.6], [0, -60, 0], [14, -50, 0.6], [-8, -66, -0.3], [9, -68, 0.3], [-18, -38, -1], [18, -38, 1], [0, -44, 3.14], [-6, -48, 0.2], [7, -48, -0.2]]) { d.g.save(); d.g.translate(x, y); d.g.rotate(a); d.poly([[0, 5], [-7, -5], [-3, -7], [0, -5], [3, -7], [7, -5]], "#f0c830"); d.g.restore(); } }, { k: 0.86 }],
  ]),
  groups: { conifers2: ["cedar", "redwood", "yew", "juniper", "thuja"] },
};

// ---- MORE TREES: FRUIT AND NUT TREES, THE HEDGE'S, THE FLOWERING AND FAR-OFF ONES ---------------------------------
const groves = {
  bg: grassBg(ROWS2),
  parts: lay(8, ROWS2, [
    ["apricottree", (d) => { trunk(d, 36); crownOf(d, CROWN, 12, LEAF); dots(d, [[-12, -54], [8, -46], [2, -66], [-16, -36], [14, -58], [-2, -42]], 3.2, "#f6a030"); }, { k: 0.86 }],
    ["peartree", (d) => { trunk(d, 32); crownOf(d, [[-9, -50], [9, -50], [0, -68], [-11, -38], [11, -38], [0, -56]], 11, "#4a9a3a"); d.each([[-10, -48], [8, -40], [3, -62], [-6, -36], [12, -54]], (x, y) => d.blob([[x, y - 4], [x + 1.6, y - 1], [x + 3, y + 3], [x, y + 4.5], [x - 3, y + 3], [x - 1.6, y - 1]], "#d8d040")); }, { k: 0.86 }],
    ["plumtree", (d) => { trunk(d, 34, 3.5, "#5a3a2a"); crownOf(d, CROWN, 12, "#3e8a3a"); d.each([[-12, -52], [8, -46], [2, -66], [-16, -36], [14, -58], [-2, -42], [12, -36]], (x, y) => d.ell(x, y, 2.5, 3.4, "#5a3a8a", { line: 0.5 })); }, { k: 0.86 }],
    ["almondtree", (d) => { trunk(d, 28, 3.5, "#4a3a30"); for (const [x, y] of [[-20, -54], [-8, -66], [8, -66], [20, -52], [0, -60]]) d.line([[0, -26], [x * 0.5, (y - 26) / 2], [x, y]], 2, "#4a3a30", { line: 0 }); for (let i = 0; i < 22; i++) { const x = -20 + (i * 37) % 41, y = -64 + (i * 23) % 34; d.circle(x, y, 2.8, i % 3 ? "#fbeaf0" : "#f4c0d4", { line: 0.5 }); d.circle(x, y, 0.8, "#c84a6a", { line: 0 }); } }, { k: 0.86 }],
    ["walnuttree", (d) => { trunk(d, 34, 5, "#a8a49a"); crownOf(d, [[-14, -50], [14, -50], [0, -62], [-22, -40], [22, -40], [0, -44], [-10, -60], [10, -60]], 12, "#3e7a2a"); dots(d, [[-14, -46], [10, -42], [0, -58], [18, -50], [-20, -36], [4, -38]], 3.4, "#8ac04a"); }, { k: 0.82 }],
    ["hazel", (d) => { for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) d.line([[a * 6, 0], [Math.sin(a) * 30, -40]], 1.8, "#8a5a3a", { line: 0 }); crownOf(d, [[-14, -40], [14, -40], [0, -50], [-20, -28], [20, -28]], 10, "#5a9a3a"); d.each([[-12, -32], [8, -28], [16, -40], [-4, -42]], (x, y) => d.line([[x, y], [x + 1, y + 9]], 2, "#e8d060", { line: 0.5 })); d.each([[0, -30], [-16, -22]], (x, y) => { d.circle(x, y, 3, "#b07a3a"); d.blob([[x - 4, y - 2], [x, y - 6], [x + 4, y - 2], [x, y]], "#9ac060", { line: 0.5 }); }); }],
    ["elder", (d) => { for (const a of [-0.4, 0, 0.4]) d.line([[0, 0], [Math.sin(a) * 22, -36]], 2.2, "#8a7a6a", { line: 0 }); crownOf(d, [[-14, -42], [14, -42], [0, -52], [-20, -30], [20, -30], [0, -36]], 11, "#3e8a3a"); d.each([[-12, -46], [8, -50], [16, -34], [-18, -30], [0, -36]], (x, y) => { d.ell(x, y, 6, 2.6, "#fbfbf0", { line: 0.5 }); d.each([[x - 3, y - 1], [x, y - 2], [x + 3, y - 1]], (p, q) => d.circle(p, q, 1.3, "#fbfbf0", { line: 0.4 })); }); }],
    ["rowan", (d) => { trunk(d, 38, 2.8, "#8a7a6a"); for (const [a, l] of [[-2.7, 22], [-2.2, 24], [-1.57, 20], [-0.95, 24], [-0.45, 22]]) pinnate(d, 0, -38, a, l, 4, "#5aa03a"); d.each([[-14, -44], [12, -46], [-2, -56], [-20, -34], [18, -36]], (x, y) => { for (const [p, q] of [[0, 0], [2.5, 1], [-2.5, 1], [0, 2.5], [1.5, -2], [-1.5, -2]]) d.circle(x + p, y + q, 1.8, "#e8501a", { line: 0.4 }); }); }, { k: 0.86 }],
    ["hawthorn", (d) => { d.poly([[-4, 0], [-2, -24], [-8, -32], [-1, -28], [3, -36], [3, -24], [4, 0]], "#6a5040"); crownOf(d, [[-14, -40], [12, -42], [0, -52], [-18, -30], [18, -30], [0, -38]], 10, "#3e7a2a"); for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 4 + (i % 6) * 3; d.circle(Math.cos(a) * r * 1.3, -42 + Math.sin(a) * r * 0.8, 2, "#fbfbf0", { line: 0.4 }); } d.each([[-6, -26], [8, -30]], (x, y) => d.circle(x, y, 2, "#c8201a", { line: 0.4 })); }],
    ["holly", (d) => { trunk(d, 10, 3, "#6a5a4a"); for (const [y, w] of [[-14, 18], [-28, 15], [-42, 11], [-56, 6]]) d.poly([[-w, y], [-w * 0.6, y - 4], [-w * 0.75, y - 9], [-w * 0.3, y - 10], [0, y - 18], [w * 0.3, y - 10], [w * 0.75, y - 9], [w * 0.6, y - 4], [w, y]], "#1e5a2a"); d.each([[-8, -18], [6, -24], [-2, -36], [5, -46], [10, -16], [-6, -44]], (x, y) => { d.circle(x, y, 1.9, "#e0201a", { line: 0.4 }); d.circle(x + 2.6, y + 0.8, 1.9, "#e0201a", { line: 0.4 }); }); }],
    ["laurel", (d) => { d.rect(-2, -12, 4, 12, "#6a5040", { line: 0 }); d.ell(0, -40, 18, 30, "#2f6a32"); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 3 + (i % 5) * 3; d.ell(Math.cos(a) * r, -40 + Math.sin(a) * r * 1.6, 5, 2, "#4a8a42", { rot: a, line: 0.5 }); } d.each([[-6, -24], [8, -32], [2, -50]], (x, y) => d.circle(x, y, 1.6, "#2a2030", { line: 0 })); }],
    ["magnolia", (d) => { trunk(d, 26, 3.5, "#6a5a5a"); for (const [x, y] of [[-20, -48], [-8, -62], [8, -62], [20, -48]]) d.line([[0, -24], [x, y]], 2, "#6a5a5a", { line: 0 }); d.each([[-20, -48], [-8, -62], [8, -62], [20, -48], [-12, -40], [12, -40], [0, -50]], (x, y) => { d.blob([[x - 5, y - 4], [x - 4, y + 4], [x, y + 6], [x + 4, y + 4], [x + 5, y - 4], [x + 2, y - 1], [x, y - 7], [x - 2, y - 1]], "#f6d8e6", { edge: "#c88aa8" }); d.line([[x, y + 5], [x, y - 2]], 0.8, "#c86a98", { line: 0 }); }); }, { k: 0.86 }],
    ["laburnum", (d) => { trunk(d, 34, 3, "#7a6a5a"); crownOf(d, [[-12, -50], [12, -50], [0, -60], [-16, -42], [16, -42]], 10, "#6aa040"); d.each([[-18, -40], [-8, -42], [2, -44], [12, -42], [20, -38], [-13, -48], [7, -50]], (x, y) => { for (let j = 0; j < 6; j++) d.circle(x + Math.sin(j) * 0.8, y + j * 3, 2 - j * 0.18, "#f6d21a", { line: 0.4 }); }); }, { k: 0.86 }],
    ["tuliptree", (d) => { trunk(d, 40, 4, "#6a5a48"); d.blob([[0, -96], [-14, -80], [-18, -56], [-12, -38], [12, -38], [18, -56], [14, -80]], "#5a9a3a"); d.each([[-8, -50], [6, -60], [-4, -72], [8, -44], [2, -84]], (x, y) => { d.poly([[x - 3.5, y - 4], [x - 3, y + 2], [x, y + 3.5], [x + 3, y + 2], [x + 3.5, y - 4]], "#9ad06a", { line: 0.5 }); d.rect(x - 3, y - 1, 6, 2.5, "#f08a2a", { line: 0 }); }); }],
    ["dracaena", (d) => { d.poly([[-7, 0], [-4, -30], [4, -30], [7, 0]], "#a8a49a"); for (const [x, y] of [[-16, -46], [-6, -52], [6, -52], [16, -46]]) d.line([[x * 0.2, -30], [x * 0.6, -40], [x, y]], 3, "#a8a49a"); d.ell(0, -54, 26, 9, "#4a7a4a"); for (let i = 0; i < 19; i++) { const x = -24 + i * 2.7; d.line([[x, -54], [x * 1.1, -62 - Math.cos(x / 8) * 2]], 1.6, "#5a8a5a", { line: 0 }); } }, { k: 0.86 }],
  ]),
  groups: { fruittrees2: ["apricottree", "peartree", "plumtree", "almondtree", "walnuttree"] },
};

// ---- SMALL PLANTS: garden and wayside flowers (three rows) --------------------------------------------------------
const bell = (d, x, y, col) => d.blob([[x - 4, y], [x - 3.5, y + 7], [x - 6, y + 10], [x, y + 9], [x + 6, y + 10], [x + 3.5, y + 7], [x + 4, y]], col);
const flowersmall = {
  bg: grassBg(ROWS3),
  parts: lay(8, ROWS3, [
    ["calendula", (d) => { stalk(d, 30, [[0.4, 1], [0.6, -1]], "#5a9a3a"); petals(d, 0, -38, 16, 18, 2.6, "#f6901a"); d.circle(0, -38, 4.5, "#c0500e"); }, { k: 0.9 }],
    ["tagetes", (d) => { for (const s of [-1, 1]) d.blob([[s * 2, 0], [s * 12, -12], [s * 14, -6], [s * 6, -2]], "#3e7a2a"); d.line([[0, 0], [0, -22]], 2, LEAF, { line: 0 }); for (const [x, y, r] of [[-8, -28, 8], [8, -32, 9]]) { d.line([[0, -18], [x, y]], 1.6, LEAF, { line: 0 }); d.circle(x, y, r, "#f6a81a"); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; d.circle(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.35, i % 2 ? "#f6c02a" : "#e0701a", { line: 0.4 }); } d.circle(x, y, r * 0.35, "#a8401a", { line: 0 }); } }, { k: 0.9 }],
    ["lotus", (d) => { d.ell(0, -3, 22, 4, "#4f9bd9", { water: true }); d.ell(-10, -4, 10, 3, "#3e8a3a"); d.line([[4, -4], [4, -14]], 1.6, LEAF, { line: 0 }); for (const [a, w] of [[-1, 4], [1, 4], [-0.5, 5], [0.5, 5], [0, 5]]) { d.g.save(); d.g.translate(4, -16); d.g.rotate(a); d.blob([[0, 0], [-w, -10], [0, -22], [w, -10]], a === 0 ? "#fbd0e0" : "#f4a0c0"); d.g.restore(); } d.ell(4, -18, 4, 2, "#e8d04a", { line: 0.5 }); }],
    ["bellflower", (d) => { d.curve([[0, 0], [-2, -30], [6, -48]], 1.5, "#5d9a5a", { line: 0 }); leafAt(d, -1, -14, -2.6, 10, "#5d9a5a"); for (const [x, y] of [[-1, -28], [2, -38], [6, -48]]) { d.curve([[x, y], [x + 5, y - 1], [x + 8, y + 2]], 1, "#5d9a5a", { line: 0 }); bell(d, x + 8, y + 2, "#7a6ad8"); } }],
    ["primrose", (d) => { for (const a of [-1.2, -0.5, 0.5, 1.2]) leafAt(d, 0, 0, -Math.PI / 2 + a, 14, "#7ab04a"); d.line([[0, 0], [0, -32]], 1.6, "#7ab04a", { line: 0 }); for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) { const x = Math.sin(a) * 9, y = -32 + Math.cos(a) * 6; d.line([[0, -32], [x, y]], 0.8, "#7ab04a", { line: 0 }); d.poly([[x - 1.5, y], [x - 3.5, y + 6], [x + 3.5, y + 6], [x + 1.5, y]], "#f6d21a", { line: 0.5 }); d.circle(x, y + 6, 1, "#e0801a", { line: 0 }); } }],
    ["deadnettle", (d) => { d.line([[0, 0], [0, -46]], 1.8, "#4a7a3a", { line: 0 }); for (const y of [-10, -24, -38]) { for (const s of [-1, 1]) d.poly([[0, y], [s * 5, y - 5], [s * 8, y - 3], [s * 11, y - 5], [s * 13, y], [s * 8, y + 3]], "#4a8a3a"); d.each([[-4, y - 4], [4, y - 4], [-2, y - 6], [2, y - 6]], (x, q) => d.blob([[x, q], [x + Math.sign(x) * 3, q - 3], [x + Math.sign(x) * 4, q + 1]], "#fbfbf0", { edge: "#b8c0b0" })); } }],
    ["horsetail", (d) => { d.line([[0, 0], [0, -50]], 2.6, "#7ab04a"); for (let y = -6; y > -50; y -= 8) { d.rect(-2, y, 4, 1.4, "#3e6a2a", { line: 0 }); for (const s of [-1, 1]) for (const k of [0.6, 1]) d.line([[0, y], [s * 14 * k * (1 + y / 90), y + 7]], 0.8, "#6aa040", { line: 0 }); } d.ell(0, -52, 2.2, 4, "#8a7a4a"); }],
    ["peony", (d) => { stalk(d, 26, [[0.4, 1], [0.5, -1]], "#3e7a3a"); for (const [r, c] of [[14, "#f06a9a"], [11, "#f48ab0"], [7.5, "#f8a8c4"], [4, "#fbc8da"]]) for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7 + r; d.circle(Math.cos(a) * r * 0.4, -38 + Math.sin(a) * r * 0.4, r * 0.6, c, { line: 0.5 }); } }],
    ["lilac", (d) => { d.curve([[0, 0], [2, -20], [0, -28]], 1.8, "#6a5a4a", { line: 0 }); for (const s of [-1, 1]) d.blob([[0, -14], [s * 6, -22], [s * 14, -18], [s * 8, -10]], "#3e8a3a"); for (let i = 0; i < 6; i++) for (let j = -(5 - i) / 2; j <= (5 - i) / 2; j++) d.circle(j * 4.2, -30 - i * 4.4, 2.6, i % 2 ? "#b88ae0" : "#a070d0", { line: 0.4 }); }],
    ["jasmine", (d) => { d.curve([[-10, 0], [-4, -20], [6, -36], [14, -44]], 1.4, "#4a7a3a", { line: 0 }); for (const [x, y, a] of [[-6, -14, -2.6], [2, -28, 0.3], [10, -40, -2.2]]) leafAt(d, x, y, a, 9, "#2f6a2a"); d.each([[-2, -24], [8, -36], [14, -46], [-8, -34], [4, -46]], (x, y) => { for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; d.ell(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2.6, 1.4, "#fbfbf0", { rot: a, edge: "#b8c0b0", line: 0.5 }); } d.circle(x, y, 0.9, "#e8d04a", { line: 0 }); }); }],
    ["geranium", (d) => { d.poly([[-12, -14], [12, -14], [9, 0], [-9, 0]], "#c8693a"); d.rect(-14, -18, 28, 5, "#d87a4a", { r: 1.5 }); for (const [x, y] of [[-10, -22], [9, -24], [0, -20]]) { d.circle(x, y, 6, LEAF); d.arc(x, y, 3.5, 0, 6.28, 1, "#8a6a2a"); } for (const [x, y] of [[-6, -40], [7, -44]]) { d.line([[x * 0.3, -20], [x, y]], 1.3, LEAF, { line: 0 }); for (let i = 0; i < 7; i++) { const a = i * 0.9; d.circle(x + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6, 2.6, "#e0302a", { line: 0.4 }); } d.circle(x, y, 2.4, "#e84a3a", { line: 0 }); } }],
    ["chrysanthemum", (d) => { stalk(d, 28, [[0.4, -1], [0.55, 1]], "#4a8a3a"); for (const [r, n, c] of [[15, 18, "#d88a1a"], [11, 14, "#e8a82a"], [7, 10, "#f2c23a"]]) for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n + r; d.ell(Math.cos(a) * r * 0.6, -38 + Math.sin(a) * r * 0.6, r * 0.42, 1.8, c, { rot: a, line: 0.4 }); } d.circle(0, -38, 2.6, "#f6d24a", { line: 0 }); }, { k: 0.84 }],
    ["rhododendron", (d) => { crownOf(d, [[-12, -16], [12, -16], [0, -24]], 11, "#2f6a32"); for (let i = 0; i < 6; i++) leafAt(d, -14 + i * 6, -12 - (i % 2) * 6, -Math.PI / 2 + (i - 2.5) * 0.4, 10, "#3e7a3a"); for (const [x, y] of [[-12, -30], [12, -32], [0, -42]]) for (let i = 0; i < 7; i++) { const a = i * 0.9; d.circle(x + Math.cos(a) * 4.5, y + Math.sin(a) * 3.6, 3.4, i % 2 ? "#d04aa0" : "#c03a8a", { line: 0.4 }); } }, { k: 0.84 }],
    ["aster", (d) => { for (const [x, y] of [[-10, -30], [8, -36], [0, -22], [12, -20], [-12, -16]]) { d.line([[0, 0], [x, y]], 1.2, "#5a8a3a", { line: 0 }); petals(d, x, y, 14, 12, 1.6, "#8a6ad8", { line: 0.4 }); d.circle(x, y, 2.4, "#f2c21a", { line: 0 }); } }, { k: 0.84 }],
    ["gerbera", (d) => { d.curve([[0, 0], [-2, -20], [0, -34]], 2, "#5a9a3a", { line: 0 }); for (const s of [-1, 1]) leafAt(d, 0, 0, -Math.PI / 2 + s * 1.1, 14, LEAF); petals(d, 0, -40, 22, 22, 2.8, "#f05a3a", { line: 0.5 }); petals(d, 0, -40, 16, 13, 2, "#f88a5a", { line: 0.4 }); d.circle(0, -40, 4, "#4a3a1a"); }, { k: 0.84 }],
    ["mallow", (d) => { d.line([[0, 0], [0, -46]], 1.6, "#5a8a3a", { line: 0 }); for (const [y, s] of [[-14, 1], [-26, -1]]) d.circle(s * 9, y, 5, "#5a9a3a"); for (const [x, y] of [[0, -46], [8, -32], [-8, -22]]) { if (x) d.line([[0, y + 4], [x, y]], 1, "#5a8a3a", { line: 0 }); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; d.ell(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 4.4, 3, "#d880c0", { rot: a, line: 0.5 }); d.line([[x, y], [x + Math.cos(a) * 6, y + Math.sin(a) * 6]], 0.6, "#8a2a7a", { line: 0 }); } d.circle(x, y, 1.2, "#fbfbf0", { line: 0 }); } }],
    ["coltsfoot", (d) => { d.blob([[8, 0], [2, -8], [6, -16], [14, -16], [20, -8], [14, 0]], "#7a9a6a"); for (const [x, h] of [[-8, 26], [0, 34], [-14, 18]]) { d.line([[x * 0.5, 0], [x, -h]], 2.4, "#b0705a"); for (let y = -4; y > -h; y -= 5) d.line([[x - 2, y], [x + 1, y - 2]], 0.8, "#8a4a3a", { line: 0 }); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; d.line([[x, -h - 3], [x + Math.cos(a) * 6, -h - 3 + Math.sin(a) * 6]], 1.2, "#f6d21a", { line: 0 }); } d.circle(x, -h - 3, 2, "#f2b21a", { line: 0 }); } }],
    ["burdock", (d) => { for (const s of [-1, 1]) d.blob([[0, 0], [s * 8, -4], [s * 22, -10], [s * 22, -2], [s * 12, 2]], "#4a8a3a"); d.line([[0, 0], [0, -40]], 2, "#7a5a3a", { line: 0 }); for (const [x, y] of [[0, -44], [-9, -34], [9, -36]]) { d.line([[0, y + 6], [x, y]], 1, "#7a5a3a", { line: 0 }); d.circle(x, y, 5, "#7a9a4a"); for (let i = 0; i < 10; i++) { const a = i * 0.63; d.line([[x + Math.cos(a) * 4, y + Math.sin(a) * 4], [x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5]], 0.6, "#5a6a3a", { line: 0 }); } d.ell(x, y - 4.5, 3, 2.4, "#a85aa0", { line: 0.4 }); } }],
    ["hogweed", (d) => { d.line([[0, 0], [0, -40]], 2.6, "#6a8a3a"); for (const s of [-1, 1]) d.poly([[0, -6], [s * 8, -14], [s * 12, -10], [s * 18, -16], [s * 18, -6], [s * 6, -2]], "#4a8a3a"); for (let i = 0; i < 9; i++) { const x = -20 + i * 5; d.line([[0, -40], [x, -52 + Math.abs(x) * 0.25]], 0.8, "#6a8a3a", { line: 0 }); } d.ell(0, -54, 22, 4.5, "#fbfbf0", { edge: "#b8c0b0" }); for (let i = 0; i < 12; i++) d.circle(-19 + i * 3.4, -56 + Math.abs(-19 + i * 3.4) * 0.1, 1.8, "#fbfbf0", { line: 0.4 }); }],
    ["plantain", (d) => { for (const a of [-1.3, -0.6, 0.6, 1.3, 0]) { d.g.save(); d.g.rotate(a); d.ell(0, -10, 4.5, 10, LEAF); for (const x of [-2, 0, 2]) d.line([[x * 0.5, -1], [x, -18]], 0.5, "#3a7a2a", { line: 0 }); d.g.restore(); } for (const [x, h] of [[-4, 42], [5, 36]]) { d.line([[0, -4], [x, -h]], 1, "#6a8a4a", { line: 0 }); d.ell(x, -h - 6, 2.4, 7, "#8a6a3a"); } }],
    ["pricklypear", (d) => { for (const [x, y, rx, ry, a] of [[0, -14, 9, 13, 0], [-10, -32, 7, 10, -0.4], [10, -34, 7, 10, 0.3], [2, -46, 6, 8.5, 0.1]]) { d.ell(x, y, rx, ry, "#6aa05a", { rot: a }); for (const [p, q] of [[-3, -4], [3, -2], [0, 4], [-2, 6], [4, 6]]) d.circle(x + p * rx / 9, y + q * ry / 13, 0.7, "#e8e4b0", { line: 0 }); } d.each([[-14, -42], [14, -44], [2, -55]], (x, y) => d.ell(x, y, 2.6, 3.6, "#d0305a", { line: 0.5 })); }],
    ["russula", (d) => { d.rect(-4.5, -20, 9, 20, "#fbf6ea", { r: 2 }); d.blob([[-18, -20], [-16, -28], [-6, -30], [0, -27], [6, -30], [16, -28], [18, -20], [0, -18]], "#d8302a"); d.ell(-6, -26, 4, 1.5, "#e86a5a", { line: 0 }); }],
  ]),
  groups: { gardenflowers: ["calendula", "tagetes", "peony", "geranium", "chrysanthemum", "aster", "gerbera"] },
};

// ---- FIELD WORK: the mill, the vineyard and the orchard on the hills; the plough, sowing, irrigation; the harvest ----
const OXC = "#8a6a4a", SACK = "#e8dcc0";
const fieldwork = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, sky(P), { line: 0 });
    d.blob([[-20, 110], [-10, 70], [60, 62], [140, 54], [220, 56], [300, 48], [360, 58], [360, 110]], P.dark ? "#3e5a34" : "#a8d07a", { line: 0 });
    d.rect(0, 100, 340, 100, P.dark ? "#4a5a34" : "#c8dc8a", { line: 0 });
    d.rect(0, 112, 150, 44, P.dark ? "#5a4434" : "#a8805a", { line: 0 }); for (let y = 116; y < 156; y += 6) d.line([[0, y], [124, y]], 1.4, P.dark ? "#3e2e22" : "#8a6040", { line: 0 });
    d.rect(170, 154, 170, 6, P.dark ? "#5a6a3a" : "#d8c870", { line: 0 });
  },
  parts: [
    ["watermill", 0, 0, 1, (d) => {
      d.rect(0, 92, 96, 14, "#4f9bd9", { water: true, line: 0 });
      d.rect(6, 44, 50, 54, "#d8ccb4"); for (let y = 54; y < 98; y += 8) d.line([[6, y], [56, y]], 0.6, "#b8a88e", { line: 0 });
      d.poly([[0, 46], [31, 20], [62, 46]], "#9a3a2a"); d.rect(22, 72, 14, 26, "#6a4a2a"); d.rect(12, 56, 9, 9, "#9fd3f2", { line: 0.6 }); d.rect(40, 56, 9, 9, "#9fd3f2", { line: 0.6 });
      d.circle(74, 80, 20, null, { edge: "#6a4a2a", line: 3 }); d.circle(74, 80, 4, "#6a4a2a");
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; d.line([[74, 80], [74 + Math.cos(a) * 20, 80 + Math.sin(a) * 20]], 1.6, "#8a6a4a", { line: 0 }); d.rect(74 + Math.cos(a) * 20 - 3, 80 + Math.sin(a) * 20 - 3, 6, 6, "#a8804a", { line: 0.5 }); }
    }, { box: [0, 20, 96, 106] }],
    ["miller", 0, 0, 1, (d) => person(d, 108, 108, 0.4, { shirt: "#f4f2ea", legs: "#8a8a92", apron: "#e8e2d4", hat: "toque", hair: "#8a7a6a", moust: true }, (d) => { d.blob([[16, -2], [14, -30], [20, -38], [34, -38], [40, -30], [38, -2]], SACK); d.line([[18, -34], [36, -34]], 2, "#a8906a", { line: 0 }); }), { box: [100, 62, 126, 110] }],
    ["vineyard", 0, 0, 1, (d) => { for (let r = 0; r < 4; r++) { const y = 62 + r * 9, x0 = 138 + r * 2, x1 = 214 - r * 2; d.line([[x0, y], [x1, y - 4]], 0.8, "#6a5a4a", { line: 0 }); for (let x = x0 + 3; x < x1; x += 8) { const yy = y - (x - x0) * 0.05; d.line([[x, yy + 2], [x, yy - 6]], 1, "#6a4a2a", { line: 0 }); d.circle(x, yy - 6, 3, LEAF, { line: 0.5 }); if ((x + r) % 3 === 0) d.circle(x + 1.5, yy - 3, 1.6, "#6a2a6a", { line: 0 }); } } }, { box: [136, 50, 216, 96] }],
    ["winegrower", 0, 0, 1, (d) => person(d, 226, 100, 0.36, { shirt: "#7a4a8a", legs: "#4a4a58", hat: "straw" }, (d) => { d.poly([[-34, -36], [-8, -36], [-12, -16], [-30, -16]], WOOD); for (const [x, y] of [[-28, -40], [-21, -42], [-14, -40], [-24, -37]]) d.circle(x, y, 3.2, "#6a2a6a", { line: 0.5 }); }), { box: [212, 58, 236, 102] }],
    ["orchard", 0, 0, 1, (d) => { for (const [x, y] of [[258, 74], [282, 72], [306, 70], [330, 68], [266, 94], [292, 92], [318, 90]]) { d.rect(x - 1.5, y - 2, 3, 10, "#7a5030", { line: 0 }); d.circle(x, y - 6, 8, LEAF); dots(d, [[x - 3, y - 8], [x + 3, y - 4], [x + 1, y - 10]], 1.6, "#d8362f"); } }, { box: [248, 58, 340, 102] }],
    ["ox", 14, 0, 1, (d) => {
      for (const x of [22, 50]) d.rect(x - 3, 126, 6, 20, darker(OXC, 0.85), { r: 2 });
      d.ell(40, 120, 26, 12, OXC); d.curve([[64, 116], [70, 124], [68, 134]], 2, OXC, { line: 0 });
      d.ell(10, 118, 9, 7, OXC); d.ell(4, 122, 5, 4, "#c8a080"); d.circle(10, 114, 1.2, INK, { line: 0 });
      d.curve([[12, 112], [16, 104], [22, 104]], 2.2, "#f4ecd8"); d.curve([[8, 112], [2, 104], [-2, 106]], 2.2, "#f4ecd8");
      for (const x of [30, 58]) d.rect(x - 3, 126, 6, 20, OXC, { r: 2 });
    }, { box: [-2, 102, 70, 148] }],
    ["yoke", 14, 0, 1, (d) => { d.rect(8, 104, 28, 6, "#d8a860", { r: 3 }); for (const x of [14, 30]) d.arc(x, 110, 4.5, 0, Math.PI, 2, "#8a5a2a"); }, { box: [6, 100, 38, 118] }],
    ["ploughman", 14, 0, 1, (d) => {
      d.line([[30, 108], [92, 126]], 1.2, "#6a4a2a", { line: 0 });
      d.line([[90, 124], [108, 140]], 2.5, "#8a5a2a"); d.line([[104, 116], [112, 140]], 2, "#8a5a2a"); d.poly([[100, 140], [116, 140], [110, 146], [96, 146]], "#8a8f96");
      person(d, 122, 152, 0.4, { shirt: "#5a7a3a", legs: "#6a5a4a", hat: "straw" });
    }, { box: [88, 106, 132, 152] }],
    ["sower", 0, 0, 1, (d) => { person(d, 168, 152, 0.4, { shirt: "#c8a04a", legs: "#5a5a6a", hair: "#4a3a2a", raise: true }, (d) => { d.blob([[-16, -44], [-28, -40], [-30, -26], [-18, -22], [-10, -30]], SACK); d.line([[-12, -66], [-20, -42]], 2, "#a8906a", { line: 0 }); }); d.each([[180, 110], [186, 116], [190, 108], [194, 120], [198, 112], [184, 124], [200, 126]], (x, y) => d.ell(x, y, 1.3, 0.9, "#c89a4a", { line: 0 })); }, { box: [156, 104, 202, 154] }],
    ["irrigation", 0, 0, 1, (d) => {
      d.rect(214, 140, 120, 6, "#4f9bd9", { water: true });
      for (let x = 224; x < 334; x += 16) { d.rect(x - 2, 120, 4, 20, "#4f9bd9", { water: true, line: 0.5 }); for (const y of [126, 134]) { d.line([[x - 6, y], [x - 6, y - 6]], 1, LEAF, { line: 0 }); d.line([[x + 6, y], [x + 6, y - 6]], 1, LEAF, { line: 0 }); } }
      d.line([[290, 118], [290, 98]], 2, "#8a8f96"); d.rect(286, 96, 8, 4, "#5a6a7a", { r: 1 });
      for (const s of [-1, 1]) d.curve([[290, 96], [290 + s * 14, 90], [290 + s * 26, 104]], 0.8, "#86c3ea", { dash: [2, 2], line: 0 });
    }, { box: [212, 88, 336, 148] }],
    ["reaper", 0, 0, 1, (d) => person(d, 30, 194, 0.4, { shirt: "#e8e2d0", legs: "#4a5a8a", hat: "straw", dress: true }), { box: [20, 148, 42, 196] }],
    ["sickle", 0, 0, 1, (d) => { d.line([[38, 182], [42, 176]], 2.4, "#8a5a2a", { line: 0.5 }); d.arc(48, 172, 7, Math.PI * 0.9, Math.PI * 2.2, 2, "#c9cdd4"); }, { box: [34, 162, 58, 186] }],
    ["sheaf", 0, 0, 1, (d) => { for (const x of [72, 100, 128]) { for (let i = -4; i <= 4; i++) d.line([[x + i * 1.6, 194], [x + i * 2.4, 162]], 1.4, "#d8b04a", { line: 0 }); for (let i = -4; i <= 4; i++) d.ell(x + i * 2.4, 162, 1.4, 3.5, "#e8c45a", { line: 0.4 }); d.rect(x - 8, 176, 16, 3, "#a8803a", { line: 0 }); } }, { box: [60, 156, 140, 196] }],
    ["manure", 0, 0, 1, (d) => { d.blob([[160, 196], [164, 184], [176, 176], [190, 178], [200, 186], [204, 196]], "#6a4a2a"); d.each([[172, 184], [186, 182], [194, 190], [178, 192]], (x, y) => d.line([[x - 3, y], [x + 3, y - 1]], 1, "#c8a84a", { line: 0 })); d.line([[196, 182], [210, 158]], 1.8, "#a8804a"); for (const dx of [-3, 0, 3]) d.line([[195 + dx, 184], [194 + dx, 192]], 1, "#8a8f96", { line: 0 }); d.each([[176, 170], [184, 166]], (x, y) => d.curve([[x, y], [x - 2, y - 4], [x + 1, y - 8]], 0.8, "#9a9aa0", { line: 0 })); }, { box: [158, 156, 212, 198] }],
    ["fertiliser", 0, 0, 1, (d) => { d.poly([[232, 196], [230, 168], [234, 164], [254, 164], [258, 168], [256, 196]], "#f4f2ea"); d.rect(236, 176, 16, 10, "#3fa83a", { line: 0 }); d.text("NPK", 244, 181, 5.5, "#fbfbf8"); d.each([[262, 192], [266, 188], [268, 194], [272, 190]], (x, y) => d.circle(x, y, 1.4, "#b8c8e8", { line: 0.4 })); }, { box: [228, 160, 274, 198] }],
  ],
  groups: { ploughing: ["ox", "yoke", "ploughman"], harvest: ["reaper", "sickle", "sheaf"] },
};

// ---- THE YARD: the cowshed, the kennel and its dog, the shepherd, the beekeeper, the lumberjack, the gardener, the hunter
const DOGC = "#c8964a";
const yard = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, sky(P), { line: 0 });
    d.blob([[180, 120], [220, 82], [280, 70], [360, 78], [360, 130]], P.dark ? "#3e5a34" : "#a8d07a", { line: 0 });
    d.rect(0, 118, 340, 82, P.dark ? "#3e5a32" : "#b9d88a", { line: 0 });
  },
  parts: [
    ["cowshed", 0, 0, 1, (d) => {
      d.rect(6, 52, 104, 74, "#c84a3a"); for (let x = 12; x < 110; x += 8) d.line([[x, 56], [x, 124]], 0.7, "#a8382a", { line: 0 });
      d.poly([[0, 56], [58, 26], [116, 56]], "#6a6a72"); d.rect(36, 78, 44, 48, "#3a2a20");
      for (const s of [-1, 1]) { d.ell(58 + s * 13, 92, 4, 2, "#f4f2ea", { rot: s * 0.3 }); d.curve([[58 + s * 6, 90], [58 + s * 9, 84], [58 + s * 6, 80]], 1.6, "#e8dcc0"); }
      d.ell(58, 98, 11, 9, "#f4f2ea"); d.ell(54, 96, 4, 3, "#2a2a30", { line: 0 }); d.ell(58, 104, 7, 4, "#f0b8b0"); d.circle(54, 95, 1, "#fbfbf8", { line: 0 }); d.circle(62, 95, 1, INK, { line: 0 });
    }, { box: [0, 26, 116, 126] }],
    ["kennel", 0, 0, 1, (d) => { d.rect(124, 104, 40, 30, WOOD); d.poly([[118, 106], [144, 84], [170, 106]], "#8a4a2a"); d.blob([[134, 134], [134, 118], [144, 112], [154, 118], [154, 134]], "#3a2a20"); }, { box: [118, 84, 170, 136] }],
    ["dog", 0, 0, 1, (d) => {
      d.ell(186, 132, 14, 9, DOGC); d.rect(174, 132, 5, 12, DOGC, { r: 2 }); d.rect(194, 132, 5, 12, DOGC, { r: 2 }); d.curve([[199, 128], [206, 120], [208, 112]], 2.4, DOGC);
      d.circle(178, 118, 8, DOGC); d.ell(170, 121, 6, 4, DOGC); d.ell(182, 113, 3, 6, darker(DOGC, 0.75), { rot: 0.3 }); d.circle(176, 116, 1.2, INK, { line: 0 }); d.circle(165, 120, 1.4, INK, { line: 0 });
    }, { box: [160, 108, 210, 146] }],
    ["collar", 0, 0, 1, (d) => { d.ell(182, 125, 5, 2.4, null, { edge: "#d0302a", line: 2.2, rot: 1.2 }); d.circle(180, 129, 1.4, "#f2c21a", { line: 0.4 }); }, { box: [176, 118, 188, 132] }],
    ["muzzle", 0, 0, 1, (d) => { d.ell(168, 121, 6.5, 4.6, null, { edge: "#4a3a2a", line: 1.2 }); for (const x of [165, 168, 171]) d.line([[x, 117], [x, 125]], 0.8, "#4a3a2a", { line: 0 }); d.line([[174, 118], [180, 112]], 1, "#4a3a2a", { line: 0 }); }, { box: [160, 112, 182, 127] }],
    ["shepherd", 0, 0, 1, (d) => {
      for (const [x, y] of [[262, 108], [282, 104], [302, 110], [322, 102], [292, 92]]) { d.ell(x, y, 8, 5.5, "#f4f2ea"); d.ell(x - 8, y - 1, 3, 2.6, INK); d.line([[x - 4, y + 4], [x - 4, y + 8]], 1.2, INK, { line: 0 }); d.line([[x + 4, y + 4], [x + 4, y + 8]], 1.2, INK, { line: 0 }); }
      person(d, 242, 116, 0.36, { shirt: "#8a6a4a", legs: "#5a4a3a", hat: "straw", beard: true, hair: "#6a5a4a" }, (d) => { d.line([[20, -30], [22, -110]], 2.6, "#8a5a2a", { line: 0.5 }); d.arc(30, -110, 8, Math.PI, Math.PI * 2, 2.6, "#8a5a2a"); });
    }, { box: [232, 70, 332, 118] }],
    ["beekeeper", 0, 0, 1, (d) => person(d, 36, 194, 0.42, { shirt: "#f4f2ea", legs: "#f4f2ea", gloves: "#e8d8a0", hair: "#6a5a4a" }, (d) => {
      d.ell(0, -97, 24, 4, "#f4f2ea"); d.blob([[-12, -98], [-11, -108], [0, -112], [11, -108], [12, -98]], "#f4f2ea"); d.rect(-14, -97, 28, 25, "#2a2a30", { line: 0 }); d.circle(-4.5, -88, 1.4, "#fbfbf8", { line: 0 }); d.circle(4.5, -88, 1.4, "#fbfbf8", { line: 0 });
      d.rect(22, -46, 12, 18, "#c9cdd4", { r: 2 }); d.poly([[24, -46], [32, -46], [30, -54], [26, -54]], "#9aa0a8"); d.curve([[28, -56], [26, -64], [30, -72]], 1.2, "#b8bcc4", { line: 0 });
    }), { box: [24, 146, 52, 196] }],
    ["hives", 0, 0, 1, (d) => { for (const x of [70, 96]) { d.rect(x - 10, 168, 20, 26, "#f2c430"); d.rect(x - 12, 164, 24, 5, "#e0a020", { r: 1 }); d.line([[x - 10, 180], [x + 10, 180]], 0.8, "#c89010", { line: 0 }); d.rect(x - 4, 190, 8, 2, "#3a2a20", { line: 0 }); } d.each([[80, 158], [88, 152], [104, 160]], (x, y) => { d.ell(x, y, 2, 1.4, "#f2c430", { line: 0.4 }); d.line([[x - 1, y], [x + 1, y]], 0.6, INK, { line: 0 }); }); }, { box: [58, 150, 110, 196] }],
    ["lumberjack", 0, 0, 1, (d) => {
      d.poly([[110, 194], [112, 180], [138, 180], [140, 194]], "#7a5030"); d.ell(125, 180, 13, 3.5, "#e2c08a");
      person(d, 164, 194, 0.42, { shirt: "#c0302a", legs: "#3a4a6a", hat: "peak", hatc: "#3a3a44", beard: true, raise: true }, (d) => { d.line([[22, -98], [-6, -132]], 4, "#a8804a", { line: 0.5 }); d.poly([[-14, -146], [2, -134], [-6, -126], [-22, -134]], "#8a8f96"); });
    }, { box: [108, 138, 180, 196] }],
    ["gardener", 0, 0, 1, (d) => {
      d.rect(218, 184, 60, 10, "#8a5a3a", { r: 3 }); d.each([[226, 184], [240, 184], [254, 184], [268, 184]], (x, y) => { d.line([[x, y], [x, y - 8]], 1.2, LEAF, { line: 0 }); d.ell(x - 3, y - 7, 3, 1.6, "#5aa63a", { rot: -0.5 }); d.ell(x + 3, y - 8, 3, 1.6, "#5aa63a", { rot: 0.5 }); });
      person(d, 206, 194, 0.42, { shirt: "#4f8a3a", legs: "#3a5a8a", bib: true, hat: "straw" }, (d) => { d.rect(16, -40, 22, 18, "#3f8ac8", { r: 2 }); d.line([[36, -36], [52, -50]], 3, "#3f8ac8", { line: 0 }); d.each([[54, -46], [56, -40], [58, -34]], (x, y) => d.line([[x, y], [x + 2, y + 6]], 1, "#86c3ea", { line: 0 })); });
    }, { box: [194, 146, 280, 196] }],
    ["hunter", 0, 0, 1, (d) => person(d, 300, 194, 0.42, { shirt: "#5a6a3a", legs: "#4a4a3a", hat: "peak", hatc: "#3e5a2a", moust: true }, (d) => { d.line([[-20, -30], [-18, -86]], 3, "#6a4a2a", { line: 0.5 }); d.line([[-18, -80], [-17, -100]], 2, "#5a5a62", { line: 0.5 }); }), { box: [286, 146, 314, 196] }],
    ["trap", 0, 0, 1, (d) => { d.rect(314, 186, 22, 8, "#c8a070", { r: 1 }); d.line([[316, 186], [334, 186]], 1.2, "#8a8f96", { line: 0 }); d.rect(318, 182, 14, 4, null, { edge: "#8a8f96", line: 1.2 }); d.poly([[322, 186], [330, 186], [330, 180]], "#f2c430", { line: 0.5 }); }, { box: [312, 176, 338, 196] }],
  ],
};

export const PLANTS = { blossom, woodland, groves, flowersmall, fieldwork, yard };
