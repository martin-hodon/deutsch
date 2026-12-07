// pictboardbodymore.js -- BOARDS added 2026-12-05 (engine/pictflat.js has what a board is; engine/pictboards.js gathers
// them), each thing built from plain geometric parts:
// THE HEAD AND THROAT (a head from the side -- scalp, crown, temple, cheekbone, Adam's apple --, the same head cut down the
// middle -- cerebellum, spinal cord, tonsil, larynx, oesophagus --, and three close-ups: the eye, the ear, a tooth),
// THE TISSUES (the chest: bronchi, diaphragm; the heart cut open; the knee joint; the spine's discs, the marrow in a
// bone, a cell and what is in it, a neuron, a nerve), THE SKIN (a face with spots, the skin cut through, goose pimples,
// the hands, a leg with a cramp and a sprain), THE LARDER (meats, the egg, dairy and dishes, doughs and bread) and THE
// PANTRY (pasta, pulses, herbs and jars, fruit, nuts and vegetables).
import { darker } from "./pictflat.js";

const TAU = 2 * Math.PI, INK = "#3a3a44", SKIN = "#f4cfae", SKE = "#c89a7a", BONE = "#f4efe0", BE = "#a89c80";
const card = (P) => (P.dark ? "#2a2838" : "#f3f1f8"), pane = (P) => (P.dark ? "#3a3850" : "#ffffff");
const panes = (d, P, rects) => { d.rect(0, 0, 340, 200, card(P), { line: 0 }); for (const [x, y, w, h] of rects) d.rect(x, y, w, h, pane(P), { r: 10, edge: P.dark ? "#4a4862" : "#dcd8e8" }); };
const mirror = (pts, cx) => pts.map(([x, y]) => [2 * cx - x, y]);
const drop = (d, x, y, r, col) => d.blob([[x, y - r * 1.8], [x + r, y], [x, y + r], [x - r, y]], col);

// ---- THE HEAD AND THROAT ----------------------------------------------------------------------------------------------
// (a head from the side, facing right; the section is the same head 116 to the right)
const HEAD = [[22, 80], [20, 56], [30, 36], [50, 24], [70, 26], [84, 40], [88, 58], [88, 70], [96, 86], [90, 90], [91, 98], [89, 104], [86, 112], [80, 120], [66, 124], [56, 120], [44, 112], [30, 100]];
const NECK = [[38, 104], [70, 118], [76, 176], [34, 176]];
const CAP = [[20, 70], [18, 52], [28, 32], [48, 20], [70, 22], [84, 34], [87, 48], [76, 40], [58, 36], [42, 42], [33, 56], [31, 74]];
const SHIRT = [[8, 196], [14, 180], [38, 170], [76, 170], [100, 180], [106, 196]];
const sh = (pts, dx) => pts.map(([x, y]) => [x + dx, y]);
const throat = {
  bg(d, P) {
    panes(d, P, [[4, 4, 108, 192], [116, 4, 118, 192], [238, 4, 98, 62], [238, 69, 98, 62], [238, 134, 98, 62]]);
    // (the head from outside)
    d.blob(SHIRT, "#5a7ab8", { line: 0.6 });
    d.blob(NECK, SKIN, { edge: SKE }); d.blob(HEAD, SKIN, { edge: SKE });
    d.blob(CAP, "#6b4226");
    d.ell(46, 80, 6, 10, "#ecbe9a", { edge: SKE }); d.curve([[44, 74], [48, 78], [46, 86]], 1, SKE, { line: 0 });
    d.ell(79, 64, 4, 2.2, "#ffffff", { edge: "#b8a8a0" }); d.circle(81, 64, 1.5, INK, { line: 0 }); d.line([[73, 58], [84, 57]], 1.6, "#6b4226", { line: 0 });
    d.line([[86, 103], [90, 103]], 1.2, "#b8604a", { line: 0 }); d.circle(91, 89, 1, "#b8806a", { line: 0 });
    // (the head cut down the middle)
    d.blob(sh(SHIRT, 116), "#5a7ab8", { line: 0.6 });
    d.blob(sh(NECK, 116), "#f6dccb", { edge: SKE }); d.blob(sh(HEAD, 116), "#f6dccb", { edge: SKE });
    d.curve(sh([[24, 80], [22, 56], [31, 37], [50, 26], [70, 28], [82, 41], [86, 58], [85, 70]], 116), 4, BONE, { edge: BE });   // (the skull)
    d.blob([[142, 64], [140, 44], [152, 32], [170, 28], [188, 32], [198, 46], [198, 58], [186, 64], [166, 66], [150, 70]], "#f0b8c4", { edge: "#c88898" });
    for (const p of [[[150, 44], [160, 40], [158, 50]], [[168, 34], [174, 44], [182, 40]], [[186, 50], [178, 56], [170, 52]]]) d.curve(p, 1, "#c88898", { line: 0 });
    d.line([[170, 64], [166, 82]], 6, "#f0b8c4", { edge: "#c88898" });                                   // (the brainstem)
    for (let y = 90; y < 172; y += 9) d.rect(162, y, 10, 7, BONE, { r: 2, edge: BE });                   // (the spine)
    d.blob([[184, 74], [196, 70], [206, 80], [204, 88], [188, 88]], "#e8a0a8", { edge: "#c87880" });     // (the nose's cavity)
    d.line([[181, 84], [180, 118]], 6, "#8a3a48", { line: 0 });                                          // (the throat behind)
    d.blob([[184, 92], [196, 92], [206, 98], [204, 104], [188, 104]], "#8a3a48", { line: 0 });            // (the mouth)
    d.blob([[180, 108], [186, 96], [198, 95], [205, 99], [198, 106], [186, 112]], "#e86a7a", { edge: "#b84a5a" });   // (the tongue)
    d.rect(186, 134, 8, 40, "#b8d0e0", { r: 2 }); for (let y = 137; y < 172; y += 5) d.line([[186, y], [194, y]], 1, "#88a0b8", { line: 0 });
    // (the eye: lens, iris, the white, the optic nerve)
    d.circle(292, 35, 23, "#ffffff", { edge: "#b8b0c0" });
    d.line([[314, 36], [332, 42]], 5, "#f2d070", { edge: "#b89a40" });
    d.line([[273, 21], [273, 27]], 2.2, "#3f8fc8", { line: 0 }); d.line([[273, 43], [273, 49]], 2.2, "#3f8fc8", { line: 0 });
    d.ell(275, 35, 3.5, 8, "#a8d0e8", { edge: "#7aa0c0" });
    // (the ear: the canal, the hammer and anvil, the cochlea)
    d.rect(240, 72, 22, 56, "#f0c8a8", { r: 6, line: 0 }); d.rect(240, 95, 28, 10, "#5a2a22", { r: 4, line: 0 });
    d.ell(286, 100, 18, 20, "#fbeee6", { edge: "#e0c8c0" });
    d.line([[272, 94], [278, 92], [282, 98]], 2.4, BONE, { edge: BE });
    d.circle(316, 104, 8, "#d8c8e8", { edge: "#9a88b8" }); d.arc(316, 104, 4.5, 0, 5, 1.2, "#9a88b8"); d.arc(316, 104, 2, 0, 5, 1, "#9a88b8");
    for (const [x, y, r] of [[310, 84, 6], [318, 86, 5]]) d.arc(x, y, r, Math.PI, 2.2 * Math.PI, 2, "#b8a8d0");
    // (a tooth in its gum, cut through: the dentine, the pulp)
    d.rect(242, 166, 90, 26, "#f08a9a", { r: 6, edge: "#c86a7a" });
    d.blob([[275, 166], [273, 152], [277, 142], [287, 146], [297, 142], [301, 152], [299, 166], [295, 186], [288, 192], [281, 186]], "#f2e6c8", { edge: "#b8a888" });
    d.blob([[284, 172], [283, 158], [287, 154], [291, 158], [290, 172], [289, 186], [286, 186]], "#e0707a", { line: 0 });
  },
  parts: [
    ["scalp", 0, 0, 1, (d) => { d.blob(CAP, "#f0b8a0", { edge: "#c88a70" }); for (let i = 0; i < 22; i++) { const t = i / 21, x = 24 + t * 60, y = 64 - Math.sin(t * Math.PI) * 38 + (i % 3) * 3; d.line([[x, y], [x + 1.5, y - 3]], 0.9, "#6b4226", { line: 0 }); } }, { box: [18, 20, 88, 74] }],
    ["crown", 0, 0, 1, (d) => { d.circle(50, 24, 6, "#9a6a44", { edge: "#4a2a16" }); d.arc(50, 24, 3.8, 0, 5.4, 1, "#f0d8b8"); d.arc(50, 24, 1.8, 1, 6, 0.9, "#f0d8b8"); }, { box: [42, 16, 58, 32] }],
    ["temple", 0, 0, 1, (d) => d.ell(65, 56, 6, 7, "#e89a8a", { edge: "#c06a5a" }), { box: [58, 48, 72, 64] }],
    ["cheekbone", 0, 0, 1, (d) => d.curve([[56, 73], [67, 75.5], [79, 71]], 3, "#e08a6a"), { box: [52, 68, 82, 78] }],
    ["adamsapple", 0, 0, 1, (d) => { d.ell(73, 140, 4.5, 7, "#e8a888", { edge: "#b87a5a" }); d.curve([[73, 134], [76, 140], [73, 146]], 1, "#b87a5a", { line: 0 }); }, { box: [68, 132, 78, 148] }],
    ["cerebellum", 0, 0, 1, (d) => { d.ell(154, 72, 12, 7, "#d86a88", { edge: "#9a3a58" }); for (const k of [-3, 0, 3]) d.curve([[144, 72 + k], [154, 70 + k], [164, 72 + k]], 0.8, "#9a3a58", { line: 0 }); }, { box: [142, 64, 166, 80] }],
    ["spinalcord", 0, 0, 1, (d) => d.curve([[166, 80], [160, 98], [158, 130], [158, 176]], 3.6, "#f2c040"), { box: [154, 78, 168, 176] }],
    ["tonsil", 0, 0, 1, (d) => d.ell(183, 100, 3.6, 5.5, "#e03a6a", { edge: "#9a1a3a" }), { box: [178, 94, 188, 106] }],
    ["larynx", 0, 0, 1, (d) => { d.rect(184, 116, 12, 18, "#7ab0d8", { r: 3 }); d.line([[186, 125], [190, 123]], 1.2, "#2a5a8a", { line: 0 }); d.line([[194, 125], [190, 123]], 1.2, "#2a5a8a", { line: 0 }); }, { box: [182, 114, 198, 136] }],
    ["oesophagus", 0, 0, 1, (d) => d.line([[179, 116], [178, 176]], 5.5, "#e87a6a"), { box: [174, 114, 184, 176] }],
    ["vitreous", 0, 0, 1, (d) => d.blob([[279, 22], [292, 14], [306, 20], [312, 35], [306, 50], [292, 56], [279, 48], [278, 35]], "#bfe0f2", { edge: "#7aaed0" }), { box: [278, 14, 312, 56] }],
    ["retina", 0, 0, 1, (d) => d.arc(292, 35, 21, -1.15, 1.15, 3.4, "#e0583a"), { box: [300, 14, 314, 56] }],
    ["cornea", 0, 0, 1, (d) => d.ell(271, 35, 7, 13, "#cfeefc", { a0: Math.PI / 2, a1: 1.5 * Math.PI, close: true, edge: "#4a9ad0", line: 1.6 }), { box: [264, 22, 272, 48] }],
    ["eardrum", 0, 0, 1, (d) => d.ell(269, 100, 2.4, 9, "#f0a090", { edge: "#b05a4a" }), { box: [266, 90, 272, 110] }],
    ["stapes", 0, 0, 1, (d) => { d.circle(284, 100, 2, "#f2c860"); d.line([[285, 99], [293, 95.5]], 1.4, "#e0a830", { line: 0.6 }); d.line([[285, 101], [293, 104.5]], 1.4, "#e0a830", { line: 0.6 }); d.rect(292.5, 94, 3, 12, "#f2c860", { r: 1 }); }, { box: [281, 93, 297, 107] }],
    ["enamel", 0, 0, 1, (d) => d.line([[275.5, 164], [273.5, 152], [277, 143], [287, 147], [297, 143], [300.5, 152], [298.5, 164]], 3.4, "#ffffff", { edge: "#5a8ab8" }), { box: [272, 140, 302, 166] }],
  ],
  groups: { eye: ["cornea", "retina", "vitreous"] },
};

// ---- THE TISSUES: the chest, the heart, the knee, the spine, the marrow, cells and nerves -----------------------------
const tissues = {
  bg(d, P) {
    panes(d, P, [[4, 4, 108, 192], [116, 4, 108, 94], [116, 102, 108, 94], [228, 4, 54, 62], [284, 4, 52, 62], [228, 69, 54, 62], [284, 69, 52, 62], [228, 134, 54, 62], [284, 134, 52, 62]]);
    // (the chest: the trunk, the lungs, the windpipe)
    d.blob([[20, 30], [40, 14], [76, 14], [96, 30], [100, 120], [96, 192], [20, 192], [16, 120]], "#f6dccb", { edge: SKE });
    const LUNG = [[52, 42], [38, 44], [26, 70], [22, 110], [28, 124], [50, 118], [54, 90]];
    d.blob(LUNG, "#f4c0c4", { edge: "#d08890" }); d.blob(mirror(LUNG, 58), "#f4c0c4", { edge: "#d08890" });
    d.rect(55, 8, 6, 36, "#b8d0e0", { r: 2 }); for (let y = 11; y < 42; y += 5) d.line([[55, y], [61, y]], 1, "#88a0b8", { line: 0 });
    d.blob([[22, 140], [58, 132], [94, 140], [92, 186], [24, 186]], "#f0d0b8", { line: 0 });
    // (the heart cut open: the wall, the two chambers below, the great vessels)
    d.line([[166, 30], [162, 10], [178, 8], [186, 20]], 6, "#c03030"); d.line([[150, 34], [146, 10]], 5, "#3a5ab0");
    d.blob([[170, 92], [146, 70], [138, 48], [146, 28], [160, 24], [170, 30], [180, 24], [194, 28], [202, 48], [194, 70]], "#b83a3a", { edge: "#7a1a1a" });
    const VEN = [[168, 84], [152, 66], [148, 54], [166, 54]];
    d.blob(VEN, "#f2b0b0", { line: 0 }); d.blob(mirror(VEN, 170), "#f2b0b0", { line: 0 });
    // (the knee: thigh bone, shin bone, fibula, kneecap, the thigh's muscle)
    d.blob([[176, 104], [194, 104], [196, 126], [190, 130]], "#d87070", { edge: "#9a3a3a" });
    d.rect(160, 104, 20, 30, BONE, { edge: BE }); d.blob([[156, 130], [184, 130], [186, 140], [178, 146], [162, 146], [154, 140]], BONE, { edge: BE });
    d.blob([[154, 156], [186, 156], [184, 164], [180, 168], [180, 194], [160, 194], [160, 168], [156, 164]], BONE, { edge: BE });
    d.rect(184, 164, 5, 30, BONE, { edge: BE }); d.ell(194, 138, 4.5, 8, BONE, { edge: BE });
    // (the spine: three vertebrae)
    for (const y of [8, 34, 60]) { d.rect(238, y, 30, 15, BONE, { r: 3, edge: BE }); d.rect(268, y + 3, 10, 6, BONE, { r: 2, edge: BE }); }
    // (a long bone cut down its length)
    d.rect(300, 14, 20, 40, BONE, { edge: BE }); d.ell(310, 13, 13, 6, BONE, { edge: BE }); d.ell(310, 56, 13, 6, BONE, { edge: BE });
  },
  parts: [
    ["bronchus", 0, 0, 1, (d) => {
      for (const s of [-1, 1]) {
        const X = (x) => 58 + s * x;
        d.line([[X(0), 42], [X(14), 58]], 4, "#6aa0d0"); d.line([[X(14), 58], [X(22), 78], [X(26), 100]], 2.6, "#6aa0d0"); d.line([[X(14), 58], [X(12), 84], [X(14), 104]], 2.6, "#6aa0d0");
        d.line([[X(22), 78], [X(30), 86]], 1.6, "#6aa0d0"); d.line([[X(12), 84], [X(6), 96]], 1.6, "#6aa0d0"); d.line([[X(17), 66], [X(26), 64]], 1.6, "#6aa0d0");
      }
    }, { box: [28, 40, 88, 106] }],
    ["diaphragm", 0, 0, 1, (d) => d.curve([[18, 136], [34, 120], [58, 126], [82, 120], [98, 136]], 5, "#c85a5a"), { box: [18, 116, 98, 140] }],
    ["atrium", 0, 0, 1, (d) => { const A = [[150, 50], [149, 38], [158, 32], [166, 36], [166, 50]]; d.blob(A, "#f06a7a", { edge: "#9a2030" }); d.blob(mirror(A, 170), "#f06a7a", { edge: "#9a2030" }); }, { box: [148, 30, 192, 52] }],
    ["ligament", 0, 0, 1, (d) => { d.line([[155, 134], [157, 164]], 3.6, "#e8dca8"); d.line([[185, 134], [183, 162]], 3.6, "#e8dca8"); d.line([[164, 144], [176, 158]], 2.4, "#e8dca8"); d.line([[176, 144], [164, 158]], 2.4, "#e8dca8"); }, { box: [152, 132, 188, 166] }],
    ["cartilage", 0, 0, 1, (d) => { d.curve([[155, 141], [162, 146.5], [178, 146.5], [185, 141]], 3.2, "#8ad0f0"); d.line([[155, 155.5], [185, 155.5]], 3.2, "#8ad0f0"); }, { front: true, box: [152, 138, 188, 158] }],
    ["tendon", 0, 0, 1, (d) => { d.line([[193, 118], [195, 130]], 3.6, "#f0e0a0"); d.line([[195, 146], [186, 168]], 3.6, "#f0e0a0"); }, { box: [184, 116, 200, 170] }],
    ["joint", 0, 0, 1, (d) => d.ell(171, 150, 25, 16, null, { edge: "#8a5ad8", line: 2.4 }), { box: [146, 134, 196, 166] }],
    ["disc", 0, 0, 1, (d) => { for (const y of [24, 50]) { d.rect(239, y, 28, 8, "#7ab8e0", { r: 3 }); d.ell(253, y + 4, 6, 2.4, "#c8e4f4", { line: 0 }); } }, { box: [238, 22, 268, 60] }],
    ["marrow", 0, 0, 1, (d) => { d.rect(304, 18, 12, 34, "#d84a4a", { r: 4 }); for (const [x, y] of [[307, 24], [312, 32], [308, 40], [313, 46]]) d.circle(x, y, 1.4, "#f0c040", { line: 0 }); }, { box: [302, 16, 318, 54] }],
    ["cell", 0, 0, 1, (d) => { d.blob([[234, 98], [240, 80], [256, 74], [272, 82], [278, 100], [270, 118], [252, 124], [238, 116]], "#f6dcec", { edge: "#a86a98" }); d.circle(252, 96, 8, "#9a6ac8", { edge: "#6a3a98" }); d.circle(254, 95, 2.4, "#5a2a88", { line: 0 }); for (const [x, y] of [[242, 108], [262, 84], [244, 86]]) d.circle(x, y, 1.6, "#c890b8", { line: 0 }); }, { box: [232, 72, 280, 126] }],
    ["mitochondrion", 0, 0, 1, (d) => { d.ell(264, 110, 9, 4.6, "#f09a40", { rot: -0.4, edge: "#a85a10" }); d.line([[258, 112], [260, 108], [262, 113], [264, 107], [266, 112], [268, 106], [270, 110]], 0.9, "#a85a10", { line: 0 }); }, { front: true, box: [254, 102, 274, 118] }],
    ["chromosome", 0, 0, 1, (d) => { for (const s of [-1, 1]) d.curve([[310 + s * 12, 80], [310 + s * 3, 100], [310 + s * 10, 120]], 6.5, "#8a5ac8"); d.circle(310, 100, 3.6, "#6a3aa8", { line: 0 }); for (const y of [86, 112]) for (const s of [-1, 1]) d.line([[310 + s * 11 - 3, y], [310 + s * 11 + 3, y]], 1.4, "#5a2a98", { line: 0 }); }, { box: [294, 76, 326, 124] }],
    ["neuron", 0, 0, 1, (d) => {
      for (let i = 0; i < 6; i++) { const a = 1.2 + i * 0.75, x = 244 + Math.cos(a) * 16, y = 160 + Math.sin(a) * 16; d.line([[244, 160], [x, y]], 1.6, "#e0a030"); d.line([[x, y], [x + Math.cos(a + 0.6) * 5, y + Math.sin(a + 0.6) * 5]], 1, "#e0a030"); }
      d.line([[248, 164], [272, 184]], 1.6, "#e0a030"); for (const t of [0.25, 0.55, 0.85]) d.ell(248 + 24 * t, 164 + 20 * t, 3.6, 1.8, "#f6dca0", { rot: 0.7, edge: "#b88020" });
      for (const a of [-0.3, 0.7, 1.4]) d.line([[272, 184], [272 + Math.cos(a) * 6, 184 + Math.sin(a) * 6]], 1, "#e0a030");
      d.circle(244, 160, 6.5, "#f0b040", { edge: "#a87010" }); d.circle(244, 160, 2.4, "#a87010", { line: 0 });
    }, { box: [230, 142, 280, 192] }],
    ["nerve", 0, 0, 1, (d) => { d.rect(296, 156, 34, 18, "#f2d070", { r: 4, edge: "#b89a30" }); d.line([[300, 160], [328, 160]], 0.8, "#c8a840", { line: 0 }); d.line([[300, 170], [328, 170]], 0.8, "#c8a840", { line: 0 }); d.ell(296, 165, 6, 9, "#f8e8a8", { edge: "#b89a30" }); for (const [x, y] of [[294, 161], [298, 161], [293, 166], [297, 166], [295, 170], [299, 169]]) d.circle(x, y, 1.6, "#e8b840", { edge: "#b89a30", line: 0.5 }); }, { box: [288, 154, 332, 176] }],
  ],
  groups: { knee: ["joint", "cartilage", "ligament", "tendon"] },
};

// ---- THE SKIN: a face, the skin cut through, goose pimples, the hands, a leg -------------------------------------------
const HAND = (d, x, palm) => {
  d.line([[x - 14, 70], [x - 22, 54]], 8, SKIN, { edge: SKE });
  for (const [dx, top] of [[-11, 24], [-3, 18], [5, 20], [13, 28]]) { d.rect(x + dx - 3.8, top, 7.6, 44 - top + 6, SKIN, { r: 3.8, edge: SKE }); if (!palm) d.rect(x + dx - 2.6, top + 1.5, 5.2, 6, "#f8e0e0", { r: 2.4, edge: "#d8b0a8" }); }
  d.rect(x - 16, 44, 33, 36, SKIN, { r: 9, edge: SKE }); d.rect(x - 11, 80, 22, 16, SKIN, { edge: SKE, line: 0 });
  if (palm) { d.curve([[x - 14, 56], [x - 2, 52], [x + 14, 50]], 0.9, SKE, { line: 0 }); d.curve([[x - 8, 74], [x - 10, 62], [x - 4, 50]], 0.9, SKE, { line: 0 }); }
  else for (const dx of [-11, -3, 5, 13]) d.curve([[x + dx - 2, 47], [x + dx, 45], [x + dx + 2, 47]], 0.8, SKE, { line: 0 });
};
const LEG = [[264, 104], [288, 104], [288, 140], [287, 166], [300, 174], [318, 178], [326, 188], [268, 190], [266, 176], [272, 160], [262, 140], [256, 122]];
const skin = {
  bg(d, P) {
    panes(d, P, [[4, 4, 108, 128], [4, 136, 108, 60], [116, 4, 108, 106], [116, 114, 108, 82], [228, 4, 108, 94], [228, 102, 108, 94]]);
    // (a face from the front)
    d.rect(48, 100, 20, 30, SKIN, { edge: SKE }); d.ell(24, 66, 5, 9, SKIN, { edge: SKE }); d.ell(92, 66, 5, 9, SKIN, { edge: SKE });
    d.ell(58, 66, 34, 42, SKIN, { edge: SKE });
    d.blob([[24, 56], [26, 34], [40, 22], [58, 18], [76, 22], [90, 34], [92, 56], [84, 38], [66, 30], [46, 32], [32, 40]], "#6b4226");
    for (const s of [-1, 1]) { d.ell(58 + s * 13, 58, 5, 3, "#ffffff", { edge: "#b8a8a0" }); d.circle(58 + s * 13, 58, 1.8, INK, { line: 0 }); d.line([[58 + s * 8, 50], [58 + s * 19, 50]], 1.6, "#6b4226", { line: 0 }); }
    d.line([[58, 60], [55, 78], [61, 80]], 1.2, SKE, { line: 0 }); d.curve([[46, 90], [58, 96], [70, 90]], 1.6, "#b8604a", { line: 0 });
    // (a forearm)
    d.rect(10, 150, 96, 30, SKIN, { r: 14, edge: SKE });
    // (the skin cut through: the top layer, the dermis, the fat; a hair in its root)
    d.rect(120, 20, 100, 14, "#eebe9a", { line: 0 }); d.rect(120, 34, 100, 46, "#f6d8c8", { line: 0 }); d.rect(120, 80, 100, 26, "#f8eab8", { line: 0 });
    for (let i = 0; i < 9; i++) d.circle(126 + i * 11, 93 + (i % 2) * 5, 5, "#fbf2cc", { edge: "#e0cc88" });
    d.line([[120, 20], [220, 20]], 1.2, "#c08a6a", { line: 0 });
    d.line([[200, 64], [204, 20], [210, 6]], 1.6, "#4a2a16", { line: 0 }); d.ell(200, 66, 3.5, 4.5, "#8a5a36", { line: 0 });
    // (a patch of skin, an arm's)
    d.rect(122, 120, 96, 70, SKIN, { r: 8, edge: SKE });
    // (the hands: the back of one, the palm of the other)
    HAND(d, 256, false); HAND(d, 310, true);
    // (a leg, from the knee down)
    d.blob(LEG, SKIN, { edge: SKE });
  },
  parts: [
    ["acne", 0, 0, 1, (d) => { for (const [x, y] of [[38, 76], [42, 84], [34, 82], [78, 74], [74, 84], [82, 80], [66, 38], [50, 40], [58, 36]]) { d.circle(x, y, 2.4, "#e05a4a", { edge: "#a83a2a" }); d.circle(x, y - 0.6, 0.8, "#fff4d8", { line: 0 }); } }, { box: [30, 32, 86, 88] }],
    ["blackhead", 0, 0, 1, (d) => { for (const [x, y] of [[53, 74], [56, 72], [60, 74], [58, 77], [62, 77], [55, 77]]) d.circle(x, y, 1.1, "#2a2020", { line: 0 }); }, { box: [50, 68, 66, 80] }],
    ["dimple", 0, 0, 1, (d) => { for (const s of [-1, 1]) d.curve([[58 + s * 16, 86], [58 + s * 18.5, 91], [58 + s * 16.5, 96]], 1.6, "#c0604a", { line: 0 }); }, { box: [38, 84, 78, 98] }],
    ["eczema", 0, 0, 1, (d) => { d.blob([[36, 158], [52, 153], [72, 156], [80, 166], [68, 174], [46, 175], [32, 168]], "#e47a6a", { edge: "#b84a3a" }); for (const [x, y] of [[42, 162], [52, 168], [62, 160], [70, 168], [48, 158], [58, 171]]) d.line([[x - 2, y], [x + 2, y - 1]], 1.2, "#fff0e0", { line: 0 }); for (const p of [[[44, 166], [50, 163], [54, 166]], [[60, 165], [66, 162], [70, 164]]]) d.line(p, 0.8, "#a83a2a", { line: 0 }); }, { box: [30, 150, 82, 178] }],
    ["pore", 0, 0, 1, (d) => { d.poly([[142, 19], [158, 19], [152, 30], [148, 30]], "#7a4a3a"); }, { box: [140, 16, 160, 32] }],
    ["gland", 0, 0, 1, (d) => { d.line([[150, 30], [150, 80]], 2, "#5a9ad0", { line: 0.6 }); d.curve([[150, 80], [142, 84], [144, 92], [156, 92], [158, 84], [146, 86], [148, 96], [160, 96], [158, 88]], 2.6, "#5a9ad0"); }, { box: [138, 28, 164, 100] }],
    ["sweat", 0, 0, 1, (d) => { drop(d, 150, 13, 3, "#6ab8f0"); drop(d, 138, 15, 2.2, "#6ab8f0"); drop(d, 162, 14, 2.4, "#6ab8f0"); }, { box: [134, 6, 166, 18] }],
    ["goosepimples", 0, 0, 1, (d) => { for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { const x = 130 + c * 11.5 + (r % 2) * 5, y = 128 + r * 11; if (x > 214) continue; d.circle(x, y, 2.6, "#eebc98", { edge: "#c08a6a" }); d.circle(x - 0.8, y - 0.8, 0.8, "#fff0e0", { line: 0 }); d.line([[x, y - 1], [x + 1, y - 7]], 0.7, "#6b4226", { line: 0 }); } }, { box: [124, 118, 216, 188] }],
    ["hangnail", 0, 0, 1, (d) => { d.circle(251.5, 21, 3.4, null, { edge: "#e05a4a", line: 1.6 }); d.line([[255, 21], [259, 16]], 1.4, "#e07a5a", { line: 0.6 }); }, { box: [246, 14, 260, 26] }],
    ["wart", 0, 0, 1, (d) => { d.circle(262, 62, 4, "#c89a7a", { edge: "#8a5a3a" }); for (const [x, y] of [[261, 60.5], [263.5, 62], [261, 63.5]]) d.circle(x, y, 0.9, "#8a5a3a", { line: 0 }); }, { box: [256, 56, 268, 68] }],
    ["callus", 0, 0, 1, (d) => { for (const dx of [-11, -3, 5, 13]) d.ell(310 + dx, 48, 3.4, 2.6, "#e8c870", { edge: "#b08a30" }); d.ell(300, 70, 4, 3, "#e8c870", { edge: "#b08a30" }); }, { box: [296, 44, 326, 74] }],
    ["cramp", 0, 0, 1, (d) => { d.blob([[264, 108], [274, 108], [274, 140], [270, 154], [262, 140], [257, 122]], "#e05a5a", { edge: "#a02a2a" }); d.line([[250, 112], [246, 120], [252, 124], [247, 132]], 1.8, "#e8a020", { line: 0.6 }); d.line([[254, 140], [250, 146], [255, 148]], 1.6, "#e8a020", { line: 0.6 }); }, { box: [244, 106, 276, 156] }],
    ["sprain", 0, 0, 1, (d) => { d.ell(280, 176, 11, 8, "#ea8a7a", { edge: "#c04a3a" }); d.arc(280, 176, 15, 0.3, 2.8, 1.8, "#c04a3a"); d.poly([[293, 181], [298, 177], [298, 185]], "#c04a3a", { line: 0 }); }, { box: [266, 164, 298, 192] }],
  ],
  groups: { spots: ["acne", "blackhead"] },
};

// ---- food on shelves: a grid of slots, each one or more parts drawn round the slot's middle -----------------------------
const shelves = (rows, top) => (d, P) => {
  d.rect(0, 0, 340, 200, P.dark ? "#2c2a3a" : "#f2ece2", { line: 0 });
  for (let r = 0; r < rows; r++) d.rect(4, top + r * 66 + 16, 332, 5, P.dark ? "#6b5a4a" : "#c89a6a", { line: 0 });
};
const slots = (list, cols, dx, x0, top, k) => list.flatMap((slot, i) => slot.map(([id, draw, o]) => [id, x0 + (i % cols) * dx, top + Math.floor(i / cols) * 66, k, draw, { box: [-20, -20, 20, 20], ...o }]));
const plate = (d, rx = 19, col = "#ffffff") => { d.ell(0, 12, rx, rx * 0.3, col, { edge: "#b8b8c8" }); };
const bowl = (d, col = "#e8e4f0", w = 18) => d.poly([[-w, 0], [w, 0], [w * 0.7, 14], [-w * 0.7, 14]], col, { edge: darker(col, 0.7) });
const jar = (d, col, lid = "#c8b040") => { d.rect(-12, -10, 24, 26, "#e8f0f4", { r: 4, edge: "#9ab0c0" }); d.rect(-10, -4, 20, 18, col, { r: 3, line: 0 }); d.rect(-13, -16, 26, 7, lid, { r: 2 }); };
const pile = (d, n, f) => { for (let i = 0; i < n; i++) { const row = Math.floor(Math.sqrt(i * 2)), x = ((i * 37) % 29) - 14, y = 14 - ((i * 13) % 5) - row * 1.5; f(x, y - Math.max(0, 8 - Math.abs(x) * 0.6), i); } };
const BREAD = [[-14, 14], [-16, -2], [-12, -12], [0, -16], [12, -12], [16, -2], [14, 14]];

// THE LARDER: meats, the egg, the dairy and the dishes, the doughs and the bread
const LARDER = [
  [["lamb", (d) => { for (const [x, y] of [[-15, -10], [-9, -13], [-17, -16], [-11, -19], [-5, -17]]) d.circle(x, y, 4.2, "#fbfaf4", { edge: "#b8b0a0" }); d.ell(-9, -9, 3.6, 5, "#3a3236", { rot: 0.3, line: 0 }); d.ell(-4, -13, 3, 1.4, "#3a3236", { rot: -0.3, line: 0 }); d.circle(-8, -10, 0.8, "#ffffff", { line: 0 }); for (let i = 0; i < 3; i++) { const x = -2 + i * 9; d.line([[x + 1, 2], [x + 5, -16]], 2.4, BONE, { edge: BE }); d.ell(x, 7, 5.5, 8, "#c84a5a", { edge: "#8a2a3a" }); d.ell(x - 3, 7, 2, 7, "#f4e4d0", { line: 0 }); } }]],
  [["veal", (d) => { d.ell(-20, -15, 3.6, 2, "#c88a5a", { rot: -0.4, edge: "#8a5a30" }); d.ell(-6, -15, 3.6, 2, "#c88a5a", { rot: 0.4, edge: "#8a5a30" }); d.ell(-13, -11, 6.4, 7.6, "#c88a5a", { edge: "#8a5a30" }); d.rect(-14.5, -18, 3, 9, "#ffffff", { r: 1.5, line: 0 }); d.ell(-13, -5.5, 4.2, 3, "#f4c8b8", { edge: "#b08070" }); for (const s of [-1, 1]) { d.circle(-13 + s * 3.6, -12, 1, INK, { line: 0 }); d.circle(-13 + s * 1.6, -5.5, 0.6, "#8a5a50", { line: 0 }); } d.blob([[-14, 4], [-6, -4], [10, -6], [18, 2], [14, 12], [-8, 14]], "#f2b8aa", { edge: "#c07a6a" }); d.curve([[-6, 4], [2, 2], [10, 6]], 1, "#f8dcd0", { line: 0 }); }]],
  [["smokedmeat", (d) => { for (const x of [-6, 4]) d.curve([[x, -6], [x - 4, -11], [x + 2, -15], [x - 2, -20]], 1.6, "#a8a8b0", { line: 0 }); d.blob([[-17, 2], [-12, -6], [12, -6], [17, 2], [14, 14], [-14, 14]], "#6a3020", { edge: "#3a180c" }); d.ell(10, 5, 5, 7, "#b84a40", { edge: "#6a2018" }); d.line([[-12, 0], [4, 0]], 1, "#8a4a30", { line: 0 }); }]],
  [["saltedmeat", (d) => { d.blob([[-14, -4], [14, -4], [16, 14], [-16, 14]], "#c8b494", { edge: "#8a7a5a" }); d.ell(0, -4, 14, 4, "#5a4a38", { line: 0 }); d.blob([[-11, -4], [-6, -10], [6, -11], [11, -5]], "#c8424a", { edge: "#8a2a30" }); for (let i = 0; i < 10; i++) d.rect(-11 + (i * 7) % 22, -12 + (i * 5) % 7, 2.8, 2.8, "#ffffff", { edge: "#8a96aa", line: 0.6 }); for (const [x, y] of [[17, 12], [19, 9], [15, 9], [17, 6]]) d.rect(x, y, 2.6, 2.6, "#ffffff", { edge: "#8a96aa", line: 0.6 }); }]],
  [["liversausage", (d) => { d.rect(-16, -6, 30, 16, "#b89088", { r: 8, edge: "#7a5a50" }); for (const x of [-16, 14]) d.line([[x, 2], [x + (x < 0 ? -4 : 4), -2]], 1.2, "#c8a050", { line: 0 }); d.ell(14, 2, 4, 8, "#d8b8ac", { edge: "#7a5a50" }); for (const [x, y] of [[13, 0], [15, 4], [14, -3]]) d.circle(x, y, 0.7, "#f4e8e0", { line: 0 }); d.ell(-2, 14, 18, 2.4, "#c89a6a", { line: 0 }); }]],
  [["currywurst", (d) => { d.poly([[-18, 2], [18, 2], [14, 14], [-14, 14]], "#ffffff", { edge: "#b8b8c8" }); d.ell(0, 3, 17, 5, "#d8402a", { edge: "#9a2818" }); for (const x of [-11, -4, 3, 10]) d.ell(x, 2, 3.4, 2.6, "#9a5a30", { edge: "#6a3a18" }); for (let i = 0; i < 12; i++) d.circle(-13 + (i * 7) % 26, 0 + (i * 3) % 6, 0.7, "#f0a020", { line: 0 }); d.line([[8, -2], [14, -14]], 1.4, "#d82a2a", { line: 0.5 }); d.line([[13, -14], [12.5, -18]], 0.7, "#d82a2a", { line: 0 }); d.line([[15, -13], [16, -17]], 0.7, "#d82a2a", { line: 0 }); }]],
  [["seafood", (d) => { plate(d); d.curve([[-14, 6], [-16, -2], [-10, -8], [-4, -6]], 4.4, "#f08a50"); d.line([[-4, -6], [0, -10]], 1.2, "#f08a50", { line: 0 }); d.ell(6, 4, 8, 4.6, "#2a2a48", { rot: -0.5, edge: "#101020" }); d.ell(6, 4, 5, 2.6, "#e8a060", { rot: -0.5, line: 0 }); d.arc(-2, 10, 3.4, 0, TAU, 1.6, "#f4e8d0"); d.arc(13, 9, 3, 0, TAU, 1.6, "#f4e8d0"); }]],
  [["lard", (d) => { d.blob([[-13, -6], [13, -6], [14, 14], [-14, 14]], "#c8a888", { edge: "#8a6a4a" }); d.ell(0, -6, 13, 3.6, "#f8f4ea", { edge: "#c8c0b0" }); d.rect(-12, -4, 24, 12, "#f8f4ea", { line: 0 }); for (const [x, y] of [[-6, 0], [4, 3], [-1, 6], [8, -2], [-9, 5]]) d.ell(x, y, 1.6, 1.2, "#a8682a", { line: 0 }); }]],
  [["eggwhite", (d) => { plate(d, 19, "#4a8ac8"); d.blob([[-14, 6], [-12, -4], [-2, -10], [10, -8], [16, 2], [10, 10], [-4, 12]], "#fbfbf4", { edge: "#c8c8b8" }); d.poly([[-18, -12], [-12, -18], [-8, -12], [-12, -8]], "#f0e8d8", { edge: "#b8a890" }); }],
   ["yolk", (d) => { d.circle(1, 1, 6.4, "#f8b020", { edge: "#c07a10" }); d.circle(-1, -1, 1.8, "#fde08a", { line: 0 }); }, { front: true, box: [-8, -8, 8, 8] }]],
  [["cream", (d) => { bowl(d, "#7ab0e0"); d.blob([[-14, 0], [-10, -6], [-4, -8], [-6, -12], [0, -14], [4, -20], [6, -12], [10, -8], [14, 0]], "#fffdf6", { edge: "#c8c0b0" }); d.curve([[-8, -4], [0, -9], [8, -4]], 0.8, "#d8d0c0", { line: 0 }); }]],
  [["broth", (d) => { for (const x of [-6, 4]) d.curve([[x, -6], [x + 3, -11], [x - 1, -16]], 1.2, "#b8b8c4", { line: 0 }); bowl(d, "#ffffff"); d.ell(0, 0, 18, 3.6, "#e8b840", { edge: "#b88a20" }); for (const [x, r] of [[-8, 1.6], [-2, 1], [5, 1.8], [11, 1.1]]) d.circle(x, 0, r, "#f8dc80", { line: 0 }); d.circle(2, 1, 1, "#4a9a3a", { line: 0 }); }]],
  [["applesauce", (d) => { d.circle(12, -8, 7, "#7ac040", { edge: "#4a8a20" }); d.line([[12, -15], [13, -19]], 1.2, "#6a4a2a", { line: 0 }); bowl(d, "#e8e4f0", 15); d.blob([[-14, 0], [-8, -6], [0, -7], [8, -6], [14, 0]], "#f4e098", { edge: "#c8b060" }); d.curve([[-6, -3], [0, -5], [6, -3]], 0.8, "#d8c070", { line: 0 }); }]],
  [["potatosalad", (d) => { bowl(d, "#f0f0f4"); for (const [x, y] of [[-10, -3], [-2, -6], [7, -4], [12, -1], [-5, -1], [3, -1]]) d.ell(x, y, 5, 3.4, "#f4dc8a", { edge: "#c8a850" }); for (const [x, y] of [[-6, -6], [4, -8], [9, -2], [-12, -1]]) d.line([[x, y], [x + 2, y]], 1.2, "#3a9a3a", { line: 0 }); }]],
  [["sauerkraut", (d) => { bowl(d, "#c86a3a"); d.blob([[-14, 0], [-10, -8], [0, -11], [10, -8], [14, 0]], "#e8e4a8", { edge: "#b8b070" }); for (let i = 0; i < 9; i++) d.curve([[-11 + i * 2.6, -1], [-9 + i * 2.6, -5], [-11 + i * 2.6, -8 + (i % 3)]], 0.8, "#b8b070", { line: 0 }); }]],
  [["sourdough", (d) => { d.rect(-12, -12, 24, 28, "#e8f0f4", { r: 4, edge: "#9ab0c0" }); d.rect(-10, 0, 20, 14, "#e8d8b0", { r: 2, line: 0 }); d.blob([[-10, 2], [-6, -4], [0, -2], [6, -5], [10, 2]], "#e8d8b0", { line: 0 }); for (const [x, y, r] of [[-5, 4, 1.6], [3, 8, 1.2], [6, 2, 1], [-2, 10, 1.4], [1, -1, 1]]) d.circle(x, y, r, "#fffaf0", { edge: "#b8a880", line: 0.5 }); d.poly([[-14, -12], [14, -12], [10, -18], [-10, -18]], "#d84a4a", { edge: "#8a2a2a" }); d.line([[-13, -12], [13, -12]], 1.2, "#8a6a3a", { line: 0 }); }]],
  [["yeastdough", (d) => { bowl(d, "#c8a070"); d.blob([[-16, 2], [-14, -8], [-6, -16], [6, -16], [14, -8], [16, 2]], "#f4e4c0", { edge: "#c8b080" }); d.curve([[-6, -12], [0, -14], [6, -12]], 0.8, "#fffaf0", { line: 0 }); }]],
  [["puffpastry", (d) => { d.blob([[-17, 14], [-18, -2], [-14, -10], [0, -12], [14, -10], [18, -2], [17, 14]], "#f2c878", { edge: "#a87420" }); d.blob([[-16, -4], [-12, -11], [0, -13], [12, -11], [16, -4], [0, -7]], "#d88a2a", { edge: "#a06a20" }); for (let i = 0; i < 7; i++) { const y = -2 + i * 2.2; d.curve([[-16, y], [-8, y - 0.8], [0, y + 0.6], [8, y - 0.6], [16, y]], 0.7, "#b88030", { line: 0 }); } }]],
  [["yeast", (d) => { d.poly([[-14, 14], [-14, -2], [14, -2], [14, 14]], "#d8d0b8", { edge: "#9a9078" }); d.poly([[-14, -2], [-6, -10], [20, -10], [14, -2]], "#e8e2cc", { edge: "#9a9078" }); d.poly([[14, -2], [20, -10], [20, 6], [14, 14]], "#c4bca0", { edge: "#9a9078" }); for (const [x, y] of [[-8, 4], [2, 8], [6, 2], [-3, 10]]) d.circle(x, y, 0.9, "#a8a088", { line: 0 }); d.poly([[-18, 16], [-14, 10], [-6, 16]], "#c8ccd4", { edge: "#8a909a" }); }]],
  [["bread", (d) => { d.blob(BREAD, "#f6e2b0", { line: 0 }); for (const [x, y] of [[-6, -2], [4, 4], [-2, 8], [6, -6]]) d.circle(x, y, 1.2, "#e0c890", { line: 0 }); }],
   ["crust", (d) => d.line([...BREAD, BREAD[0]], 2.6, "#a8622a"), { box: [-17, -17, 17, 15] }],
   ["crumb", (d) => { [[18, 13.5], [21.5, 12], [19.5, 9.5], [-18.5, 13.5], [-21, 11.5]].forEach(([x, y], i) => { const r = 1 + (i % 2) * 0.6; d.blob([[x - r, y], [x, y - r], [x + r * 1.2, y - 0.2], [x, y + r * 0.8]], "#d8a860"); }); }, { box: [-23, 8, 23, 15] }]],
  [["breadandbutter", (d) => { d.blob(BREAD, "#f6e2b0", { edge: "#a8622a" }); d.blob([[-11, 10], [-12, -2], [-8, -9], [0, -12], [8, -9], [12, -2], [11, 10]], "#fbe27a", { edge: "#d8b840" }); d.line([[4, 2], [18, -14]], 2.4, "#c8ccd4", { edge: "#8a909a" }); d.line([[18, -14], [21, -18]], 2.8, "#6a4a2a", { line: 0.5 }); }]],
  [["opensandwich", (d) => { d.rect(-17, 4, 34, 10, "#c8945a", { r: 3, edge: "#8a5a2a" }); d.blob([[-17, 4], [-10, -2], [0, 2], [10, -3], [17, 4]], "#7ac040", { edge: "#4a8a20" }); d.rect(-14, -6, 14, 8, "#f8d050", { r: 1, edge: "#c8a020" }); d.ell(8, -4, 7, 4, "#f0a0a0", { edge: "#c06a6a" }); for (const x of [-8, 6]) { d.circle(x, -9, 3.4, "#9ad070", { edge: "#4a8a30" }); d.circle(x, -9, 1.6, "#e8f4d0", { line: 0 }); } }]],
];
const larder = {
  bg: shelves(3, 36),
  parts: slots(LARDER, 7, 48, 26, 36, 1.1),
  groups: { egg: ["yolk", "eggwhite"], meats: ["lamb", "veal", "smokedmeat", "saltedmeat", "liversausage", "currywurst"], doughs: ["sourdough", "yeastdough", "puffpastry"] },
};

// THE PANTRY: pasta, pulses and grains, herbs and jars, fruit, nuts and vegetables
const PANTRY = [
  [["spaetzle", (d) => { plate(d); for (let i = 0; i < 11; i++) { const x = -13 + (i * 7) % 26, y = 6 - (i * 5) % 12; d.curve([[x - 4, y], [x - 1, y - 2], [x + 1, y + 1], [x + 4, y - 1]], 2.2, "#f2d058"); } }]],
  [["gnocchi", (d) => { plate(d); for (const [x, y] of [[-10, 6], [0, 7], [10, 6], [-5, 0], [5, 0], [0, -6]]) { d.ell(x, y, 5, 3.6, "#f4e4b0", { edge: "#c0a868" }); for (const k of [-2, 0, 2]) d.line([[x + k, y - 2.4], [x + k, y + 2.4]], 0.6, "#c0a868", { line: 0 }); } }]],
  [["macaroni", (d) => { pile(d, 11, (x, y, i) => { const a = Math.PI * (1 + (i % 2) * 0.5); d.arc(x, y + 2, 4, a, a + Math.PI, 3.4, "#b08420"); d.arc(x, y + 2, 4, a, a + Math.PI, 2.2, "#f2cc5a"); }); }]],
  [["potatonoodles", (d) => { d.ell(0, 10, 19, 6, "#3a3a44", { edge: "#1a1a20" }); for (const [x, y, r] of [[-8, 4, 0.3], [4, 6, -0.2], [-2, -1, 0.1], [9, 0, 0.5]]) { d.g.save(); d.g.translate(x, y); d.g.rotate(r); d.blob([[-9, 0], [-3, -2.6], [3, -2.6], [9, 0], [3, 2.6], [-3, 2.6]], "#e8b850", { edge: "#a87a20" }); d.ell(1, -1, 3, 0.8, "#c88a28", { line: 0 }); d.g.restore(); } }]],
  [["sesame", (d) => { bowl(d, "#3a6a8a"); d.blob([[-14, 0], [-8, -6], [0, -8], [8, -6], [14, 0]], "#f0e2b8", { edge: "#c8b080" }); for (let i = 0; i < 26; i++) d.ell(-11 + (i * 7) % 22, -5 + (i * 3) % 6, 1.4, 0.8, "#fff6dc", { rot: i, edge: "#b8a070", line: 0.4 }); for (const [x, y] of [[-16, 16], [14, 17], [17, 13]]) d.ell(x, y, 1.6, 0.9, "#f0e2b8", { edge: "#b8a070", line: 0.4 }); }]],
  [["tofu", (d) => { d.poly([[-14, 14], [-14, -2], [8, -2], [8, 14]], "#fbf8ea", { edge: "#b8b098" }); d.poly([[-14, -2], [-6, -10], [16, -10], [8, -2]], "#ffffff", { edge: "#b8b098" }); d.poly([[8, -2], [16, -10], [16, 6], [8, 14]], "#ece6d0", { edge: "#b8b098" }); for (const [x, y] of [[-2, 2], [-8, 8], [2, 10]]) d.line([[x, y], [x + 3, y]], 0.6, "#d8d0b8", { line: 0 }); }]],
  [["chickpea", (d) => { pile(d, 12, (x, y) => { d.circle(x, y, 3.6, "#e8c888", { edge: "#a88848" }); d.line([[x + 1.5, y - 3], [x + 2.5, y - 4.4]], 1, "#a88848", { line: 0 }); }); }]],
  [["soybean", (d) => { d.blob([[-16, 2], [-10, -6], [0, -8], [10, -7], [17, -2], [12, 4], [0, 4], [-10, 6]], "#9ab850", { edge: "#5a7a20" }); for (const x of [-8, 0, 8]) d.ell(x, -2, 3.8, 3.2, "#c8d878", { edge: "#7a9a30" }); for (const x of [-6, 2, 10]) d.ell(x, 11, 3.6, 3, "#f0dc98", { edge: "#b0984a" }); }]],
  [["lentil", (d) => { pile(d, 22, (x, y) => d.ell(x * 0.9, y + 1, 2.6, 1.6, "#e8803a", { edge: "#a8501a", line: 0.6 })); }]],
  [["coffeebean", (d) => { for (const [x, y, r] of [[-6, 0, -0.5], [7, 4, 0.6], [-1, 10, 1.4]]) { d.ell(x, y, 7, 5, "#5a3420", { rot: r, edge: "#2a160a" }); d.g.save(); d.g.translate(x, y); d.g.rotate(r); d.curve([[-6, 0], [-2, 1], [2, -1], [6, 0]], 1, "#2a160a", { line: 0 }); d.g.restore(); } }]],
  [["liquorice", (d) => { d.circle(0, 0, 14, "#1a1a1e", { edge: "#000000" }); d.arc(0, 0, 10, 0, 5.6, 2.4, "#3a3a44"); d.arc(0, 0, 6, 0.5, 6, 2.4, "#3a3a44"); d.circle(0, 0, 3, "#e02a6a", { edge: "#8a1040" }); }]],
  [["sage", (d) => { d.line([[0, 16], [0, -14]], 1.4, "#7a8a6a", { line: 0 }); for (const [y, s] of [[8, -1], [2, 1], [-4, -1], [-10, 1]]) d.ell(s * 7, y, 7.5, 3.6, "#9aae94", { rot: s * 0.4, edge: "#6a7a64" }); d.ell(0, -16, 2.6, 5, "#9aae94", { edge: "#6a7a64" }); }]],
  [["pesto", (d) => { jar(d, "#4a8a2a", "#c8c0b0"); for (const [x, y] of [[-5, 2], [3, 8], [5, 0]]) d.circle(x, y, 1, "#e8d890", { line: 0 }); d.ell(10, -18, 5, 2.6, "#3aaa3a", { rot: -0.4, edge: "#1a6a1a" }); }]],
  [["wildgarlic", (d) => { for (const [a, l] of [[-0.5, 26], [0.05, 30], [0.5, 24]]) { d.g.save(); d.g.translate(0, 16); d.g.rotate(a); d.blob([[0, 0], [-4.5, -l * 0.5], [0, -l], [4.5, -l * 0.5]], "#3aa03a", { edge: "#1a6a1a" }); d.line([[0, 0], [0, -l + 2]], 0.6, "#8ad08a", { line: 0 }); d.g.restore(); } d.line([[9, 16], [12, -10]], 1, "#6aaa5a", { line: 0 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = 12 + Math.cos(a) * 4, y = -12 + Math.sin(a) * 4; d.circle(x, y, 1.8, "#ffffff", { edge: "#b8b8c0", line: 0.5 }); } }]],
  [["gherkin", (d) => { d.rect(-12, -12, 24, 28, "#e8f2f0", { r: 4, edge: "#9ab0b0" }); d.rect(-10, -6, 20, 20, "#d8e8b0", { r: 3, line: 0 }); for (const [x, y, r] of [[-5, 4, 0.2], [4, 3, -0.2], [0, 8, 1.5]]) { d.ell(x, y, 3, 7, "#5a8a2a", { rot: r, edge: "#2a5a10" }); d.circle(x, y - 2, 0.7, "#9ac060", { line: 0 }); } d.circle(-5, -3, 1.4, "#d8c030", { line: 0 }); d.rect(-13, -17, 26, 6, "#c8b040", { r: 2 }); }]],
  [["rhubarb", (d) => { for (const [x, r] of [[-5, -0.25], [0, 0], [5, 0.25]]) { d.g.save(); d.g.translate(x, 16); d.g.rotate(r); d.rect(-2.2, -24, 4.4, 24, "#d83a4a", { r: 2, edge: "#8a1a2a" }); d.g.restore(); } d.blob([[-2, -8], [-14, -10], [-18, -16], [-14, -22], [-6, -20], [0, -24], [8, -21], [15, -22], [18, -15], [12, -9]], "#5aaa3a", { edge: "#2a6a18" }); for (const a of [-2.6, -1.9, -1.2, -0.5]) d.line([[0, -8], [Math.cos(a) * 13, -8 + Math.sin(a) * 13]], 0.8, "#d83a4a", { line: 0 }); }]],
  [["lemonjuice", (d) => { d.poly([[-14, -10], [0, -10], [-2, 14], [-12, 14]], "#f8f8fc", { edge: "#a8b0c0" }); d.poly([[-13.4, -3], [-0.6, -3], [-2, 13], [-12, 13]], "#f8ec80", { line: 0 }); d.ell(10, 10, 8, 4.4, "#f8e040", { edge: "#b8a010" }); d.ell(10, 9, 6, 3, "#fdf4a0", { line: 0 }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; d.line([[10, 9], [10 + Math.cos(a) * 5.4, 9 - Math.sin(a) * 2.6]], 0.6, "#e8d040", { line: 0 }); } }]],
  [["fruitsalad", (d) => { bowl(d, "#f0f0f4"); for (const [x, y, c] of [[-10, -3, "#f07a30"], [-4, -6, "#7ac040"], [2, -4, "#d8303a"], [8, -6, "#f8d040"], [12, -2, "#8a4ac0"], [-6, -1, "#f8d040"], [4, -1, "#7ac040"]]) d.rect(x - 2.6, y - 2.6, 5.2, 5.2, c, { r: 1 }); d.circle(-1, -10, 2.6, "#d8202a", { edge: "#8a1018" }); }]],
  [["mulberry", (d) => { d.curve([[-16, -14], [-4, -12], [12, -14]], 1.4, "#6a4a2a", { line: 0 }); d.ell(10, -6, 8, 4, "#5aa040", { rot: -0.5, edge: "#2a6a20" }); for (const [x, y, r] of [[-10, -2, 0.2], [0, -2, -0.1], [-4, 6, 0.4]]) { d.g.save(); d.g.translate(x, y); d.g.rotate(r); for (let j = 0; j < 7; j++) d.circle((j % 2) * 2.4 - 1.2, -6 + j * 2.2, 2, "#4a1a3a", { edge: "#2a0a1e", line: 0.5 }); d.g.restore(); } }]],
  [["pecan", (d) => { d.ell(-6, 0, 6, 10, "#8a5230", { rot: 0.2, edge: "#4a2a10" }); d.line([[-8, -9], [-4, 9]], 1, "#c8905a", { line: 0 }); d.blob([[4, -6], [10, -10], [16, -4], [14, 6], [8, 10], [3, 4]], "#a8602a", { edge: "#5a3010" }); for (const p of [[[6, -3], [10, -5], [13, -2]], [[5, 2], [9, 0], [13, 3]], [[7, 7], [10, 5]]]) d.curve(p, 1, "#5a3010", { line: 0 }); }]],
  [["brazilnut", (d) => { d.blob([[-15, 10], [-11, -2], [-4, -13], [2, -2], [5, 10], [-5, 13]], "#5a3a24", { edge: "#2a160a" }); for (const x of [-9, -4, 1]) d.line([[x * 0.6 - 4, -8], [x, 11]], 0.7, "#8a6040", { line: 0 }); d.blob([[3, 13], [6, 2], [11, -8], [15, 2], [17, 13], [10, 15]], "#f0e6cc", { edge: "#8a6a3a" }); d.curve([[11, -6], [9, 4], [8, 14]], 1.8, "#9a6a40", { line: 0 }); }]],
  [["sweetpotato", (d) => { d.blob([[-18, 4], [-12, -6], [0, -8], [10, -6], [12, 4], [0, 10], [-12, 10]], "#b0484a", { edge: "#6a2026" }); d.ell(12, -1, 4, 7, "#f08a30", { edge: "#a85010" }); d.ell(12, -1, 2.4, 4.6, "#f8a850", { line: 0 }); d.line([[-18, 4], [-22, 6]], 0.8, "#6a2026", { line: 0 }); }]],
  [["redcabbage", (d) => { d.circle(0, 0, 15, "#7a2a7a", { edge: "#4a104a" }); d.circle(0, 0, 12, "#f0e4f0", { line: 0 }); for (const r of [10, 7, 4]) d.arc(0, 0, r, 0, TAU, 1.6, "#8a3a8a"); for (const a of [0.4, 1.9, 3.4, 4.9]) d.line([[0, 0], [Math.cos(a) * 12, Math.sin(a) * 12]], 1.2, "#8a3a8a", { line: 0 }); d.ell(0, 3, 2, 5, "#f8f0f8", { line: 0 }); }]],
  [["kale", (d) => { for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12, y = 12 - t * 28, w = Math.sin(t * Math.PI) * 13; pts.push([s * (w + (i % 2 ? 2.4 : 0)), y]); } d.blob([[0, 14], ...pts, [0, -16]], "#2a6a3a", { edge: "#103a1a" }); } d.line([[0, 16], [0, -14]], 1.4, "#8ab07a", { line: 0 }); }]],
];
const pantry = {
  bg: shelves(3, 36),
  parts: slots(PANTRY, 8, 42, 23, 36, 0.95),
  groups: { pasta: ["spaetzle", "gnocchi", "macaroni", "potatonoodles"], pulses: ["chickpea", "soybean", "lentil"] },
};

export const BODYMORE = { throat, tissues, skin, larder, pantry };
