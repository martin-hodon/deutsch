// pictboardsociety.js -- BOARDS: law, politics, the army, religion, the arts, sport, school, money, the media (engine/pictflat.js has what a board is; engine/pictboards.js gathers them).
// court (the courtroom), crime (police, thief, prison), politics, throne (the royal hall), army, arms (the weapons on a
// rack), worship (inside a church), holy (houses of worship), graveyard, fable (creatures of fairy tales), stage (the
// theatre), film, studio (the artist's), orchestra, arena (the stadium), sports (the kit), games, satchel (school things),
// lab, checkout (the shop), bank.
import { darker, frock } from "./pictflat.js";

const INK = "#3a3a44", SKIN = "#f4cfae", WHITE = "#fbfbf8", GOLD = "#e6b83a", SILVER = "#c9cdd4", WOOD = "#a9784b", DWOOD = "#7a5232", RED = "#c8323a";
const TAU = 2 * Math.PI;
// (a shape drawn at x, y, scaled k)
const at = (d, x, y, k, f) => { d.g.save(); d.g.translate(x, y); if (k !== 1) d.g.scale(k, k); f(); d.g.restore(); };
const star = (n, r1, r2, cx = 0, cy = 0) => Array.from({ length: 2 * n }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? r2 : r1; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const ring = (n, rx, ry, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry]);

// (a person, flat, standing: drawn from the feet, 0 0, up ~100 -- the head's centre at 0 -86, radius 13; hands where asked)
function person(d, { shirt = "#5d86cf", legs = "#4a4a58", hair = "#6b4226", skin = SKIN, dress = false, robe = null, beard = false, long = false, bald = false,
  hands = [[-20, -31], [20, -31]], sleeve = null, shoes = INK, face = true } = {}) {
  if (robe) d.poly([[-14, -68], [14, -68], [19, -3], [-19, -3]], robe);
  else if (dress) frock(d, shirt);
  else { d.rect(-12, -36, 10, 34, legs, { r: 3 }); d.rect(2, -36, 10, 34, legs, { r: 3 }); d.rect(-14, -68, 28, 36, shirt, { r: 7 }); }
  if (dress) { d.rect(-9, -12, 6, 10, skin, { line: 0.6 }); d.rect(3, -12, 6, 10, skin, { line: 0.6 }); }
  d.ell(-8, 0, 7, 3.5, shoes); d.ell(8, 0, 7, 3.5, shoes);
  const sc = sleeve ?? robe ?? shirt;
  d.line([[-14, -62], hands[0]], 6, sc); d.line([[14, -62], hands[1]], 6, sc); d.circle(...hands[0], 4, skin); d.circle(...hands[1], 4, skin);
  d.rect(-4, -74, 8, 7, skin, { line: 0 });
  if (long) for (const s of [-1, 1]) d.blob([[s * 9, -98], [s * 15, -92], [s * 16, -70], [s * 10, -68], [s * 10, -86]], hair);
  d.circle(0, -86, 13, skin);
  if (!bald) d.blob([[-13, -88], [-10, -100], [10, -100], [13, -88], [8, -94], [-6, -94]], hair);
  if (face) { d.circle(-4.5, -86, 1.4, INK, { line: 0 }); d.circle(4.5, -86, 1.4, INK, { line: 0 }); d.arc(0, -82, 4, 0.3, Math.PI - 0.3, 1.2, "#b8604a"); }
  if (beard) d.blob([[-11, -84], [-8, -74], [0, -70], [8, -74], [11, -84], [0, -78]], hair);
}
const sky = (d, P, top = "#d7ecf8") => d.rect(0, 0, 340, 200, P.dark ? "#3a4a6e" : top, { line: 0 });
const tie = (d, c = "#b83a3a") => { d.poly([[-6, -68], [6, -68], [0, -58]], WHITE, { line: 0.6 }); d.poly([[-2, -64], [2, -64], [3, -46], [0, -42], [-3, -46]], c); };

// ---- THE COURT -------------------------------------------------------------------------------------------------------
const court = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3e3430" : "#efe2d0", { line: 0 });
    for (let x = 17; x < 340; x += 34) d.line([[x, 0], [x, 150]], 1, P.dark ? "#4e4238" : "#dcc8aa", { line: 0 });
    d.rect(0, 150, 340, 50, P.dark ? "#4a3a2e" : "#b98d5e", { line: 0 });
    d.rect(160, 168, 64, 5, WOOD); d.rect(164, 173, 4, 25, DWOOD); d.rect(216, 173, 4, 25, DWOOD);
  },
  parts: [
    ["scales", 170, 34, 0.8, (d) => {
      d.rect(-1.5, -24, 3, 40, GOLD); d.rect(-12, 14, 24, 5, GOLD, { r: 1 }); d.line([[-28, -18], [28, -18]], 3, GOLD); d.circle(0, -26, 3.5, GOLD);
      for (const s of [-1, 1]) { d.line([[s * 28, -18], [s * 19, 2]], 0.9, "#9a7a2a", { line: 0 }); d.line([[s * 28, -18], [s * 37, 2]], 0.9, "#9a7a2a", { line: 0 }); d.ell(s * 28, 2, 11, 5, GOLD, { a0: 0, a1: Math.PI, close: true }); }
    }, { box: [-40, -30, 40, 20] }],
    ["judge", 170, 150, 0.9, (d) => {
      person(d, { robe: "#2b2b33", hair: "#d8d8d8", hands: [[-18, -52], [18, -52]] });
      d.poly([[-5, -70], [5, -70], [3, -58], [-3, -58]], WHITE);
    }, { box: [-20, -102, 20, -50] }],
    ["bench", 0, 0, 1, (d) => { d.rect(120, 98, 100, 52, "#7a4e2c"); d.rect(116, 94, 108, 7, "#8e5e36"); d.rect(132, 108, 76, 34, "#6a4226", { line: 0.6 }); }, { go: [0, 0], box: [116, 94, 224, 150] }],
    ["lawbook", 138, 94, 1, (d) => { d.rect(-10, -26, 20, 26, "#8a2b2b", { r: 2 }); d.rect(-10, -26, 4, 26, "#6a1f1f", { line: 0 }); d.text("§", 2, -13, 14, GOLD); }, { box: [-11, -27, 11, 1] }],
    ["gavel", 200, 94, 1, (d) => {
      d.ell(0, -3, 11, 4, DWOOD); d.rect(-11, -4, 22, 3, DWOOD, { line: 0 });
      d.g.save(); d.g.translate(-2, -12); d.g.rotate(-0.6); d.line([[0, 0], [20, 0]], 3, "#8e5e36"); d.rect(-5, -7, 10, 14, "#6a4226", { r: 2 }); d.g.restore();
    }, { box: [-12, -22, 16, 2] }],
    ["jury", 0, 0, 1, (d) => {
      for (const [x, c, h] of [[26, "#c0603a", "#3a2412"], [52, "#5a8a5a", "#c9a36a"], [78, "#6a6aa8", "#5a4232"]]) at(d, x, 146, 0.6, () => person(d, { shirt: c, hair: h }));
      d.rect(8, 112, 90, 38, "#8e5e36"); d.rect(6, 108, 94, 6, "#7a4e2c");
    }, { box: [8, 80, 98, 150] }],
    ["witness", 252, 150, 0.8, (d) => {
      person(d, { shirt: "#e0913a", hair: "#3a2412", long: true, hands: [[-20, -48], [22, -112]] });
      d.rect(-28, -50, 56, 50, "#8e5e36"); d.rect(-30, -54, 60, 6, "#7a4e2c");
    }, { box: [-30, -118, 30, 0] }],
    ["lawyer", 92, 198, 0.82, (d) => {
      person(d, { shirt: "#3a3e4e", legs: "#2e3240", hair: "#6b4226", hands: [[-20, -31], [30, -74]] }); tie(d);
      d.rect(-30, -38, 16, 12, "#6a4226", { r: 2 });
    }, { box: [-30, -102, 32, 2] }],
    ["evidence", 192, 168, 1, (d) => {
      d.blob([[-14, 0], [-14, -22], [14, -22], [14, 0]], "#dbeaf3", { edge: "#8aa8bf" });
      d.line([[-8, -6], [6, -16]], 2.4, SILVER); d.line([[-10, -4], [-6, -7]], 3, "#3a3a44", { line: 0 });
      d.rect(6, -20, 10, 7, "#f4d03f", { r: 1 }); d.text("A", 11, -16.5, 6, INK);
    }, { box: [-15, -24, 17, 1] }],
    ["defendant", 300, 198, 0.82, (d) => {
      person(d, { shirt: "#8a8f99", legs: "#5a5e68", hair: "#2a2a2e", hands: [[-5, -44], [5, -44]] });
      d.rect(-32, -46, 64, 5, "#7a4e2c"); d.rect(-30, -41, 4, 41, "#7a4e2c"); d.rect(26, -41, 4, 41, "#7a4e2c");
    }, { box: [-24, -102, 24, 2] }],
  ],
};

// ---- CRIME: the police, the thief, prison --------------------------------------------------------------------------
const crime = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3c3a40" : "#e3dccf", { line: 0 });
    for (let y = 10; y < 172; y += 14) for (let x = (y / 14) % 2 ? 0 : 14; x < 232; x += 28) d.rect(x, y, 26, 12, P.dark ? "#46424a" : "#d6cdbd", { line: 0 });
    d.rect(232, 0, 108, 172, P.dark ? "#4a4850" : "#a8a49c", { line: 0 });
    for (let y = 12; y < 172; y += 20) d.line([[232, y], [340, y]], 1, P.dark ? "#56545c" : "#949088", { line: 0 });
    d.rect(244, 58, 86, 112, "#4a4642", { line: 0 });
    d.rect(0, 172, 340, 28, P.dark ? "#55555e" : "#b8b8c0", { line: 0 });
  },
  parts: [
    ["breakin", 42, 50, 1, (d) => {
      d.rect(-26, -32, 52, 60, "#8b5e3c"); d.rect(-22, -28, 44, 52, "#bfe3f7", { line: 0 }); d.line([[0, -28], [0, 24]], 3, "#8b5e3c", { line: 0 }); d.line([[-22, -2], [22, -2]], 3, "#8b5e3c", { line: 0 });
      d.poly([[-18, -24], [-4, -24], [-10, -14], [-6, -10]], "#4a4642", { line: 0 });
      for (const a of [0.2, 1.1, 2.2, 3.5, 4.6, 5.5]) d.line([[-11, -14], [-11 + Math.cos(a) * 12, -14 + Math.sin(a) * 10]], 1, WHITE, { line: 0 });
      d.line([[-30, 12], [-10, -14]], 3.5, "#c0392b"); d.line([[-10, -14], [-6, -18]], 3.5, "#c0392b");
    }, { box: [-30, -34, 28, 30] }],
    ["wanted", 122, 52, 1, (d) => {
      d.rect(-24, -32, 48, 64, "#f3e6c4", { edge: "#b8a27a" }); d.text("WANTED", 0, -24, 8.5, "#8a2b2b", { weight: 800 });
      d.circle(0, -2, 11, "#e6dcc4", { edge: "#6a5a40" }); d.blob([[-11, -4], [-8, -14], [8, -14], [11, -4], [6, -9], [-6, -9]], "#4a4038"); d.rect(-8, -5, 16, 4, "#2a2a2e", { line: 0 });
      d.line([[-9, 6], [-14, 14]], 3, "#6a5a40", { line: 0 }); d.line([[9, 6], [14, 14]], 3, "#6a5a40", { line: 0 }); d.text("€ 1000", 0, 22, 8, "#4a4038");
    }, { box: [-25, -33, 25, 33] }],
    ["police", 54, 196, 0.92, (d) => {
      person(d, { shirt: "#2f4a8a", legs: "#253a6a", hair: "#3a2412", hands: [[-20, -31], [24, -74]] });
      d.rect(-14, -40, 28, 4, INK, { line: 0 }); d.poly(star(5, 4, 2, -7, -56), GOLD, { line: 0.5 });
      d.rect(-14, -104, 28, 10, "#253a6a", { r: 2 }); d.rect(-16, -96, 32, 4, "#1a2a4e", { r: 1 }); d.circle(0, -99, 2.5, GOLD, { line: 0 });
    }, { box: [-22, -106, 26, 2] }],
    ["handcuffs", 80, 120, 1, (d) => {
      d.line([[-3, -2], [3, 2]], 1.5, "#8a8e96", { line: 0 });
      for (const [x, y] of [[-7, -6], [7, 6]]) { d.circle(x, y, 6, null, { edge: "#7a808a", line: 3.4 }); d.circle(x, y, 6, null, { edge: SILVER, line: 1.6 }); }
    }, { box: [-14, -13, 14, 13] }],
    ["thief", 132, 196, 0.92, (d) => {
      d.blob([[8, -92], [30, -100], [42, -80], [36, -58], [16, -60]], "#b08850"); d.text("€", 28, -78, 12, "#7a5a2a");
      person(d, { shirt: "#2a2a30", legs: "#3a3a44", hair: "#2a2a30", hands: [[-20, -31], [16, -74]], face: false });
      d.blob([[-14, -90], [-12, -102], [12, -102], [14, -90]], "#2a2a30"); d.rect(-11, -91, 22, 7, "#1a1a1e", { r: 3, line: 0 });
      d.circle(-4.5, -87.5, 1.6, WHITE, { line: 0 }); d.circle(4.5, -87.5, 1.6, WHITE, { line: 0 }); d.arc(0, -79, 3.5, Math.PI + 0.4, TAU - 0.4, 1.2, "#b8604a");
    }, { box: [-22, -104, 42, 2] }],
    ["detective", 198, 196, 0.92, (d) => {
      person(d, { shirt: "#c8a86a", legs: "#5a4a3a", hair: "#6b4226", hands: [[-26, -54], [20, -31]] });
      d.poly([[-14, -68], [14, -68], [17, -18], [-17, -18]], "#c8a86a"); d.line([[0, -66], [0, -20]], 1, "#9a7a44", { line: 0 });
      d.line([[-14, -62], [-26, -54]], 6, "#c8a86a"); d.circle(-26, -54, 4, SKIN);
      d.ell(0, -97, 19, 3.5, "#5a4232"); d.rect(-11, -110, 22, 13, "#5a4232", { r: 3 }); d.rect(-11, -101, 22, 3, "#2a2a2e", { line: 0 });
      d.line([[-27, -56], [-31, -62]], 3, "#3a3a44"); d.circle(-36, -68, 8, "#dff2fb", { edge: "#3a3a44", line: 2 });
    }, { box: [-46, -112, 22, 2] }],
    ["prisoner", 287, 170, 0.85, (d) => {
      person(d, { shirt: "#e8e8e8", legs: "#e8e8e8", hair: "#3a2412", hands: [[-16, -76], [16, -76]], beard: true });
      d.inside([[-14, -68], [14, -68], [14, -32], [12, -2], [-12, -2], [-14, -32]], () => { for (let y = -66; y < 0; y += 8) d.rect(-16, y, 32, 4, "#3a3a44", { line: 0 }); }, { poly: true });
    }, { box: [-22, -102, 22, 2] }],
    ["cell", 287, 114, 1, (d) => {
      for (const y of [-56, -4, 52]) d.rect(-43, y, 86, 4, "#5a5e68", { line: 0.6 });
      for (let x = -38; x <= 38; x += 11) d.line([[x, -54], [x, 54]], 3, "#7a808a");
    }, { go: [0, 0], box: [-44, -57, 44, 57] }],
  ],
};

// ---- POLITICS: parliament, the vote, the protest, the speaker, peace ------------------------------------------------
const politics = {
  bg(d, P) { sky(d, P); d.rect(0, 168, 340, 32, P.dark ? "#55555e" : "#c8c4bc", { line: 0 }); },
  parts: [
    ["parliament", 0, 0, 1, (d) => {
      const st = "#efe6d2", sh = "#d9ccb0";
      d.rect(72, 26, 2, 22, INK, { line: 0 }); d.rect(74, 26, 18, 11, "#3f7fd8", { line: 0.6 });
      d.rect(42, 70, 62, 16, st); d.ell(73, 70, 27, 22, sh, { a0: Math.PI, a1: TAU, close: true }); d.rect(69, 44, 8, 6, st);
      d.rect(10, 98, 126, 56, st); d.poly([[4, 100], [73, 74], [142, 100]], sh);
      for (let x = 18; x < 132; x += 16) d.rect(x, 104, 7, 48, WHITE, { line: 0.8 });
      d.rect(4, 152, 138, 6, sh); d.rect(0, 158, 146, 6, st); d.rect(-4, 164, 154, 6, sh);
    }, { go: [0, 0], box: [0, 26, 146, 170] }],
    ["dove", 214, 34, 1, (d) => {
      d.blob([[-18, 2], [-6, -4], [8, -4], [16, -10], [20, -6], [14, 2], [2, 8], [-12, 8]], WHITE, { edge: "#9aa8b5" });
      d.blob([[-4, -2], [-12, -22], [2, -16], [8, -4]], WHITE, { edge: "#9aa8b5" }); d.circle(15, -6, 1, INK, { line: 0 });
      d.poly([[20, -7], [25, -6], [20, -4]], "#f0a030", { line: 0.5 }); d.curve([[22, -4], [28, 2], [34, 4]], 1.4, "#5a8a3a", { line: 0 });
      for (const [x, y] of [[27, 1], [31, 4]]) d.ell(x, y - 2.5, 2, 3.5, "#7ab04a", { line: 0 });
    }, { go: [6, -4], box: [-20, -22, 34, 10] }],
    ["ballotbox", 176, 196, 1, (d) => {
      d.rect(-24, -48, 48, 48, "#dbeaf3", { edge: "#6a8aa8", r: 2 }); d.rect(-26, -52, 52, 6, "#3f6fc8", { r: 1 });
      d.rect(-10, -51, 20, 2, INK, { line: 0 });
      for (const [x, y, r] of [[-10, -12, 0.3], [6, -8, -0.4], [-2, -20, 0.1]]) { d.g.save(); d.g.translate(x, y); d.g.rotate(r); d.rect(-7, -5, 14, 10, WHITE, { line: 0.6 }); d.g.restore(); }
      d.rect(-10, -36, 20, 12, "#3f6fc8", { r: 2, line: 0 }); d.poly([[-5, -30], [-1, -26], [5, -34]], null, { edge: WHITE, line: 1.5 });
    }, { go: [0, 0], box: [-26, -54, 26, 0] }],
    ["ballot", 176, 128, 1, (d) => {
      d.line([[6, 10], [16, 22]], 6, "#5d86cf"); d.circle(5, 8, 5, SKIN);
      d.rect(-10, -14, 20, 24, WHITE, { r: 1 }); d.rect(-6, -8, 4, 4, null, { edge: INK }); d.rect(-6, 0, 4, 4, null, { edge: INK });
      d.line([[-7, -1], [-1, 5]], 1.4, "#c0392b", { line: 0 }); d.line([[-1, -1], [-7, 5]], 1.4, "#c0392b", { line: 0 });
      d.line([[1, -6], [7, -6]], 1, "#9a9aa4", { line: 0 }); d.line([[1, 2], [7, 2]], 1, "#9a9aa4", { line: 0 });
    }, { go: [0, 6], box: [-11, -15, 11, 11] }],
    ["protest", 0, 0, 1, (d) => {
      for (const [x, c, h, s] of [[218, "#e0525c", "#3a2412", "STOP"], [242, "#5cb85c", "#c9a36a", "NO!"], [266, "#f4c430", "#6b4226", "!!!"]]) {
        at(d, x, 196, 0.6, () => person(d, { shirt: c, hair: h, hands: [[-18, -31], [12, -104]] }));
        d.line([[x + 7, 136], [x + 7, 116]], 2, "#8b5e3c", { line: 0 }); d.rect(x - 7, 100, 28, 17, WHITE, { r: 1 }); d.text(s, x + 7, 108.5, 7.5, "#c0392b", { weight: 800 });
      }
    }, { box: [204, 98, 284, 198] }],
    ["politician", 312, 176, 0.8, (d) => {
      person(d, { shirt: "#2e3446", legs: "#2e3446", hair: "#8a8a8a", hands: [[-18, -52], [24, -88]] }); tie(d, "#3f6fc8");
    }, { box: [-20, -104, 28, -40] }],
    ["lectern", 312, 196, 1, (d) => {
      for (const s of [-1, 1]) { d.line([[s * 4, -62], [s * 9, -74]], 1.5, INK, { line: 0 }); d.ell(s * 10, -76, 2.5, 3.5, INK, { line: 0 }); }
      d.poly([[-22, -64], [22, -64], [17, 0], [-17, 0]], "#7a4e2c"); d.circle(0, -38, 9, GOLD); d.circle(0, -38, 5, "#3f6fc8", { line: 0 });
    }, { go: [0, 0], box: [-22, -66, 22, 0] }],
  ],
};

// ---- THE THRONE ROOM ---------------------------------------------------------------------------------------------------
const throne = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3e3446" : "#efe4d2", { line: 0 });
    for (const x of [8, 310]) d.rect(x, 0, 22, 160, P.dark ? "#4a4052" : "#e0d2ba", { line: 0 });
    d.rect(0, 160, 340, 40, P.dark ? "#4a3e34" : "#c9b48a", { line: 0 }); d.poly([[150, 160], [190, 160], [222, 200], [118, 200]], "#b8323a", { line: 0 });
  },
  parts: [
    ["banner", 0, 0, 1, (d) => {
      for (const x of [64, 276]) { d.line([[x - 17, 8], [x + 17, 8]], 3, DWOOD, { line: 0 }); d.poly([[x - 13, 8], [x + 13, 8], [x + 13, 72], [x, 62], [x - 13, 72]], RED); d.poly(star(5, 8, 3.5, x, 32), GOLD, { line: 0.5 }); }
    }, { go: [0, 0], box: [46, 6, 294, 74] }],
    ["coatofarms", 170, 28, 1, (d) => {
      const sh = [[-15, -12], [15, -12], [15, 4], [0, 20], [-15, 4]];
      d.poly(sh, "#3f6fc8"); d.inside(sh, () => { d.rect(0, -12, 16, 16, "#f4f1e8", { line: 0 }); d.rect(-16, 4, 16, 18, "#f4f1e8", { line: 0 }); }, { poly: true });
      d.poly(sh, null, { edge: "#2a4a8a", line: 1.2 }); d.circle(-7, -4, 3, GOLD, { line: 0.5 }); d.circle(7, 9, 3, "#3f6fc8", { line: 0.5 });
      d.poly([[-11, -14], [-11, -24], [-5, -18], [0, -26], [5, -18], [11, -24], [11, -14]], GOLD);
    }, { box: [-16, -27, 16, 21] }],
    ["throne", 170, 160, 0.9, (d) => {
      d.poly([[-28, -60], [-28, -96], [-14, -110], [0, -116], [14, -110], [28, -96], [28, -60]], GOLD);
      d.poly([[-19, -60], [-19, -92], [0, -105], [19, -92], [19, -60]], RED, { line: 0.8 });
      d.rect(-32, -12, 8, 12, GOLD); d.rect(24, -12, 8, 12, GOLD); d.rect(-32, -56, 64, 46, GOLD, { r: 2 }); d.rect(-24, -50, 48, 32, RED, { line: 0.8 });
      d.rect(-30, -64, 60, 9, RED, { r: 3 }); d.rect(-40, -80, 10, 44, GOLD, { r: 3 }); d.rect(30, -80, 10, 44, GOLD, { r: 3 });
      d.circle(0, -116, 4, "#e0525c");
    }, { box: [-41, -121, 41, 0] }],
    ["sceptre", 216, 122, 1, (d) => {
      d.rect(-2, -30, 4, 58, GOLD); for (const y of [-20, 0, 20]) d.rect(-3.5, y, 7, 3, GOLD, { line: 0.6 });
      d.circle(0, -37, 7, GOLD); d.circle(0, -37, 2.6, "#e0525c", { line: 0 }); d.line([[0, -44], [0, -52]], 2, GOLD); d.line([[-3.5, -49], [3.5, -49]], 2, GOLD);
    }, { rot: 0.35, box: [-8, -53, 8, 29] }],
    ["knight", 26, 196, 0.8, (d) => {
      person(d, { shirt: SILVER, legs: "#a8aeb8", shoes: "#8a909a", hands: [[-20, -31], [17, -62]], face: false, bald: true });
      d.rect(-14, -106, 28, 34, SILVER, { r: 9 }); d.rect(-11, -92, 22, 3, INK, { line: 0 }); d.line([[0, -104], [0, -76]], 1, "#9aa0a8", { line: 0 });
      d.blob([[-2, -105], [6, -122], [16, -118], [8, -104]], "#c0392b"); d.ell(0, -54, 10, 8, "#b8bec8", { line: 0.6 });
    }, { box: [-22, -124, 22, 2] }],
    ["lance", 0, 0, 1, (d) => {
      d.line([[40, 190], [40, 34]], 3.5, "#c9a36a"); d.poly([[40, 20], [43, 36], [37, 36]], SILVER); d.poly([[40, 40], [56, 44], [40, 50]], "#3f6fc8", { line: 0.6 });
      d.poly([[40, 136], [49, 156], [31, 156]], SILVER);
    }, { box: [30, 18, 58, 192] }],
    ["prince", 70, 196, 0.8, (d) => {
      d.poly([[-14, -68], [14, -68], [24, -4], [-24, -4]], RED);
      person(d, { shirt: "#3f6fc8", legs: "#e8e0d0", hair: "#c9a36a" });
      d.rect(-6, -68, 12, 30, GOLD, { line: 0.6 }); d.rect(-14, -40, 28, 4, "#8b5e3c", { line: 0 });
      d.poly([[-11, -97], [-11, -105], [-6, -100], [0, -107], [6, -100], [11, -105], [11, -97]], GOLD);
    }, { box: [-26, -110, 26, 2] }],
    ["servant", 114, 196, 0.8, (d) => {
      person(d, { shirt: "#1e1e26", legs: "#1e1e26", hair: "#a8a8a8", hands: [[-20, -31], [24, -58]] });
      d.poly([[-5, -68], [5, -68], [0, -48]], WHITE, { line: 0 }); d.poly([[-4, -68], [4, -68], [0, -64]], INK, { line: 0 });
      d.ell(30, -62, 14, 3, SILVER); d.poly([[25, -74], [31, -74], [30, -64], [26, -64]], "#dff2fb", { edge: "#8aa8bf" }); d.rect(26.5, -70, 3, 5, "#c0392b", { line: 0 });
    }, { box: [-22, -102, 44, 2] }],
    ["princess", 238, 196, 0.8, (d) => {
      person(d, { shirt: "#f08cb4", dress: true, hair: "#e6b83a", long: true });
      d.poly([[-22, -10], [22, -10], [26, -2], [-26, -2]], "#f08cb4");
      d.poly([[-9, -98], [-9, -103], [-4, -101], [0, -108], [4, -101], [9, -103], [9, -98]], GOLD); d.circle(0, -102, 1.6, "#4fa3e0", { line: 0 });
    }, { box: [-26, -110, 26, 2] }],
    ["jester", 286, 196, 0.8, (d) => {
      person(d, { shirt: "#e0525c", legs: "#f4c430", hair: "#6b4226", bald: true, hands: [[-24, -70], [24, -70]] });
      d.inside([[0, -70], [16, -70], [16, -30], [0, -30]], () => d.rect(0, -70, 16, 40, "#f4c430", { line: 0 }), { poly: true });
      d.rect(-14, -68, 28, 36, null, { edge: darker("#e0525c"), r: 7 });
      for (const [tx, ty, c] of [[-22, -100, "#e0525c"], [0, -122, "#f4c430"], [22, -100, "#3f7fd8"]]) { d.poly([[-12, -94], [12, -94], [tx * 0.6, ty + 8], [tx, ty]], c); d.circle(tx, ty, 3, GOLD); }
      d.rect(-13, -97, 26, 5, "#3f7fd8", { r: 2 });
      for (const x of [-12, -4, 4, 12]) d.poly([[x - 4, -68], [x + 4, -68], [x, -60]], x % 8 ? "#f4c430" : "#e0525c", { line: 0.5 });
    }, { box: [-28, -126, 28, 2] }],
  ],
};

// ---- THE ARMY ----------------------------------------------------------------------------------------------------------
const army = {
  bg(d, P) {
    sky(d, P); d.blob([[0, 120], [30, 104], [80, 112], [130, 98], [190, 110], [250, 102], [260, 120]], P.dark ? "#4a5a4a" : "#a9c08a", { line: 0 });
    d.rect(0, 120, 340, 80, P.dark ? "#56583e" : "#bdb47e", { line: 0 }); d.poly([[256, 120], [340, 120], [340, 200], [272, 200]], P.dark ? "#2c4a6e" : "#6fa8d8", { line: 0 });
  },
  parts: [
    ["explosion", 166, 106, 1, (d) => {
      for (const [x, y, r] of [[-12, -22, 10], [8, -28, 12], [0, -40, 9]]) d.circle(x, y, r, "#8a8a8a", { line: 0.6 });
      d.poly(star(11, 26, 12, 0, -8), "#f08a2c"); d.poly(star(9, 15, 7, 0, -6), "#f8d84a", { line: 0 });
    }, { box: [-26, -48, 26, 18] }],
    ["bunker", 222, 122, 1, (d) => { d.ell(0, 0, 28, 20, "#9a9a90", { a0: Math.PI, a1: TAU, close: true }); d.rect(-14, -11, 28, 4, "#2a2a2e", { r: 2, line: 0 }); d.rect(-30, -2, 60, 4, "#86867e", { line: 0.6 }); }, { box: [-30, -22, 30, 3] }],
    ["jet", 70, 38, 1, (d) => {
      for (const s of [-1, 1]) { d.poly([[8, s * 2], [-16, s * 28], [-24, s * 28], [-12, s * 2]], "#7a8494"); d.poly([[-22, s * 2], [-32, s * 12], [-36, s * 12], [-32, s * 2]], "#7a8494"); }
      d.blob([[-34, 0], [-30, -5], [20, -4], [36, 0], [20, 4], [-30, 5]], "#8a94a6"); d.ell(16, 0, 7, 2.5, "#4fa3e0", { line: 0.6 });
      d.poly([[-36, -3], [-46, 0], [-36, 3]], "#f08a2c", { line: 0 });
    }, { go: [6, 0], box: [-46, -30, 37, 30] }],
    ["bomb", 128, 72, 1, (d) => {
      d.poly([[-6, -14], [6, -14], [3, -8], [-3, -8]], "#5a6050"); d.ell(0, 0, 6, 11, "#4a5040"); d.rect(-6, -2, 12, 2.5, "#f4c430", { line: 0 });
    }, { rot: -0.25, go: [0, 6], box: [-7, -15, 7, 12] }],
    ["tank", 66, 162, 1, (d) => {
      d.rect(12, -32, 46, 5, "#5a6a3e"); d.blob([[-18, -22], [-14, -36], [10, -36], [18, -22]], "#6b7a4a");
      d.poly([[-38, -10], [36, -10], [30, -24], [-32, -24]], "#6b7a4a"); d.rect(-42, -12, 84, 18, "#3e4234", { r: 9 });
      for (let x = -32; x <= 32; x += 13) d.circle(x, -3, 5, "#6a6e60");
      d.poly(star(5, 4, 1.8, -12, -29), "#f4f1e8", { line: 0 });
    }, { go: [6, 0], box: [-43, -38, 59, 7] }],
    ["cannon", 156, 176, 1, (d) => {
      d.line([[-30, 6], [0, -4]], 5, "#6b4226"); d.poly([[-16, -10], [30, -28], [32, -22], [-12, 0]], "#3a3a44"); d.circle(-16, -4, 6, "#3a3a44");
      d.circle(0, 0, 12, null, { edge: "#6b4226", line: 3 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; d.line([[0, 0], [Math.cos(a) * 11, Math.sin(a) * 11]], 1.6, "#6b4226", { line: 0 }); } d.circle(0, 0, 3, "#6b4226");
    }, { box: [-32, -30, 34, 13] }],
    ["warship", 302, 150, 1, (d) => {
      d.rect(-12, -36, 3, 18, "#5a6070", { line: 0 }); d.rect(-24, -20, 32, 12, "#8a94a6"); d.rect(-16, -30, 18, 10, "#8a94a6"); d.rect(14, -14, 10, 6, "#7a8494"); d.line([[22, -12], [40, -16]], 2.5, "#5a6070", { line: 0 });
      d.poly([[-42, -8], [44, -8], [36, 6], [-36, 6]], "#7a8494"); d.rect(-38, -3, 76, 2, "#c0392b", { line: 0 });
      for (const x of [-20, -12, -4]) d.circle(x, -25, 1.5, "#bfe3f7", { line: 0 });
    }, { go: [-4, 0], box: [-43, -37, 44, 7] }],
    ["mine", 104, 192, 1, (d) => {
      for (const a of [-2.4, -1.57, -0.7]) d.line([[Math.cos(a) * 8, -2 + Math.sin(a) * 8], [Math.cos(a) * 13, -2 + Math.sin(a) * 13]], 2, "#5a5e50", { line: 0 });
      d.ell(0, -2, 14, 9, "#5a5e50", { a0: Math.PI, a1: TAU, close: true }); d.ell(0, -1, 18, 3, "#9a8a5a", { line: 0 });
    }, { box: [-16, -16, 16, 2] }],
    ["trench", 0, 0, 1, (d) => {
      d.poly([[0, 184], [74, 184], [66, 200], [0, 200]], "#5a4632", { line: 0 });
      for (const [x, y] of [[8, 182], [24, 182], [40, 182], [56, 182], [72, 182], [16, 174], [32, 174], [48, 174], [64, 174]]) d.ell(x, y, 9, 5, "#c8b080");
    }, { box: [0, 168, 82, 200] }],
    ["soldier", 210, 196, 0.76, (d) => {
      person(d, { shirt: "#6b7a4a", legs: "#5a6a3e", hair: "#3a2412", hands: [[-18, -44], [18, -62]] });
      for (const [x, y] of [[-8, -60], [6, -50], [-4, -42], [8, -26], [-8, -16]]) d.ell(x, y, 4, 2.5, "#4a5a34", { line: 0 });
      d.line([[-26, -34], [28, -74]], 3, "#3a3a44"); d.poly([[-26, -34], [-16, -46], [-12, -40], [-22, -30]], "#6b4226");
      d.ell(0, -94, 15, 11, "#5a6a3e", { a0: Math.PI, a1: TAU, close: true }); d.rect(-16, -95, 32, 3, "#4a5a34", { line: 0.6 });
    }, { box: [-28, -108, 30, 2] }],
    ["general", 244, 196, 0.76, (d) => {
      person(d, { shirt: "#4a5a44", legs: "#3a4836", hair: "#a8a8a8", hands: [[-20, -31], [20, -31]] });
      for (const s of [-1, 1]) d.rect(s * 14 - 6, -70, 12, 4, GOLD, { line: 0.6 });
      for (const [x, c] of [[-10, "#c0392b"], [-5, "#3f6fc8"], [0, GOLD]]) d.rect(x, -60, 4, 6, c, { line: 0.5 });
      d.circle(-6, -48, 3, GOLD, { line: 0.6 }); d.line([[-14, -40], [14, -40]], 3, "#6b4226", { line: 0 });
      d.ell(0, -98, 17, 5, "#3a4836"); d.rect(-12, -110, 24, 12, "#4a5a44", { r: 3 }); d.rect(-14, -100, 28, 3, "#1e1e26", { line: 0 }); d.circle(0, -104, 2.5, GOLD, { line: 0 });
    }, { box: [-24, -112, 24, 2] }],
  ],
};

// ---- ARMS: the weapons on a rack --------------------------------------------------------------------------------------
const stock = (d, c = "#9a6a3a") => d.poly([[0, -3], [26, -5], [52, -4], [52, 3], [30, 4], [24, 10], [0, 12]], c);
const arms = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3e3a34" : "#e6dcc6", { line: 0 });
    for (const y of [40, 70, 100]) d.rect(6, y, 162, 3, P.dark ? "#5a4a3a" : "#c8b08a", { line: 0 });
    d.rect(0, 116, 340, 4, P.dark ? "#5a4a3a" : "#b89a6a", { line: 0 }); d.rect(0, 196, 340, 4, P.dark ? "#5a4a3a" : "#b89a6a", { line: 0 });
  },
  parts: [
    ["rifle", 12, 30, 1, (d) => {
      d.rect(50, -6, 100, 4, "#4a4a52"); stock(d); d.rect(40, -4, 30, 6, "#9a6a3a"); d.line([[56, -6], [60, -11]], 2, "#4a4a52", { line: 0 }); d.circle(60, -11, 1.6, "#4a4a52");
      d.rect(64, -15, 34, 6, "#2a2a2e", { r: 2 }); d.line([[70, -9], [70, -6]], 2, INK, { line: 0 }); d.line([[92, -9], [92, -6]], 2, INK, { line: 0 }); d.arc(50, 4, 5, 0, Math.PI, 1.4, "#4a4a52");
    }, { box: [0, -16, 152, 13] }],
    ["shotgun", 12, 58, 1, (d) => {
      d.rect(50, -6, 96, 3, "#5a5a62"); d.rect(50, -3, 96, 3, "#4a4a52"); stock(d, "#7a4a2a"); d.rect(84, -1, 30, 6, "#7a4a2a", { r: 2 }); d.arc(50, 4, 5, 0, Math.PI, 1.4, "#4a4a52");
    }, { box: [0, -8, 148, 13] }],
    ["machinegun", 12, 88, 1, (d) => {
      d.poly([[0, -4], [24, -4], [30, 0], [24, 8], [0, 10]], "#2a2a2e"); d.rect(28, -7, 56, 12, "#3a3a44", { r: 2 }); d.rect(84, -4, 66, 4, "#4a4a52");
      d.rect(90, -6, 30, 8, "#2a2a2e", { r: 2 }); for (let x = 93; x < 118; x += 5) d.circle(x, -2, 1, "#6a6a74", { line: 0 });
      d.line([[126, 0], [118, 14]], 1.8, INK, { line: 0 }); d.line([[126, 0], [134, 14]], 1.8, INK, { line: 0 }); d.rect(40, 5, 6, 8, "#2a2a2e");
      for (let i = 0; i < 6; i++) d.rect(54 + i * 4.5 - 1.5, 5 + i * 1.6, 3, 7, "#d9a43a", { line: 0.5 });
    }, { box: [0, -8, 151, 16] }],
    ["pistol", 206, 34, 1, (d) => {
      d.rect(-18, -12, 36, 9, "#3a3a44", { r: 2 }); d.poly([[-14, -4], [-2, -4], [-4, 16], [-16, 16]], "#4a4a52"); d.arc(2, -3, 5, 0, Math.PI, 1.6, "#3a3a44");
      for (let x = -12; x < 12; x += 4) d.line([[x, -11], [x, -5]], 0.6, "#5a5a64", { line: 0 });
    }, { box: [-19, -13, 19, 17] }],
    ["grenade", 252, 34, 1, (d) => {
      d.ell(0, 4, 10, 13, "#5a6a3e"); for (const y of [-2, 6]) d.line([[-9, y], [9, y]], 1, "#3e4a2a", { line: 0 }); d.line([[0, -8], [0, 16]], 1, "#3e4a2a", { line: 0 });
      d.rect(-4, -14, 8, 6, "#8a8e96"); d.line([[3, -12], [10, -4], [9, 6]], 2, "#8a8e96"); d.circle(-7, -14, 4, null, { edge: "#8a8e96", line: 1.6 });
    }, { box: [-12, -19, 12, 18] }],
    ["bullets", 300, 36, 1, (d) => {
      for (const x of [-12, 0, 12]) { d.rect(x - 4, -6, 8, 20, "#d9a43a", { r: 1 }); d.blob([[x - 4, -6], [x - 3, -14], [x, -19], [x + 3, -14], [x + 4, -6]], "#c0703a"); d.rect(x - 4.5, 12, 9, 2, "#b8862a", { line: 0 }); }
    }, { box: [-17, -20, 17, 15] }],
    ["bow", 196, 82, 1, (d) => { d.curve([[-2, -30], [12, -12], [14, 0], [12, 12], [-2, 30]], 3, "#8b5e3c"); d.line([[-2, -30], [-2, 30]], 0.8, "#6a6a74", { line: 0 }); d.rect(10, -4, 6, 8, "#5a3a22", { line: 0 }); }, { box: [-4, -32, 17, 32] }],
    ["arrow", 222, 82, 1, (d) => {
      d.line([[-26, 0], [24, 0]], 1.8, "#c9a36a"); d.poly([[24, -4], [32, 0], [24, 4]], "#8a8e96");
      d.poly([[-26, 0], [-20, 0], [-16, -5], [-22, -5]], "#e0525c", { line: 0.5 }); d.poly([[-26, 0], [-20, 0], [-16, 5], [-22, 5]], "#e0525c", { line: 0.5 });
    }, { go: [5, 0], box: [-27, -6, 33, 6] }],
    ["quiver", 274, 86, 1, (d) => {
      for (const [x, c] of [[-4, "#e0525c"], [0, "#f4c430"], [4, "#3f7fd8"]]) { d.line([[x, -10], [x * 2, -30]], 1.4, "#c9a36a", { line: 0 }); d.poly([[x * 2 - 3, -26], [x * 2, -36], [x * 2 + 3, -26]], c, { line: 0.5 }); }
      d.rect(-9, -14, 18, 44, "#8b5e3c", { r: 4 }); d.rect(-9, -12, 18, 3, "#6a4226", { line: 0 }); d.rect(-9, 20, 18, 3, "#6a4226", { line: 0 });
    }, { box: [-11, -37, 11, 31] }],
    ["crossbow", 316, 82, 1, (d) => {
      d.rect(-3, -16, 6, 46, "#8b5e3c", { r: 2 }); d.line([[-20, -6], [0, 8], [20, -6]], 0.8, "#6a6a74", { line: 0 });
      d.curve([[-20, -6], [-10, -16], [0, -18], [10, -16], [20, -6]], 3, "#4a4a52"); d.line([[0, 6], [0, -26]], 1.8, "#c9a36a"); d.poly([[-3, -26], [0, -32], [3, -26]], "#8a8e96");
    }, { box: [-21, -33, 21, 31] }],
    ["dagger", 24, 196, 1, (d) => { d.poly([[-3.5, -24], [3.5, -24], [0, -60]], "#dfe2e6"); d.rect(-9, -26, 18, 4, GOLD, { r: 1.5 }); d.rect(-2.5, -22, 5, 14, "#5a3a22"); d.circle(0, -7, 3.5, GOLD); }, { box: [-10, -61, 10, -3] }],
    ["rapier", 58, 196, 1, (d) => {
      d.line([[0, -22], [0, -76]], 2, "#dfe2e6"); d.arc(0, -18, 8, Math.PI * 0.95, Math.PI * 2.05, 1.6, GOLD); d.rect(-9, -24, 18, 3, GOLD, { r: 1.5 });
      d.rect(-2, -21, 4, 12, "#5a3a22"); d.circle(0, -8, 3, GOLD);
    }, { box: [-10, -78, 10, -4] }],
    ["scabbard", 92, 196, 1, (d) => { d.poly([[-5, -70], [5, -70], [4, -10], [0, -4], [-4, -10]], "#6a2a2a"); d.rect(-6, -70, 12, 6, GOLD, { r: 1 }); d.rect(-5, -42, 10, 3, GOLD, { line: 0 }); d.poly([[-4, -14], [4, -14], [0, -4]], GOLD, { line: 0.6 }); }, { box: [-7, -71, 7, -3] }],
    ["club", 128, 196, 1, (d) => { d.blob([[-3, -6], [3, -6], [6, -40], [11, -60], [6, -72], [-6, -72], [-11, -60], [-6, -40]], "#8b5e3c"); for (const [x, y] of [[-6, -58], [5, -64], [0, -50]]) d.circle(x, y, 1.6, "#5a3a22", { line: 0 }); }, { box: [-12, -73, 12, -5] }],
    ["spear", 168, 196, 1, (d) => { d.line([[0, -2], [0, -64]], 3, "#c9a36a"); d.blob([[0, -84], [5, -70], [0, -62], [-5, -70]], "#a8aeb8"); d.rect(-2.5, -64, 5, 4, "#6a4226", { line: 0 }); }, { box: [-6, -85, 6, -1] }],
    ["halberd", 212, 196, 1, (d) => {
      d.line([[0, -2], [0, -76]], 3, "#8b5e3c"); d.poly([[0, -88], [3, -76], [-3, -76]], "#a8aeb8");
      d.poly([[1, -74], [16, -78], [20, -66], [16, -56], [1, -60]], "#a8aeb8"); d.poly([[-1, -72], [-12, -66], [-1, -64]], "#a8aeb8");
    }, { box: [-13, -89, 21, -1] }],
    ["armour", 290, 196, 0.72, (d) => {
      d.rect(-3, -40, 6, 40, "#6a4226"); d.rect(-18, -4, 36, 4, "#6a4226");
      d.blob([[-22, -96], [22, -96], [20, -62], [12, -44], [-12, -44], [-20, -62]], SILVER); d.line([[0, -94], [0, -48]], 1, "#9aa0a8", { line: 0 });
      for (const s of [-1, 1]) d.blob([[s * 18, -98], [s * 34, -94], [s * 34, -80], [s * 20, -84]], "#b8bec8");
      d.rect(-13, -132, 26, 32, SILVER, { r: 9 }); d.rect(-10, -119, 20, 3, INK, { line: 0 }); d.blob([[-2, -131], [4, -146], [12, -142], [6, -130]], "#c0392b");
    }, { box: [-36, -148, 36, 2] }],
  ],
  groups: { bowarrow: ["bow", "arrow"] },
};


// ---- WORSHIP: inside a church ------------------------------------------------------------------------------------------
const kneel = (d, { shirt = "#5d86cf", legs = "#4a4a58", hair = "#6b4226" } = {}) => {   // (side on, facing left, praying)
  d.rect(0, -8, 26, 8, legs, { r: 3 }); d.ell(28, -3, 4, 4, INK); d.rect(-2, -40, 13, 34, legs, { r: 3 });
  d.rect(-6, -76, 20, 40, shirt, { r: 7 }); d.line([[2, -68], [-12, -58]], 6, shirt); d.poly([[-15, -56], [-12, -68], [-9, -56]], SKIN);
  d.rect(0, -82, 7, 7, SKIN, { line: 0 }); d.circle(2, -92, 12, SKIN); d.blob([[-8, -94], [-4, -104], [10, -104], [14, -92], [12, -84], [8, -96]], hair);
  d.line([[-6, -91], [-2, -90]], 1.2, INK, { line: 0 });
};
const worship = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3a3640" : "#ebe5d8", { line: 0 }); d.rect(0, 172, 340, 28, P.dark ? "#4a4038" : "#b8a890", { line: 0 });
    d.blob([[146, 90], [146, 30], [158, 12], [170, 6], [182, 12], [194, 30], [194, 90]], "#8a7a6a");
    d.inside([[149, 88], [149, 31], [160, 15], [170, 10], [180, 15], [191, 31], [191, 88]], () => {
      const cs = ["#4f7fd8", "#e0525c", "#f4c430", "#5cb85c", "#8e5bc4"]; let i = 0;
      for (let y = 6; y < 92; y += 14) for (let x = 146; x < 196; x += 12) d.rect(x, y, 12, 14, cs[i++ % 5], { line: 0.6, edge: "#3a3a44" });
    }, { poly: true });
  },
  parts: [
    ["cross", 170, 56, 1, (d) => { d.rect(-3.5, -32, 7, 64, "#8b5e3c"); d.rect(-18, -20, 36, 7, "#8b5e3c"); }, { box: [-19, -33, 19, 33] }],
    ["angel", 56, 66, 0.5, (d) => {
      for (const s of [-1, 1]) d.blob([[s * 8, -66], [s * 38, -92], [s * 50, -70], [s * 40, -46], [s * 14, -44]], WHITE, { edge: "#b8c4d4" });
      person(d, { robe: "#f4f4fa", hair: "#e6b83a", long: true, hands: [[-24, -60], [24, -60]] });
      d.ell(0, -108, 13, 4, null, { edge: GOLD, line: 3 });
    }, { go: [0, -6], box: [-52, -114, 52, 0] }],
    ["icon", 112, 46, 1, (d) => {
      d.rect(-17, -22, 34, 44, GOLD, { r: 2 }); d.rect(-13, -18, 26, 36, "#8a2b2b", { line: 0.6 });
      d.circle(0, -6, 8, GOLD, { line: 0 }); d.circle(0, -6, 5, SKIN, { line: 0.5 }); d.blob([[-8, 16], [-7, 2], [0, -2], [7, 2], [8, 16]], "#3f5fbf", { line: 0.6 });
    }, { box: [-18, -23, 18, 23] }],
    ["organ", 0, 0, 1, (d) => {
      d.rect(300, 120, 40, 52, "#8b5e3c");
      for (let i = 0; i < 5; i++) { const x = 303 + i * 7, h = 50 + 26 * Math.sin((i / 4) * Math.PI); d.rect(x, 120 - h, 6, h, SILVER, { r: 2 }); d.ell(x + 3, 112 - h * 0.35, 2, 1.2, INK, { line: 0 }); }
    }, { box: [298, 40, 340, 172] }],
    ["incense", 228, 70, 1, (d) => {
      d.line([[0, 0], [-6, 44]], 0.8, "#9a7a2a", { line: 0 }); d.line([[0, 0], [6, 44]], 0.8, "#9a7a2a", { line: 0 }); d.line([[0, 0], [0, 40]], 0.8, "#9a7a2a", { line: 0 });
      d.ell(0, 46, 8, 7, GOLD, { a0: 0, a1: Math.PI, close: true }); d.ell(0, 42, 7, 5, GOLD, { a0: Math.PI, a1: TAU, close: true }); d.rect(-8, 45, 16, 2, "#b38b1e", { line: 0 });
      d.curve([[4, 38], [12, 30], [8, 20], [16, 10]], 2.5, "#c8c8d0", { line: 0 }); d.curve([[-3, 38], [-8, 28], [-4, 20], [-10, 12]], 2, "#d4d4dc", { line: 0 });
    }, { rot: -0.15, go: [4, 0], box: [-12, 8, 18, 54] }],
    ["priest", 194, 172, 0.86, (d) => {
      person(d, { robe: WHITE, hair: "#8a6a4a", hands: [[-20, -64], [20, -64]] });
      d.poly([[-12, -68], [12, -68], [16, -20], [-16, -20]], "#3f8a4a"); d.rect(-2, -62, 4, 26, GOLD, { line: 0 }); d.rect(-9, -54, 18, 4, GOLD, { line: 0 });
    }, { box: [-22, -102, 22, -36] }],
    ["altar", 170, 172, 1, (d) => {
      for (const x of [-30, 30]) { d.rect(x - 2.5, -54, 5, 16, "#f4f1e8", { line: 0.6 }); d.blob([[x, -62], [x + 3, -56], [x, -53], [x - 3, -56]], "#ffb52e", { edge: "#f08a2c" }); }
      d.rect(-38, -28, 76, 28, "#c9b48a"); d.rect(-42, -38, 84, 12, WHITE); d.rect(-42, -28, 84, 2, GOLD, { line: 0 });
      d.rect(-2, -22, 4, 16, GOLD, { line: 0 }); d.rect(-7, -18, 14, 3, GOLD, { line: 0 });
    }, { go: [0, 0], box: [-42, -62, 42, 0] }],
    ["bible", 148, 134, 1, (d) => {
      d.poly([[-14, 0], [0, -3], [14, 0], [14, -2], [0, -6], [-14, -2]], "#7a1f1f");
      d.poly([[-13, -2], [0, -6], [0, -14], [-13, -10]], WHITE); d.poly([[13, -2], [0, -6], [0, -14], [13, -10]], WHITE);
      d.line([[-9, -8], [-4, -9.5]], 0.8, "#9a9aa4", { line: 0 }); d.line([[4, -9.5], [9, -8]], 0.8, "#9a9aa4", { line: 0 }); d.line([[0, -6], [2, 4]], 1.4, RED, { line: 0 });
    }, { box: [-15, -15, 15, 5] }],
    ["monk", 30, 196, 0.8, (d) => {
      d.blob([[-14, -96], [0, -104], [14, -96], [16, -72], [-16, -72]], "#6a4226");
      person(d, { robe: "#7a5232", hair: "#5a3a22", bald: true, hands: [[-3, -50], [3, -50]] });
      d.ell(0, -97, 11, 4, "#5a3a22", { line: 0 }); d.line([[-15, -36], [15, -36]], 2, "#d9c08a", { line: 0 }); d.line([[6, -36], [8, -16]], 1.6, "#d9c08a", { line: 0 });
    }, { box: [-20, -106, 20, 2] }],
    ["nun", 72, 196, 0.8, (d) => {
      person(d, { robe: "#2a2a30", bald: true, hands: [[-3, -50], [3, -50]] });
      d.blob([[-16, -94], [-12, -106], [12, -106], [16, -94], [18, -64], [11, -64], [13, -88], [-13, -88], [-11, -64], [-18, -64]], "#1e1e24");
      d.rect(-13, -99, 26, 5, WHITE, { r: 2 }); d.ell(0, -72, 10, 4, WHITE, { line: 0.6 }); d.line([[0, -60], [0, -48]], 1.4, "#c0c0c8", { line: 0 });
    }, { box: [-20, -108, 20, 2] }],
    ["bishop", 116, 196, 0.8, (d) => {
      d.line([[-22, -2], [-22, -112]], 2.4, GOLD); d.arc(-16, -112, 6, Math.PI, TAU + 1.2, 2.4, GOLD);
      person(d, { robe: "#8e3a8e", hair: "#a8a8a8", hands: [[-22, -46], [16, -40]] });
      d.poly([[-12, -66], [12, -66], [8, -50], [-8, -50]], WHITE, { line: 0.6 });
      d.poly([[-11, -97], [-11, -110], [0, -124], [11, -110], [11, -97]], "#f4f1e8"); d.rect(-1.5, -122, 3, 24, GOLD, { line: 0 }); d.rect(-11, -100, 22, 3, GOLD, { line: 0 });
    }, { box: [-28, -126, 22, 2] }],
    ["pope", 262, 196, 0.8, (d) => {
      person(d, { robe: WHITE, hair: "#d8d8d8", shoes: "#c0392b", hands: [[-20, -40], [20, -40]] });
      d.blob([[-16, -68], [16, -68], [20, -52], [0, -46], [-20, -52]], WHITE); d.line([[0, -66], [0, -50]], 0.8, GOLD, { line: 0 });
      d.rect(-1.5, -52, 3, 12, GOLD, { line: 0 }); d.rect(-5, -48, 10, 3, GOLD, { line: 0 });
      d.ell(0, -97, 9, 4, WHITE, { a0: Math.PI, a1: TAU, close: true });
    }, { box: [-22, -102, 22, 2] }],
    ["praying", 302, 196, 0.8, (d) => kneel(d, { shirt: "#5d86cf", hair: "#3a2412" }), { box: [-16, -106, 32, 2] }],
  ],
};

// ---- HOLY PLACES ------------------------------------------------------------------------------------------------------
const holy = {
  bg(d, P) { sky(d, P); d.rect(0, 176, 340, 24, P.dark ? "#4a5a3a" : "#9ccb7a", { line: 0 }); },
  parts: [
    ["cathedral", 32, 176, 1, (d) => {
      const st = "#d8ccb8";
      for (const s of [-1, 1]) { d.rect(s * 18 - 9, -110, 18, 110, st); d.poly([[s * 18 - 10, -110], [s * 18, -146], [s * 18 + 10, -110]], "#8a8f99"); d.ell(s * 18, -80, 4, 9, "#4f7fd8", { line: 0.6 }); }
      d.rect(-9, -86, 18, 86, st); d.poly([[-10, -86], [0, -100], [10, -86]], "#8a8f99");
      d.circle(0, -64, 7, "#e0525c"); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; d.line([[0, -64], [Math.cos(a) * 7, -64 + Math.sin(a) * 7]], 0.8, "#8a2b2b", { line: 0 }); }
      d.ell(0, -22, 7, 10, "#6b4a2a", { a0: Math.PI, a1: TAU, close: true }); d.rect(-7, -22, 14, 22, "#6b4a2a");
    }, { box: [-28, -148, 28, 0] }],
    ["mosque", 96, 176, 1, (d) => {
      d.rect(26, -110, 7, 110, "#f4efe4"); d.poly([[25, -110], [29.5, -124], [34, -110]], "#3f9a8a"); d.rect(24, -84, 11, 4, "#f4efe4");
      d.rect(-28, -50, 52, 50, "#f4efe4"); d.ell(-2, -50, 22, 26, "#3f9a8a", { a0: Math.PI, a1: TAU, close: true }); d.rect(-3, -84, 2, 10, GOLD, { line: 0 });
      d.arc(-2, -88, 4, -2.2, 2.2, 1.6, GOLD);
      for (const x of [-18, 8]) { d.ell(x + 3, -30, 4, 6, "#3f6fc8", { a0: Math.PI, a1: TAU, close: true }); d.rect(x - 1, -30, 8, 12, "#3f6fc8", { line: 0 }); }
      d.ell(-2, -12, 6, 7, "#6b4a2a", { a0: Math.PI, a1: TAU, close: true }); d.rect(-8, -12, 12, 12, "#6b4a2a");
    }, { box: [-30, -126, 36, 0] }],
    ["synagogue", 160, 176, 1, (d) => {
      d.rect(-26, -64, 52, 64, "#e8dcc4"); d.poly([[-30, -64], [0, -86], [30, -64]], "#c9b48a");
      for (const a0 of [-Math.PI / 2, Math.PI / 2]) d.poly([0, 1, 2].map((i) => [Math.cos(a0 + (i * TAU) / 3) * 9, -72 + Math.sin(a0 + (i * TAU) / 3) * 9]), null, { edge: "#3f6fc8", line: 2 });
      for (const x of [-18, 10]) { d.ell(x + 4, -42, 4, 6, "#bfe3f7", { a0: Math.PI, a1: TAU, close: true }); d.rect(x, -42, 8, 14, "#bfe3f7", { line: 0.6 }); }
      d.ell(0, -16, 7, 8, "#6b4a2a", { a0: Math.PI, a1: TAU, close: true }); d.rect(-7, -16, 14, 16, "#6b4a2a");
    }, { box: [-30, -88, 30, 0] }],
    ["temple", 222, 176, 1, (d) => {
      d.rect(-22, -30, 44, 30, "#c0392b"); d.rect(-6, -20, 12, 20, "#5a2a1a");
      for (const [y, w, h] of [[-30, 34, 10], [-58, 28, 9], [-82, 22, 8]]) { d.poly([[-w, y], [w, y], [w - 8, y - h], [-w + 8, y - h]], "#3a3a44"); if (y < -30) d.rect(-w + 12, y, 2 * w - 24, y === -58 ? 28 : 24, "#c0392b"); }
      d.rect(-14, -58, 28, 20, "#c0392b"); d.rect(-10, -82, 20, 16, "#c0392b"); d.line([[0, -90], [0, -104]], 2, GOLD, { line: 0 }); d.circle(0, -104, 2.5, GOLD);
      d.poly([[-34, -30], [34, -30], [26, -40], [-26, -40]], "#3a3a44"); d.poly([[-28, -58], [28, -58], [20, -67], [-20, -67]], "#3a3a44"); d.poly([[-22, -82], [22, -82], [14, -90], [-14, -90]], "#3a3a44");
    }, { box: [-34, -106, 34, 0] }],
    ["chapel", 276, 176, 1, (d) => {
      d.rect(-18, -44, 36, 44, WHITE); d.poly([[-22, -44], [0, -64], [22, -44]], "#c0392b"); d.rect(-5, -78, 10, 14, WHITE); d.poly([[-7, -78], [0, -88], [7, -78]], "#c0392b");
      d.line([[0, -88], [0, -98]], 1.6, INK, { line: 0 }); d.line([[-3, -94], [3, -94]], 1.6, INK, { line: 0 }); d.circle(0, -71, 2.5, GOLD, { line: 0.5 });
      d.ell(0, -12, 6, 7, "#6b4a2a", { a0: Math.PI, a1: TAU, close: true }); d.rect(-6, -12, 12, 12, "#6b4a2a");
    }, { box: [-22, -99, 22, 0] }],
    ["monastery", 318, 176, 1, (d) => {
      d.rect(-20, -40, 40, 40, "#d8ccb8"); d.poly([[-22, -40], [22, -40], [16, -48], [-16, -48]], "#a0522d");
      d.rect(4, -84, 14, 44, "#d8ccb8"); d.poly([[2, -84], [11, -100], [20, -84]], "#a0522d"); d.ell(11, -72, 3, 5, "#3a3a44", { line: 0 });
      for (let x = -16; x < 18; x += 8) { d.ell(x + 3, -16, 3, 4, "#5a4a3a", { a0: Math.PI, a1: TAU, close: true, line: 0 }); d.rect(x, -16, 6, 12, "#5a4a3a", { line: 0 }); }
      d.rect(-20, -26, 40, 2, "#c4b498", { line: 0 });
    }, { box: [-22, -101, 22, 0] }],
  ],
};

// ---- THE GRAVEYARD ---------------------------------------------------------------------------------------------------
const graveyard = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#2e2a40" : "#dcd6ea", { line: 0 }); d.circle(290, 34, 16, P.dark ? "#e8e4c8" : "#f6f2da", { line: 0 });
    d.rect(0, 150, 340, 50, P.dark ? "#3e4a3a" : "#9cb48a", { line: 0 });
    for (let x = 4; x < 340; x += 10) d.line([[x, 150], [x, 122]], 2, P.dark ? "#4a4652" : "#8a869a", { line: 0 }); d.rect(0, 128, 340, 2, P.dark ? "#4a4652" : "#8a869a", { line: 0 }); d.rect(0, 140, 340, 2, P.dark ? "#4a4652" : "#8a869a", { line: 0 });
  },
  parts: [
    ["ghost", 150, 70, 1, (d) => {
      d.blob([[-16, 24], [-18, -4], [-12, -24], [0, -30], [12, -24], [18, -4], [16, 24], [8, 18], [0, 26], [-8, 18]], "#f4f4fa", { edge: "#a8a8c0" });
      d.ell(-6, -10, 3, 4.5, INK, { line: 0 }); d.ell(6, -10, 3, 4.5, INK, { line: 0 }); d.ell(0, 2, 4, 5, INK, { line: 0 });
      d.line([[-17, 0], [-26, -8]], 5, "#f4f4fa", { edge: "#a8a8c0" }); d.line([[17, 0], [26, -8]], 5, "#f4f4fa", { edge: "#a8a8c0" });
    }, { go: [0, -8], box: [-28, -31, 28, 27] }],
    ["reaper", 34, 196, 0.86, (d) => {
      d.line([[22, -4], [22, -120]], 2.6, "#8b5e3c"); d.blob([[22, -120], [-6, -128], [-26, -118], [-6, -120], [20, -112]], "#c9cdd4");
      d.poly([[-16, -78], [16, -78], [22, -2], [-22, -2]], "#1e1e24"); d.line([[14, -70], [22, -60]], 6, "#1e1e24"); d.circle(22, -60, 3.5, "#e8e4d8");
      d.blob([[-16, -82], [-14, -104], [0, -110], [14, -104], [16, -82], [10, -70], [-10, -70]], "#1e1e24");
      d.ell(0, -88, 9, 11, "#e8e4d8"); d.circle(-3.5, -90, 2.4, INK, { line: 0 }); d.circle(3.5, -90, 2.4, INK, { line: 0 }); d.line([[-3, -81], [3, -81]], 1, INK, { line: 0 });
    }, { box: [-28, -130, 26, 2] }],
    ["gravestone", 96, 168, 1, (d) => {
      d.blob([[-18, 0], [-18, -36], [-12, -48], [0, -52], [12, -48], [18, -36], [18, 0]], "#a8a8b0"); d.rect(-22, -2, 44, 6, "#8a8a92");
      d.rect(-1.5, -42, 3, 18, "#6a6a74", { line: 0 }); d.rect(-7, -36, 14, 3, "#6a6a74", { line: 0 }); d.text("R.I.P.", 0, -14, 7, "#5a5a64");
    }, { box: [-22, -53, 22, 4] }],
    ["grave", 166, 186, 1, (d) => {
      d.ell(0, 0, 34, 10, "#7a5a3a", { a0: Math.PI, a1: TAU, close: true }); d.rect(-36, 0, 72, 3, "#6a4a2a", { line: 0 });
      d.rect(-26, -34, 4, 30, "#8b5e3c"); d.rect(-34, -26, 20, 4, "#8b5e3c");
      for (const [x, c] of [[-4, "#e0525c"], [6, "#f4c430"], [16, "#e0525c"], [24, "#f4f4fa"]]) { d.line([[x, -6], [x, -14]], 1.2, "#3f8a4a", { line: 0 }); d.circle(x, -15, 3, c, { line: 0.5 }); }
      d.rect(-8, -12, 7, 10, "#c0392b", { r: 1.5 }); d.ell(-4.5, -8, 1.6, 2.4, "#ffd27a", { line: 0 });
    }, { box: [-36, -36, 36, 4] }],
    ["coffin", 240, 188, 1, (d) => {
      d.poly([[-36, -4], [-28, -14], [30, -14], [38, -6], [30, 4], [-28, 4]], "#8b5a2b"); d.poly([[-36, -4], [-28, -14], [30, -14], [38, -6]], "#a0682e", { line: 0.6 });
      d.rect(-6, -12, 3, 12, GOLD, { line: 0 }); d.rect(-10, -8, 11, 3, GOLD, { line: 0 });
    }, { box: [-37, -15, 39, 5] }],
    ["wreath", 236, 146, 1, (d) => {
      d.line([[-12, 22], [0, -4], [12, 22]], 2, "#6a4226", { line: 0 });
      d.circle(0, -4, 16, null, { edge: "#2f6a3a", line: 8 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; d.ell(Math.cos(a) * 16, -4 + Math.sin(a) * 16, 4, 2.4, "#3f8a4a", { rot: a + 1.2, line: 0.4 }); }
      for (const a of [0.4, 2.2, 4.2]) d.circle(Math.cos(a) * 16, -4 + Math.sin(a) * 16, 3.5, "#e0525c", { line: 0.5 });
      d.poly([[-4, 10], [4, 10], [8, 26], [3, 22], [-3, 22], [-8, 26]], "#f4f4fa", { line: 0.6 });
    }, { box: [-22, -24, 22, 26] }],
    ["mourners", 304, 196, 0.8, (d) => {
      d.ell(-10, -122, 34, 14, "#1e1e24", { a0: Math.PI, a1: TAU, close: true }); d.line([[-10, -122], [-10, -60]], 1.6, INK, { line: 0 });
      at(d, -22, 0, 1, () => person(d, { shirt: "#2a2a30", dress: true, hair: "#3a2412", long: true, hands: [[-18, -34], [14, -58]] }));
      at(d, 14, 0, 1, () => person(d, { shirt: "#2a2a30", legs: "#1e1e24", hair: "#8a8a8a", hands: [[-14, -50], [20, -31]] }));
    }, { box: [-46, -138, 34, 2] }],
  ],
  groups: { funeral: ["coffin", "mourners", "wreath"] },
};

// ---- FABLE: the creatures of fairy tales -------------------------------------------------------------------------------
const fable = {
  bg(d, P) {
    sky(d, P, "#e2e8f8"); d.blob([[-10, 150], [60, 128], [150, 138], [240, 124], [350, 140], [350, 200], [-10, 200]], P.dark ? "#3e5a3e" : "#a8d08a", { line: 0 });
    d.ell(262, 190, 34, 8, P.dark ? "#2c4a6e" : "#7ab8e0", { line: 0 });
  },
  parts: [
    ["dragon", 62, 92, 1, (d) => {
      const g = "#4f9a4a";
      d.blob([[-8, -20], [-30, -58], [-6, -46], [6, -66], [14, -40], [10, -18]], "#7ac06a");
      d.curve([[-34, 16], [-50, 8], [-58, -6], [-52, -16]], 7, g); d.poly([[-56, -14], [-54, -26], [-46, -18]], g);
      d.blob([[-36, 18], [-30, -6], [-6, -16], [16, -12], [26, 4], [18, 20], [-20, 26]], g);
      d.rect(-28, 18, 8, 14, g, { r: 3 }); d.rect(6, 16, 8, 16, g, { r: 3 });
      d.curve([[14, -6], [24, -22], [30, -34]], 12, g); d.blob([[22, -40], [32, -46], [46, -40], [50, -32], [40, -28], [26, -28]], g);
      d.poly([[28, -44], [24, -54], [32, -46]], "#f4f1e8"); d.circle(36, -39, 2, INK, { line: 0 });
      for (const [x, y] of [[-24, -8], [-10, -16], [4, -14]]) d.poly([[x - 4, y + 2], [x, y - 6], [x + 4, y + 2]], "#e0913a", { line: 0.6 });
      d.poly([[50, -33], [72, -42], [66, -32], [80, -28], [66, -24], [72, -16], [50, -30]], "#f08a2c"); d.poly([[52, -32], [66, -34], [62, -28], [54, -30]], "#f8d84a", { line: 0 });
    }, { box: [-58, -67, 80, 32] }],
    ["witch", 186, 48, 1, (d) => {
      d.line([[-40, 18], [30, 4]], 3, "#8b5e3c"); d.poly([[-40, 18], [-56, 10], [-58, 28], [-44, 24]], "#c9a36a");
      d.poly([[-14, -10], [8, -10], [14, 14], [-20, 14]], "#5a2a6a"); d.line([[4, -4], [20, 6]], 5, "#5a2a6a"); d.circle(20, 7, 3.5, "#a8d08a");
      d.line([[-8, 12], [-4, 24]], 4, "#3a3a44"); d.ell(-2, 25, 5, 2.5, INK);
      d.blob([[-12, -12], [-16, -2], [-10, -4]], "#c0392b", { line: 0.6 }); d.circle(-2, -18, 9, "#a8d08a"); d.poly([[6, -18], [12, -14], [6, -14]], "#8ac06a", { line: 0.6 }); d.circle(1, -20, 1.4, INK, { line: 0 });
      d.ell(-2, -26, 16, 3.5, "#2a2a30"); d.poly([[-10, -27], [6, -27], [-6, -52]], "#2a2a30");
    }, { go: [6, -4], box: [-58, -53, 26, 30] }],
    ["fairy", 252, 70, 0.55, (d) => {
      for (const s of [-1, 1]) { d.ell(s * 18, -66, 16, 9, "#d8f0ff", { rot: -s * 0.6, edge: "#8ac0e0" }); d.ell(s * 14, -46, 11, 6, "#d8f0ff", { rot: s * 0.5, edge: "#8ac0e0" }); }
      person(d, { shirt: "#f08cb4", dress: true, hair: "#e6b83a", long: true, hands: [[-18, -40], [24, -84]] });
      d.line([[24, -84], [32, -104]], 2, "#c9a36a", { line: 0 }); d.poly(star(5, 7, 3, 33, -107), "#f4c430");
    }, { go: [4, -6], box: [-36, -116, 42, 2] }],
    ["wizard", 28, 196, 0.72, (d) => {
      person(d, { robe: "#3f4fa8", hair: "#e8e8ee", beard: true, hands: [[-20, -40], [22, -76]] });
      d.blob([[-11, -84], [-8, -60], [0, -50], [8, -60], [11, -84], [0, -78]], "#e8e8ee");
      d.ell(0, -98, 20, 4, "#2f3f8a"); d.poly([[-13, -99], [13, -99], [6, -130], [-2, -142]], "#2f3f8a"); d.poly(star(5, 5, 2.2, 1, -114), "#f4c430", { line: 0 });
      d.poly(star(5, 3, 1.3, -8, -60), "#f4c430", { line: 0 }); d.poly(star(5, 3, 1.3, 6, -30), "#f4c430", { line: 0 });
    }, { box: [-24, -144, 26, 2] }],
    ["wand", 46, 134, 1, (d) => {
      d.line([[0, 0], [10, -18]], 2.2, "#3a2412"); d.rect(8, -20, 3, 3, WHITE, { line: 0 });
      for (const [x, y, r] of [[14, -24, 4], [20, -16, 2.6], [8, -30, 2.4]]) d.poly(star(4, r, r * 0.35, x, y), "#f4c430", { line: 0.5 });
    }, { box: [-2, -33, 24, 2] }],
    ["dwarf", 70, 196, 0.5, (d) => {
      person(d, { shirt: "#3f7a3a", legs: "#6b4226", hair: "#e8e8ee", beard: true, hands: [[-22, -36], [22, -36]] });
      d.blob([[-11, -84], [-9, -56], [0, -46], [9, -56], [11, -84], [0, -78]], "#e8e8ee"); d.rect(-14, -40, 28, 5, "#3a2412", { line: 0 });
      d.poly([[-14, -96], [14, -96], [4, -132], [-6, -128]], "#c0392b"); d.ell(0, -86, 3, 2.5, "#e8988a", { line: 0 });
    }, { box: [-24, -134, 24, 2] }],
    ["vampire", 104, 196, 0.72, (d) => {
      d.poly([[-16, -72], [16, -72], [28, -2], [-28, -2]], "#8a1f2a"); d.poly([[-16, -72], [-22, -88], [-12, -74]], "#8a1f2a"); d.poly([[16, -72], [22, -88], [12, -74]], "#8a1f2a");
      person(d, { shirt: "#1e1e24", legs: "#1e1e24", hair: "#1e1e24", skin: "#e4e4ec", face: false });
      d.poly([[-14, -68], [14, -68], [6, -52], [-6, -52]], WHITE, { line: 0.5 }); d.circle(-4.5, -87, 1.8, "#c0392b", { line: 0 }); d.circle(4.5, -87, 1.8, "#c0392b", { line: 0 });
      d.poly([[-6, -95], [0, -88], [6, -95], [0, -100]], "#1e1e24", { line: 0 });
      d.line([[-4, -80], [4, -80]], 1.2, INK, { line: 0 }); d.poly([[-3.5, -80], [-2, -76], [-1, -80]], WHITE, { line: 0.4 }); d.poly([[1, -80], [2, -76], [3.5, -80]], WHITE, { line: 0.4 });
    }, { box: [-28, -102, 28, 2] }],
    ["devil", 144, 196, 0.72, (d) => {
      const r = "#d9372c";
      d.curve([[10, -36], [30, -30], [34, -14], [26, -6]], 2.5, r); d.poly([[24, -10], [32, -8], [26, -2]], r);
      d.line([[-24, -2], [-24, -112]], 2.4, "#3a3a44"); d.poly([[-32, -112], [-32, -124], [-28, -114], [-24, -126], [-20, -114], [-16, -124], [-16, -112]], "#3a3a44");
      person(d, { shirt: r, legs: r, skin: "#e86050", hair: "#3a1a1a", hands: [[-24, -60], [20, -31]] });
      d.poly([[-10, -96], [-16, -112], [-5, -99]], "#f4f1e8"); d.poly([[10, -96], [16, -112], [5, -99]], "#f4f1e8"); d.poly([[-4, -74], [4, -74], [0, -66]], "#3a1a1a");
    }, { box: [-34, -128, 36, 2] }],
    ["troll", 190, 196, 0.86, (d) => {
      const c = "#8a9a7a";
      d.ell(0, -42, 26, 32, c); d.rect(-18, -16, 12, 16, c, { r: 4 }); d.rect(6, -16, 12, 16, c, { r: 4 }); d.ell(-12, 0, 9, 4, c); d.ell(12, 0, 9, 4, c);
      d.rect(-20, -30, 40, 14, "#8b6a3a", { r: 3 });
      d.line([[-22, -56], [-34, -20]], 9, c); d.line([[22, -56], [36, -22]], 9, c); d.line([[36, -22], [44, -44]], 6, "#6b4226"); d.ell(46, -50, 7, 10, "#6b4226");
      d.circle(0, -80, 15, c); d.ell(-14, -84, 4, 7, c); d.ell(14, -84, 4, 7, c);
      d.ell(0, -76, 6, 4.5, "#9aaa8a"); d.circle(-5, -84, 2, INK, { line: 0 }); d.circle(5, -84, 2, INK, { line: 0 }); d.line([[-6, -70], [6, -70]], 1.5, INK, { line: 0 });
      d.poly([[-4, -70], [-2, -74], [0, -70]], WHITE, { line: 0.4 }); d.blob([[-10, -94], [0, -100], [10, -94], [0, -92]], "#5a4a32");
    }, { box: [-36, -102, 54, 2] }],
    ["monster", 230, 196, 0.8, (d) => {
      const c = "#8e5bc4";
      d.blob([[-24, -4], [-28, -40], [-20, -66], [0, -76], [20, -66], [28, -40], [24, -4]], c);
      for (const x of [-12, 0, 12]) d.poly([[x - 4, -72], [x, -84], [x + 4, -72]], "#f4c430");
      d.circle(0, -48, 12, WHITE); d.circle(2, -46, 6, "#4f9a4a"); d.circle(3, -46, 2.5, INK, { line: 0 });
      d.blob([[-14, -24], [14, -24], [10, -14], [-10, -14]], "#3a1a2a"); for (const x of [-8, 0, 8]) d.poly([[x - 3, -24], [x + 3, -24], [x, -19]], WHITE, { line: 0.4 });
      d.line([[-26, -40], [-36, -24]], 7, c); d.line([[26, -40], [36, -24]], 7, c); d.ell(-12, -2, 8, 4, c); d.ell(12, -2, 8, 4, c);
    }, { box: [-38, -86, 38, 2] }],
    ["mermaid", 266, 186, 0.76, (d) => {
      d.blob([[-30, 4], [-24, -24], [0, -30], [24, -22], [30, 4]], "#9a9aa4");
      d.curve([[-4, -40], [6, -26], [24, -16], [36, -24]], 13, "#3fae9a"); d.poly([[34, -26], [48, -40], [52, -24], [44, -18], [50, -8], [36, -18]], "#3fae9a");
      for (const [x, y] of [[6, -30], [16, -22], [26, -20]]) d.arc(x, y, 3, 0.2, Math.PI - 0.2, 1, "#2f8a7a");
      d.rect(-12, -70, 22, 32, "#f4cfae", { r: 7 }); d.ell(-6, -62, 4, 3.5, "#e0525c"); d.ell(4, -62, 4, 3.5, "#e0525c");
      d.line([[-10, -64], [-22, -44]], 5, SKIN); d.circle(-22, -44, 3.5, SKIN);
      d.blob([[-14, -96], [-18, -80], [-16, -56], [-10, -60], [-12, -86]], "#e0723a"); d.blob([[10, -96], [14, -80], [14, -60], [8, -64], [8, -86]], "#e0723a");
      d.circle(-1, -84, 11, SKIN); d.blob([[-12, -86], [-8, -98], [8, -98], [12, -86], [6, -92], [-6, -92]], "#e0723a");
      d.circle(-5, -84, 1.3, INK, { line: 0 }); d.circle(3, -84, 1.3, INK, { line: 0 }); d.arc(-1, -80, 3.5, 0.3, Math.PI - 0.3, 1.1, "#b8604a");
    }, { box: [-32, -100, 54, 6] }],
    ["giant", 308, 196, 1.15, (d) => {
      person(d, { shirt: "#a0723a", legs: "#5a6a8a", hair: "#8a5a2a", beard: true, hands: [[-20, -31], [20, -31]] });
      d.blob([[-11, -84], [-8, -64], [0, -58], [8, -64], [11, -84], [0, -78]], "#8a5a2a"); d.rect(-14, -40, 28, 4, "#5a3a22", { line: 0 });
      d.line([[20, -31], [24, 0]], 4, "#6b4226");
    }, { box: [-24, -102, 26, 2] }],
  ],
};

// ---- THE STAGE: a theatre ---------------------------------------------------------------------------------------------
const stage = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#2a1a24" : "#4a2a36", { line: 0 });
    d.rect(30, 26, 280, 104, "#2a2430", { line: 0 });
  },
  parts: [
    ["backdrop", 0, 0, 1, (d) => {
      d.rect(44, 30, 252, 96, "#b8d8f0", { line: 0 }); d.blob([[44, 126], [44, 96], [100, 80], [170, 96], [240, 78], [296, 92], [296, 126]], "#8cc56a", { line: 0 });
      for (const [x, h] of [[80, 34], [250, 40]]) { d.rect(x - 3, 126 - h, 6, h, "#8b5e3c", { line: 0 }); d.circle(x, 126 - h - 10, 16, "#4f9a4a", { line: 0.6 }); }
      d.circle(270, 46, 9, "#f4d03f", { line: 0 });
    }, { go: [0, 0], box: [44, 30, 296, 126] }],
    ["stage", 0, 0, 1, (d) => { d.rect(30, 126, 280, 10, "#b8874e"); d.rect(30, 136, 280, 20, "#7a4e2c"); for (let x = 50; x < 300; x += 36) d.line([[x, 127], [x, 135]], 0.6, "#8e5e36", { line: 0 }); }, { go: [0, 0], box: [30, 120, 310, 156] }],
    ["marionette", 100, 40, 0.9, (d) => {
      d.rect(-14, -2, 28, 3, "#8b5e3c"); d.rect(-1.5, -8, 3, 14, "#8b5e3c");
      for (const [x1, x2, y2] of [[-14, -12, 62], [14, 12, 62], [0, 0, 30], [-10, -5, 92], [10, 5, 92]]) d.line([[x1, 0], [x2, y2]], 0.6, "#d8d8e0", { line: 0 });
      d.circle(0, 30, 7, "#f4cfae"); d.rect(-7, 37, 14, 22, "#e0525c", { r: 3 }); d.line([[-7, 40], [-12, 62]], 3, "#e0525c"); d.line([[7, 40], [12, 62]], 3, "#e0525c");
      d.line([[-4, 58], [-5, 92]], 3.5, "#3f6fc8"); d.line([[4, 58], [5, 92]], 3.5, "#3f6fc8"); d.circle(-2.5, 29, 1, INK, { line: 0 }); d.circle(2.5, 29, 1, INK, { line: 0 });
      d.poly([[-7, 26], [0, 14], [7, 26]], "#f4c430");
    }, { go: [0, -4], box: [-16, -9, 16, 94] }],
    ["actor", 148, 128, 0.78, (d) => {
      person(d, { shirt: "#1e1e24", legs: "#1e1e24", hair: "#3a2412", hands: [[-20, -31], [30, -76]] });
      d.rect(-14, -68, 28, 8, WHITE, { r: 3 }); d.circle(34, -82, 7, "#f0ead8"); d.circle(32, -83, 1.6, INK, { line: 0 }); d.circle(36, -83, 1.6, INK, { line: 0 });
      d.poly([[-14, -68], [14, -68], [16, -40], [-16, -40]], "#3a2a4a"); d.line([[-16, -42], [16, -42]], 1, GOLD, { line: 0 });
    }, { box: [-22, -102, 42, 2] }],
    ["actress", 200, 128, 0.78, (d) => {
      person(d, { shirt: "#c0392b", dress: true, hair: "#e6b83a", long: true, hands: [[-20, -40], [30, -78]] });
      d.poly([[-22, -10], [22, -10], [28, -2], [-28, -2]], "#c0392b"); d.circle(0, -70, 2, GOLD, { line: 0 });
    }, { box: [-34, -102, 30, 2] }],
    ["ballet", 258, 128, 0.72, (d) => {
      d.line([[-3, -36], [-2, -2]], 4, "#f4cfae"); d.line([[3, -36], [14, -14], [26, -26]], 4, "#f4cfae");
      d.ell(-2, 0, 2.5, 4, "#f08cb4"); d.ell(27, -27, 4, 2.5, "#f08cb4");
      d.ell(0, -40, 24, 6, "#f8c8dc"); d.rect(-9, -68, 18, 28, "#f08cb4", { r: 6 });
      d.curve([[-8, -64], [-20, -82], [-8, -98]], 4, SKIN); d.curve([[8, -64], [20, -82], [8, -98]], 4, SKIN);
      d.rect(-3, -74, 6, 7, SKIN, { line: 0 }); d.circle(0, -84, 11, SKIN); d.blob([[-11, -86], [-8, -96], [8, -96], [11, -86], [0, -92]], "#3a2412"); d.circle(0, -98, 5, "#3a2412");
      d.circle(-4, -84, 1.2, INK, { line: 0 }); d.circle(4, -84, 1.2, INK, { line: 0 });
    }, { box: [-25, -104, 31, 4] }],
    ["curtain", 0, 0, 1, (d) => {
      const c = "#a8202e";
      for (const s of [0, 1]) { const x0 = s ? 310 : 30, x1 = s ? 270 : 70; d.blob([[x0, 22], [x1, 22], [x1 - (s ? -6 : 6), 70], [s ? 296 : 44, 132], [x0, 132]], c); for (let k = 1; k < 4; k++) { const x = x0 + (x1 - x0) * k / 4; d.line([[x, 24], [x + (s ? 6 : -6) * k / 2, 128]], 1, "#7a1420", { line: 0 }); } }
      d.rect(26, 14, 288, 16, c); for (let x = 30; x < 314; x += 22) d.ell(x + 11, 30, 11, 5, c, { a0: 0, a1: Math.PI });
      d.rect(22, 8, 296, 8, GOLD);
    }, { go: [0, 0], box: [22, 8, 318, 132] }],
    ["comedy", 154, 22, 0.9, (d) => {
      d.blob([[-12, -10], [12, -10], [13, 4], [6, 13], [0, 15], [-6, 13], [-13, 4]], "#f4d03f");
      d.ell(-5, -2, 3, 2, INK, { a0: Math.PI, a1: TAU, close: true, line: 0 }); d.ell(5, -2, 3, 2, INK, { a0: Math.PI, a1: TAU, close: true, line: 0 }); d.ell(0, 6, 6, 4, INK, { a0: 0, a1: Math.PI, close: true, line: 0 });
    }, { box: [-14, -11, 14, 16] }],
    ["tragedy", 186, 22, 0.9, (d) => {
      d.blob([[-12, -10], [12, -10], [13, 4], [6, 13], [0, 15], [-6, 13], [-13, 4]], "#a8c0e0");
      d.ell(-5, -1, 3, 2, INK, { a0: 0, a1: Math.PI, close: true, line: 0 }); d.ell(5, -1, 3, 2, INK, { a0: 0, a1: Math.PI, close: true, line: 0 }); d.ell(0, 10, 6, 4, INK, { a0: Math.PI, a1: TAU, close: true, line: 0 });
      d.circle(-5, 4, 1.4, "#4f7fd8", { line: 0 });
    }, { box: [-14, -11, 14, 16] }],
    ["audience", 0, 0, 1, (d) => {
      const hs = ["#3a2412", "#c9a36a", "#6b4226", "#2a2a2e", "#8a8a8a", "#e0723a"], ss = ["#5d86cf", "#e0525c", "#5cb85c", "#8e5bc4", "#f4c430", "#3fae9a"];
      for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) { const x = 18 + i * 38 + row * 19, y = 176 + row * 20; d.ell(x, y + 14, 15, 12, ss[(i + row * 2) % 6]); d.circle(x, y, 10, hs[(i * 2 + row) % 6]); }
    }, { box: [0, 162, 340, 200] }],
  ],
  groups: { masks: ["comedy", "tragedy"] },
};

// ---- FILM: the set, the cinema ----------------------------------------------------------------------------------------
const film = {
  bg(d, P) {
    d.rect(0, 0, 160, 200, P.dark ? "#3a3a44" : "#e6e4ec", { line: 0 }); d.rect(0, 170, 160, 30, P.dark ? "#4a4a54" : "#a8a6b0", { line: 0 });
    d.rect(160, 0, 180, 200, "#24202e", { line: 0 });
  },
  parts: [
    ["camera", 50, 170, 1, (d) => {
      for (const s of [-1, 0, 1]) d.line([[0, -52], [s * 20, 0]], 2, "#3a3a44", { line: s ? 1 : 0 });
      d.rect(-22, -76, 40, 24, "#2a2a30", { r: 3 }); d.poly([[18, -72], [34, -78], [34, -50], [18, -56]], "#3a3a44");
      for (const x of [-12, 8]) { d.circle(x, -90, 12, "#3a3a44"); d.circle(x, -90, 4, "#8a8a94"); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; d.circle(x + Math.cos(a) * 7.5, -90 + Math.sin(a) * 7.5, 2, "#8a8a94", { line: 0 }); } }
    }, { box: [-24, -103, 35, 2] }],
    ["director", 120, 196, 0.8, (d) => {
      d.line([[-24, -48], [-28, 0]], 2.5, "#8b5e3c"); d.line([[24, -48], [28, 0]], 2.5, "#8b5e3c"); d.line([[-26, -2], [26, -48]], 2, "#8b5e3c", { line: 0 }); d.line([[26, -2], [-26, -48]], 2, "#8b5e3c", { line: 0 });
      d.rect(-28, -82, 56, 14, "#2a2a30", { line: 0.6 }); d.rect(-26, -50, 52, 6, "#2a2a30");
      person(d, { shirt: "#e0913a", legs: "#3a3e4e", hair: "#3a2412", hands: [[-20, -40], [-24, -76]] });
      d.ell(0, -97, 14, 4, "#2a2a30", { a0: Math.PI, a1: TAU, close: true }); d.rect(-14, -98, 28, 3, "#2a2a30", { line: 0 });
      d.poly([[-22, -74], [-36, -64], [-46, -86], [-28, -84]], "#f4c430"); d.ell(-41, -75, 4, 11, "#c99a20", { rot: -0.5 });
    }, { box: [-50, -102, 30, 2] }],
    ["clapper", 92, 40, 1, (d) => {
      d.rect(-20, -6, 40, 26, "#2a2a30"); d.line([[-16, 4], [16, 4]], 1, WHITE, { line: 0 }); d.line([[-16, 12], [16, 12]], 1, WHITE, { line: 0 });
      d.g.save(); d.g.translate(-20, -6); d.g.rotate(-0.35); d.rect(0, -7, 40, 7, WHITE); d.inside([[0, -7], [40, -7], [40, 0], [0, 0]], () => { for (let x = 2; x < 44; x += 10) d.poly([[x, -7], [x + 5, -7], [x + 1, 0], [x - 4, 0]], "#2a2a30", { line: 0 }); }, { poly: true }); d.g.restore();
      d.inside([[-20, -6], [20, -6], [20, 0], [-20, 0]], () => { for (let x = -18; x < 24; x += 10) d.poly([[x, -6], [x + 5, -6], [x + 1, 0], [x - 4, 0]], WHITE, { line: 0 }); }, { poly: true });
    }, { box: [-21, -22, 21, 21] }],
    ["script", 26, 40, 1, (d) => { d.rect(-12, -16, 24, 32, WHITE, { r: 1 }); d.text("SCRIPT", 0, -9, 5, INK); for (let y = -2; y < 14; y += 4) d.line([[-8, y], [8, y]], 1, "#9a9aa4", { line: 0 }); d.rect(-12, -16, 3, 32, "#c0392b", { line: 0 }); }, { box: [-13, -17, 13, 17] }],
    ["screen", 250, 64, 1, (d) => {
      d.rect(-76, -48, 152, 92, WHITE, { edge: "#8a8a94" }); d.rect(-72, -44, 144, 84, "#bfe8ff", { line: 0 }); d.rect(-72, 22, 144, 18, "#8cc56a", { line: 0 });
      d.circle(-50, -26, 9, "#f4d03f", { line: 0 });
      d.circle(4, -6, 20, "#e0913a"); d.circle(-12, -24, 8, "#e0913a"); d.circle(20, -24, 8, "#e0913a");
      d.circle(-4, -10, 5, WHITE); d.circle(12, -10, 5, WHITE); d.circle(-3, -9, 2.4, INK, { line: 0 }); d.circle(11, -9, 2.4, INK, { line: 0 });
      d.ell(4, 2, 4, 2.5, INK, { line: 0 }); d.arc(4, 4, 7, 0.4, Math.PI - 0.4, 1.6, INK);
      d.ell(4, 28, 14, 8, "#e0913a"); 
    }, { go: [0, 0], box: [-77, -49, 77, 45] }],
    ["seats", 0, 0, 1, (d) => {
      for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) { const x = 182 + i * 34 + row * 12, y = 150 + row * 26; d.rect(x - 14, y - 8, 28, 30, "#a8202e", { r: 4 }); if ((i + row) % 2 === 0) d.circle(x, y - 12, 9, ["#3a2412", "#c9a36a", "#6b4226"][(i + row) % 3]); }
    }, { box: [166, 130, 340, 200] }],
  ],
  groups: { cinema: ["screen", "seats"] },
};

// ---- THE STUDIO: painting, drawing, sculpture -------------------------------------------------------------------------
const frame = (d, w, h, c = GOLD) => { d.rect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, c, { r: 1 }); };
const studio = {
  bg(d, P) { d.rect(0, 0, 340, 200, P.dark ? "#3a3640" : "#f2ece0", { line: 0 }); d.rect(0, 170, 340, 30, P.dark ? "#4a3e34" : "#c8a27a", { line: 0 }); d.rect(284, 132, 56, 5, WOOD); d.rect(290, 137, 4, 33, DWOOD); d.rect(330, 137, 4, 33, DWOOD); },
  parts: [
    ["portrait", 38, 46, 1, (d) => {
      frame(d, 36, 46); d.rect(-18, -23, 36, 46, "#5a6a4a", { line: 0 });
      d.blob([[-14, 23], [-12, 8], [0, 4], [12, 8], [14, 23]], "#3a3a44", { line: 0 }); d.ell(0, -4, 8, 10, SKIN, { line: 0.6 });
      d.blob([[-9, -4], [-8, -16], [0, -18], [8, -16], [9, -4], [10, 8], [6, 6], [6, -10], [-6, -10], [-6, 6], [-10, 8]], "#3a2412", { line: 0 });
      d.circle(-3, -4, 0.9, INK, { line: 0 }); d.circle(3, -4, 0.9, INK, { line: 0 }); d.arc(0, -1, 2.5, 0.4, Math.PI - 0.4, 0.8, "#8a4a3a");
    }, { box: [-23, -28, 23, 28] }],
    ["sketch", 176, 40, 1, (d) => {
      d.rect(-18, -22, 36, 44, WHITE, { edge: "#c8c8d0" }); d.circle(-16, -20, 2, "#e0525c", { line: 0.5 });
      d.curve([[-10, 14], [-12, 0], [-6, -10], [4, -12], [10, -4], [8, 10]], 0.9, "#5a5a64", { line: 0 }); d.curve([[-8, 4], [0, 2], [8, 4]], 0.8, "#7a7a84", { line: 0 });
      d.circle(0, -2, 6, null, { edge: "#5a5a64", line: 0.8 }); for (let i = 0; i < 4; i++) d.line([[4 + i * 2, 10], [8 + i * 2, 16]], 0.6, "#9a9aa4", { line: 0 });
    }, { box: [-19, -23, 19, 23] }],
    ["artwork", 244, 42, 1, (d) => {
      frame(d, 44, 34, "#8b5e3c"); d.rect(-22, -17, 44, 34, "#e8d8b8", { line: 0 });
      d.rect(-6, -2, 12, 16, "#3f6fc8", { line: 0.6 }); for (const [x, y, c] of [[-6, -8, "#e0525c"], [0, -12, "#f4c430"], [6, -7, "#e0525c"]]) { d.line([[0, -2], [x, y]], 0.8, "#3f8a4a", { line: 0 }); d.circle(x, y, 3.5, c, { line: 0.5 }); }
      d.circle(-15, 10, 4, "#e0913a", { line: 0.5 }); d.circle(14, 11, 3.5, "#8ac06a", { line: 0.5 });
    }, { box: [-27, -22, 27, 22] }],
    ["mosaic", 306, 42, 1, (d) => {
      d.rect(-20, -20, 40, 40, "#e8e4d8"); const cs = ["#3f6fc8", "#4fa3e0", "#f4c430", "#e0525c", "#3fae9a"];
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const x = -18 + i * 6.2, y = -18 + j * 6.2, r = Math.hypot(x + 3, y + 3); d.rect(x, y, 5.4, 5.4, cs[r < 7 ? 2 : r < 13 ? 3 : (i + j) % 2], { line: 0 }); }
    }, { box: [-21, -21, 21, 21] }],
    ["easel", 80, 196, 1, (d) => { d.line([[0, -142], [-30, 0]], 4, WOOD); d.line([[0, -142], [30, 0]], 4, WOOD); d.line([[0, -130], [4, -4]], 3, DWOOD); d.rect(-34, -64, 68, 6, WOOD); }, { box: [-34, -144, 34, 2] }],
    ["canvas", 80, 132, 1, (d) => {
      d.rect(-30, -60, 60, 60, WHITE); d.rect(-27, -57, 54, 54, "#bfe3f7", { line: 0 }); d.blob([[-27, -3], [-27, -22], [-8, -34], [10, -24], [27, -30], [27, -3]], "#8cc56a", { line: 0 });
      d.circle(14, -44, 6, "#f4c430", { line: 0 }); d.rect(-18, -24, 3, 10, "#8b5e3c", { line: 0 }); d.circle(-16.5, -28, 6, "#4f9a4a", { line: 0 });
    }, { go: [0, 0], box: [-31, -61, 31, 1] }],
    ["painter", 136, 196, 0.8, (d) => {
      person(d, { shirt: "#e8e4d8", legs: "#4a5a7a", hair: "#6b4226", hands: [[-30, -76], [20, -48]], beard: true });
      for (const [x, y, c] of [[-6, -56, "#e0525c"], [6, -44, "#3f6fc8"], [-4, -40, "#f4c430"]]) d.circle(x, y, 2, c, { line: 0 });
      d.ell(2, -100, 15, 5, "#2a2a30"); d.circle(2, -106, 2, "#2a2a30");
    }, { box: [-32, -108, 22, 2] }],
    ["brush", 112, 136, 1, (d) => { d.line([[0, 0], [-10, -18]], 2.4, "#c0392b"); d.line([[-10, -18], [-12, -22]], 3, SILVER, { line: 0.6 }); d.poly([[-13, -22], [-11, -23], [-15, -31]], "#3f6fc8"); }, { box: [-16, -32, 2, 2] }],
    ["palette", 160, 156, 1, (d) => {
      d.blob([[-18, 4], [-20, -8], [-10, -16], [8, -16], [20, -8], [18, 6], [6, 10], [2, 2], [-6, 10]], "#e0c08a");
      d.circle(-8, 2, 3, "#f2ece0"); for (const [x, y, c] of [[-12, -8, "#e0525c"], [-2, -11, "#f4c430"], [8, -10, "#3f6fc8"], [14, -2, "#4f9a4a"], [12, 5, WHITE]]) d.circle(x, y, 3, c, { line: 0.5 });
    }, { box: [-21, -17, 21, 11] }],
    ["statue", 210, 196, 1, (d) => {
      d.rect(-18, -40, 36, 40, "#c8c4bc"); d.rect(-21, -44, 42, 5, "#b8b4ac");
      at(d, 0, -44, 0.6, () => { person(d, { shirt: "#f0eee8", legs: "#f0eee8", hair: "#e4e0d8", skin: "#f0eee8", shoes: "#e4e0d8", face: false, hands: [[-20, -31], [14, -100]] }); });
    }, { box: [-22, -112, 22, 2] }],
    ["sculptor", 254, 196, 0.8, (d) => {
      person(d, { shirt: "#7a8a9a", legs: "#4a4a58", hair: "#8a8a8a", hands: [[-26, -70], [-20, -50]], bald: true, beard: true });
      d.rect(-14, -62, 28, 30, "#c8a86a", { r: 3 }); d.line([[-26, -70], [-38, -76]], 2.4, "#8a8e96"); d.line([[-20, -50], [-28, -60]], 3, "#8b5e3c"); d.rect(-34, -66, 10, 7, "#8b5e3c", { r: 1 });
    }, { box: [-40, -102, 20, 2] }],
    ["vase", 298, 132, 1, (d) => {
      d.blob([[-6, 0], [-11, -12], [-6, -24], [-5, -32], [5, -32], [6, -24], [11, -12], [6, 0]], WHITE, { edge: "#6a8ac8" });
      d.curve([[-9, -14], [-4, -10], [0, -16], [4, -10], [9, -14]], 1.2, "#3f6fc8", { line: 0 }); d.circle(0, -21, 2.4, null, { edge: "#3f6fc8", line: 1 });
    }, { box: [-12, -33, 12, 1] }],
    ["crayons", 320, 132, 1, (d) => {
      for (const [i, c] of [[0, "#e0525c"], [1, "#f4c430"], [2, "#3f6fc8"], [3, "#4f9a4a"]]) { const x = -9 + i * 5.5; d.rect(x - 2.3, -16, 4.6, 14, c, { line: 0.5 }); d.poly([[x - 2.3, -16], [x, -21], [x + 2.3, -16]], c, { line: 0.5 }); }
      d.rect(-12, -9, 24, 9, "#f4c430", { r: 1 }); d.rect(-12, -7, 24, 3, "#3f8a4a", { line: 0 });
    }, { box: [-13, -22, 13, 1] }],
    ["markers", 318, 170, 1, (d) => {
      for (const [i, c] of [[0, "#e0525c"], [1, "#8e5bc4"], [2, "#3fae9a"]]) { const y = -4 - i * 6; d.rect(-14, y - 2.5, 22, 5, WHITE, { r: 2, edge: "#9a9aa4" }); d.rect(-14, y - 2.5, 7, 5, c, { r: 2 }); d.poly([[8, y - 2], [12, y], [8, y + 2]], c, { line: 0.4 }); }
    }, { box: [-15, -19, 13, 0] }],
  ],
};

// ---- THE ORCHESTRA -----------------------------------------------------------------------------------------------------
const orchestra = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3e2e2a" : "#e9d9c2", { line: 0 }); d.rect(0, 100, 340, 8, P.dark ? "#5a4434" : "#c8a27a", { line: 0 });
    d.rect(0, 176, 340, 24, P.dark ? "#5a4434" : "#b8874e", { line: 0 });
  },
  parts: [
    ["choir", 0, 0, 1, (d) => {
      for (let i = 0; i < 6; i++) { const x = 80 + i * 36; at(d, x, 104, 0.55, () => { person(d, { robe: "#8a2b3a", hair: ["#3a2412", "#c9a36a", "#6b4226", "#2a2a2e", "#e0723a", "#8a8a8a"][i], face: false, long: i % 2 === 1 });
        d.circle(-4.5, -88, 1.4, INK, { line: 0 }); d.circle(4.5, -88, 1.4, INK, { line: 0 }); d.ell(0, -80, 3, 3.5, "#8a3a3a", { line: 0 }); d.rect(-12, -50, 24, 14, "#2a2a30", { line: 0.6 }); }); }
      d.line([[230, 40], [236, 32]], 1.2, "#3a3a44", { line: 0 }); d.circle(229, 41, 2.5, "#3a3a44", { line: 0 });
    }, { box: [64, 40, 278, 104] }],
    ["harp", 34, 176, 1, (d) => {
      d.line([[-14, 0], [-14, -104]], 5, GOLD); d.curve([[-14, -104], [4, -110], [16, -96], [28, -86]], 4, GOLD); d.line([[28, -86], [-14, -4]], 5, "#c9a33a");
      for (let i = 1; i < 8; i++) { const t = i / 8, x = -14 + 42 * t * 0.98, y = -86 * t - 4 * (1 - t); d.line([[-12, y - (1 - t) * 0 - 18 * t], [x - 1, y + 6]], 0.6, "#8a8e96", { line: 0 }); }
      d.rect(-22, -6, 18, 6, GOLD);
    }, { box: [-23, -110, 31, 1] }],
    ["cello", 84, 176, 1, (d) => {
      d.line([[0, -4], [0, 4]], 2, INK, { line: 0 }); d.rect(-3, -104, 6, 50, "#3a2412"); d.ell(0, -108, 4, 5, "#3a2412");
      d.blob([[0, -64], [-16, -60], [-14, -44], [-20, -30], [-16, -10], [0, -4], [16, -10], [20, -30], [14, -44], [16, -60]], "#a0522d");
      d.line([[-4, -40], [-6, -30]], 1, "#3a2412", { line: 0 }); d.line([[4, -40], [6, -30]], 1, "#3a2412", { line: 0 }); d.line([[30, -70], [-30, -26]], 1.6, "#8b6a4a", { line: 0 });
    }, { box: [-31, -113, 31, 4] }],
    ["notes", 128, 176, 1, (d) => {
      d.line([[0, 0], [0, -56]], 2, "#3a3a44"); d.line([[-10, 0], [10, 0]], 2, "#3a3a44");
      d.poly([[-20, -86], [20, -86], [22, -56], [-22, -56]], WHITE, { edge: "#9a9aa4" });
      for (let y = -80; y <= -64; y += 4) d.line([[-17, y], [17, y]], 0.5, "#6a6a74", { line: 0 });
      for (const [x, y] of [[-10, -70], [-2, -74], [6, -68], [13, -76]]) { d.ell(x, y, 2.2, 1.6, INK, { line: 0, rot: -0.3 }); d.line([[x + 2, y], [x + 2, y - 9]], 0.8, INK, { line: 0 }); }
    }, { box: [-23, -87, 23, 2] }],
    ["conductor", 172, 176, 0.8, (d) => {
      d.rect(-26, -12, 52, 12, "#7a4e2c", { r: 2 });
      at(d, 0, -12, 1, () => { person(d, { shirt: "#1e1e24", legs: "#1e1e24", hair: "#d8d8d8", hands: [[-26, -84], [26, -70]] }); d.poly([[-4, -68], [4, -68], [0, -64]], WHITE, { line: 0 }); d.line([[-26, -84], [-38, -108]], 1.6, WHITE, { edge: INK }); });
    }, { box: [-40, -122, 30, 2] }],
    ["sax", 222, 166, 1, (d) => {
      d.curve([[-6, -60], [-4, -40], [-6, -14], [0, 0], [12, -2], [16, -14]], 7, GOLD); d.poly([[12, -14], [22, -26], [24, -20], [18, -10]], GOLD);
      d.line([[-6, -60], [-14, -66]], 2.5, "#3a3a44"); for (const y of [-48, -38, -28, -18]) d.circle(-1, y, 2, "#c9a033", { line: 0.6 });
    }, { box: [-16, -68, 25, 4] }],
    ["accordion", 268, 160, 1, (d) => {
      d.rect(-30, -22, 12, 44, "#c0392b", { r: 2 }); d.rect(18, -22, 12, 44, "#c0392b", { r: 2 });
      for (let i = 0; i < 6; i++) d.poly([[-18 + i * 6, -20], [-12 + i * 6, -20], [-15 + i * 6, 20], [-18 + i * 6, 20]], i % 2 ? "#f4f1e8" : "#2a2a30", { line: 0.6 });
      for (let y = -16; y < 18; y += 5) d.rect(-28, y, 8, 3, WHITE, { line: 0.4 }); for (let y = -14; y < 16; y += 7) d.circle(24, y, 1.8, WHITE, { line: 0.4 });
    }, { box: [-31, -23, 31, 23] }],
    ["flute", 318, 118, 1, (d) => {
      d.line([[-12, 30], [12, -30]], 4.5, SILVER); for (let i = 0; i < 6; i++) { const t = -0.4 + i * 0.15; d.circle(t * 22, -t * 56, 1.6, "#6a6e78", { line: 0 }); } d.circle(-9.5, 24, 2, INK, { line: 0 });
    }, { box: [-15, -32, 15, 32] }],
  ],
};

// ---- THE ARENA: a match in the stadium ---------------------------------------------------------------------------------
const arena = {
  bg(d, P) {
    d.rect(0, 0, 340, 76, P.dark ? "#4a4a54" : "#b8b8c4", { line: 0 }); for (const y of [24, 46, 68]) d.rect(0, y, 340, 3, P.dark ? "#3a3a44" : "#9a9aa8", { line: 0 });
    d.rect(0, 76, 340, 124, P.dark ? "#3a6a3a" : "#6fbf5a", { line: 0 }); for (let x = 0; x < 340; x += 40) d.rect(x, 76, 20, 124, P.dark ? "#3e723e" : "#78c862", { line: 0 });
    d.line([[200, 76], [200, 200]], 2, WHITE, { line: 0 }); d.ell(200, 150, 30, 14, null, { edge: WHITE, line: 2 }); d.rect(0, 98, 110, 70, null, { edge: WHITE, line: 2 });
  },
  parts: [
    ["scoreboard", 52, 36, 1, (d) => { d.rect(-44, -28, 88, 46, "#1e1e24", { r: 3 }); d.rect(-3, 18, 6, 18, "#5a5a64"); d.text("2 : 1", 0, -2, 22, "#f4c430", { weight: 800 }); d.text("HOME   AWAY", 0, -20, 7, "#c8c8d0"); }, { box: [-45, -29, 45, 19] }],
    ["fans", 0, 0, 1, (d) => {
      const ss = ["#e0525c", "#f4f1e8", "#e0525c", "#3f6fc8"], hs = ["#3a2412", "#c9a36a", "#6b4226", "#2a2a2e"];
      for (let row = 0; row < 3; row++) for (let i = 0; i < 11; i++) { const x = 112 + i * 21 + (row % 2) * 10, y = 20 + row * 22; if (x > 336) continue; d.rect(x - 7, y - 2, 14, 10, ss[(i + row) % 4], { r: 3 }); d.circle(x, y - 6, 5.5, hs[(i * 3 + row) % 4]);
        if ((i + row) % 3 === 0) { d.line([[x + 5, y], [x + 9, y - 16]], 2, "#e0525c", { line: 0 }); d.line([[x + 9, y - 16], [x + 14, y - 12]], 3, WHITE, { line: 0 }); } }
    }, { box: [100, 0, 340, 76] }],
    ["goal", 46, 160, 1, (d) => {
      d.inside([[-40, -52], [40, -52], [40, 0], [-40, 0]], () => { for (let x = -40; x < 42; x += 7) d.line([[x, -52], [x, 0]], 0.7, "#e8eef4", { line: 0 }); for (let y = -50; y < 2; y += 7) d.line([[-40, y], [40, y]], 0.7, "#e8eef4", { line: 0 }); }, { poly: true });
      d.line([[-40, 0], [-40, -52], [40, -52], [40, 0]], 4, WHITE);
    }, { go: [0, 0], box: [-42, -54, 42, 2] }],
    ["goalkeeper", 46, 162, 0.62, (d) => {
      person(d, { shirt: "#f4c430", legs: "#2a2a30", hair: "#3a2412", hands: [[-36, -74], [36, -74]] });
      for (const x of [-36, 36]) d.circle(x, -74, 7, "#3f8a4a");
      d.text("1", 0, -50, 14, "#2a2a30");
    }, { box: [-44, -104, 44, 2] }],
    ["team", 0, 0, 1, (d) => {
      for (const [x, n, h] of [[132, "7", "#3a2412"], [160, "9", "#c9a36a"], [188, "10", "#2a2a2e"]]) at(d, x, 196, 0.6, () => { person(d, { shirt: "#e0525c", legs: WHITE, hair: h, shoes: "#2a2a30" }); d.text(n, 0, -50, 13, WHITE); });
    }, { box: [116, 130, 204, 198] }],
    ["ball", 216, 192, 1, (d) => { d.circle(0, -6, 6, WHITE, { edge: INK }); d.poly(ring(5, 2.4, 2.4, 0, -6), INK, { line: 0 }); }, { go: [-6, -4] }],
    ["referee", 254, 196, 0.66, (d) => {
      person(d, { shirt: "#1e1e24", legs: "#1e1e24", hair: "#6b4226", hands: [[-20, -31], [26, -100]] });
      d.rect(20, -118, 12, 16, "#e0302c", { r: 1.5 }); d.line([[-3, -74], [0, -60], [3, -74]], 0.8, "#e0e0e0", { line: 0 });
    }, { box: [-22, -120, 34, 2] }],
    ["whistle", 262, 140, 1, (d) => {
      d.rect(-10, -4, 10, 8, SILVER, { r: 2 }); d.circle(3, 0, 6, SILVER); d.circle(3, 0, 2, "#7a808a", { line: 0 });
      for (const r of [12, 17]) d.arc(3, 0, r, -0.6, 0.6, 1.4, "#3a3a44");
    }, { box: [-11, -10, 21, 10] }],
    ["coach", 312, 196, 0.66, (d) => {
      person(d, { shirt: "#3f6fc8", legs: "#3f6fc8", hair: "#8a8a8a", hands: [[-18, -48], [20, -31]] });
      d.line([[-14, -64], [-6, -40]], 2, WHITE, { line: 0 }); d.line([[14, -64], [6, -40]], 2, WHITE, { line: 0 });
      d.rect(-28, -62, 18, 24, "#8b5e3c", { r: 2 }); d.rect(-26, -58, 14, 18, WHITE, { line: 0 }); d.ell(0, -98, 14, 5, "#e0525c", { a0: Math.PI, a1: TAU, close: true });
    }, { box: [-30, -104, 22, 2] }],
  ],
};

// ---- SPORTS: the kit, in the gym -----------------------------------------------------------------------------------------
const sports = {
  bg(d, P) { d.rect(0, 0, 340, 200, P.dark ? "#34404e" : "#e2ecf4", { line: 0 }); d.rect(0, 176, 340, 24, P.dark ? "#5a4a3a" : "#d9b58c", { line: 0 }); d.rect(0, 108, 340, 3, P.dark ? "#4a5664" : "#c4d2de", { line: 0 }); },
  parts: [
    ["skis", 22, 176, 1, (d) => {
      for (const x of [-7, 7]) { d.rect(x - 3.5, -128, 7, 128, x < 0 ? "#e0525c" : "#e0525c", { r: 3 }); d.curve([[x - 3.5, -124], [x, -134], [x + 3, -130]], 3, "#e0525c", { line: 0.6 }); d.rect(x - 4, -60, 8, 6, "#2a2a30", { line: 0.6 }); }
    }, { box: [-12, -136, 12, 1] }],
    ["poles", 42, 176, 1, (d) => { for (const x of [-3, 3]) { d.line([[x, 0], [x * 2, -118]], 1.8, SILVER); d.rect(x * 2 - 2.5, -128, 5, 12, "#2a2a30", { r: 2, line: 0.5 }); d.circle(x, -10, 3.5, null, { edge: "#2a2a30", line: 1.2 }); } }, { box: [-10, -129, 10, 1] }],
    ["skate", 76, 176, 1, (d) => {
      d.line([[-16, -2], [18, -2]], 2.2, SILVER); d.line([[-12, -2], [-12, -8]], 2, SILVER, { line: 0 }); d.line([[12, -2], [12, -8]], 2, SILVER, { line: 0 }); d.curve([[18, -2], [22, -4], [22, -8]], 2.2, SILVER, { line: 0.6 });
      d.blob([[-16, -8], [-14, -40], [2, -40], [4, -22], [16, -18], [18, -8]], WHITE, { edge: "#9a9aa4" }); for (let y = -36; y < -16; y += 5) d.line([[-4, y], [4, y + 1]], 1, "#9a9aa4", { line: 0 });
    }, { box: [-17, -41, 23, 1] }],
    ["hockeystick", 118, 176, 1, (d) => { d.line([[-12, -120], [6, -8]], 4.5, "#c9a36a"); d.poly([[2, -12], [28, -10], [30, -2], [4, 0]], "#2a2a30"); d.rect(-14, -122, 6, 22, "#2a2a30", { r: 1 }); }, { box: [-15, -123, 31, 1] }],
    ["puck", 150, 176, 1, (d) => { d.ell(0, -4, 12, 4, "#1e1e24"); d.rect(-12, -10, 24, 6, "#1e1e24", { line: 0 }); d.ell(0, -10, 12, 4, "#3a3a44"); }, { box: [-13, -15, 13, 1] }],
    ["basketball", 184, 160, 1, (d) => {
      d.circle(0, 0, 16, "#e8782c"); d.line([[-16, 0], [16, 0]], 1.2, "#5a2a12", { line: 0 }); d.line([[0, -16], [0, 16]], 1.2, "#5a2a12", { line: 0 });
      d.arc(-22, 0, 14, -0.9, 0.9, 1.2, "#5a2a12"); d.arc(22, 0, 14, Math.PI - 0.9, Math.PI + 0.9, 1.2, "#5a2a12");
    }, { box: [-17, -17, 17, 17] }],
    ["hoop", 184, 40, 1, (d) => {
      d.rect(-30, -30, 60, 40, WHITE, { edge: "#9a9aa4" }); d.rect(-12, -14, 24, 18, null, { edge: "#e0525c", line: 2 });
      d.ell(0, 12, 14, 3, null, { edge: "#e0525c", line: 2.4 }); for (let i = -12; i <= 12; i += 6) d.line([[i, 13], [i * 0.6, 36]], 0.8, "#c8c8d0", { line: 0 }); d.line([[-9, 26], [9, 26]], 0.7, "#c8c8d0", { line: 0 });
    }, { go: [0, 0], box: [-31, -31, 31, 37] }],
    ["volleyball", 228, 162, 1, (d) => {
      d.circle(0, 0, 14, WHITE, { edge: "#7a7a84" }); d.inside(ring(24, 14, 14), () => { d.curve([[-14, -4], [0, -8], [10, -14]], 5, "#3f6fc8", { line: 0 }); d.curve([[-6, 14], [-2, 2], [-10, -12]], 5, "#f4c430", { line: 0 }); d.curve([[14, 6], [4, 4], [-2, 14]], 5, "#3f6fc8", { line: 0 }); });
    }, { box: [-15, -15, 15, 15] }],
    ["bat", 266, 176, 1, (d) => { d.blob([[-2, 0], [2, 0], [3, -40], [7, -92], [5, -102], [-5, -102], [-7, -92], [-3, -40]], "#c9a36a"); d.ell(0, -1, 5, 2.5, "#8b5e3c"); }, { rot: 0.2, box: [-8, -103, 8, 2] }],
    ["baseball", 282, 170, 1, (d) => { d.circle(0, 0, 7, WHITE, { edge: "#9a9aa4" }); d.arc(-9, 0, 7, -0.8, 0.8, 1, "#e0302c"); d.arc(9, 0, 7, Math.PI - 0.8, Math.PI + 0.8, 1, "#e0302c"); }, { box: [-8, -8, 8, 8] }],
    ["gloves", 82, 52, 1, (d) => {
      d.line([[-8, -36], [0, -44], [8, -36]], 1.2, "#7a7a84", { line: 0 });
      for (const s of [-1, 1]) { d.line([[s * 8, -36], [s * 12, -24]], 1.2, "#7a7a84", { line: 0 }); d.blob([[s * 2, -22], [s * 22, -22], [s * 26, -6], [s * 22, 10], [s * 4, 10], [s * 2, -4]], "#d9372c"); d.ell(s * 4, -2, 5, 8, "#c02a20"); d.rect(s * 13 - 9, 8, 18, 8, WHITE, { r: 2 }); }
    }, { box: [-27, -45, 27, 17] }],
    ["mat", 300, 182, 1, (d) => { d.poly([[-30, 0], [26, 0], [32, 10], [-24, 10]], "#3f6fc8"); d.rect(-24, 10, 56, 4, "#2f5aa8", { line: 0.6 }); }, { go: [0, 0], box: [-31, -1, 33, 15] }],
    ["dumbbell", 300, 176, 1, (d) => { d.rect(-16, -3, 32, 6, SILVER); for (const s of [-1, 1]) { d.rect(s * 16 - 5, -9, 10, 18, "#3a3a44", { r: 2 }); d.rect(s * 22 - 3, -7, 6, 14, "#3a3a44", { r: 2 }); } }, { box: [-26, -10, 26, 10] }],
    ["pingpong", 138, 56, 1, (d) => { d.rect(-3, 4, 6, 18, "#8b5e3c", { r: 2 }); d.circle(0, -10, 15, "#d9372c"); d.circle(22, -20, 4, WHITE, { edge: "#c8c8d0" }); }, { rot: -0.3, box: [-16, -26, 27, 23] }],
    ["dartboard", 250, 54, 1, (d) => {
      for (const [r, c] of [[24, "#2a2a30"], [20, "#e8dcb8"], [14, "#3f8a4a"], [9, "#e8dcb8"], [4, "#d9372c"]]) d.circle(0, 0, r, c, { line: 0.6 });
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; d.line([[Math.cos(a) * 4, Math.sin(a) * 4], [Math.cos(a) * 20, Math.sin(a) * 20]], 0.6, "#2a2a30", { line: 0 }); }
      d.line([[6, -4], [18, -14]], 1.5, "#5a5a64", { line: 0 }); d.poly([[18, -14], [24, -14], [22, -20]], "#e0525c", { line: 0.4 });
    }, { box: [-25, -25, 25, 25] }],
  ],
  groups: { skiing: ["skis", "poles"], hockey: ["hockeystick", "puck"], baseballgear: ["bat", "baseball"], basket: ["hoop", "basketball"] },
};

// ---- GAMES: chess, cards and the rest on the table ---------------------------------------------------------------------
const chessman = (d, kind, c) => {
  const e = c === WHITE ? "#7a7a84" : "#1e1e24";
  d.rect(-12, -6, 24, 6, c, { r: 2, edge: e }); d.poly([[-8, -6], [8, -6], [5, -16], [-5, -16]], c, { edge: e });
  if (kind === "pawn") { d.rect(-7, -20, 14, 4, c, { r: 2, edge: e }); d.circle(0, -27, 7, c, { edge: e }); }
  if (kind === "bishop") { d.rect(-7, -20, 14, 4, c, { r: 2, edge: e }); d.blob([[0, -46], [8, -34], [5, -22], [-5, -22], [-8, -34]], c, { edge: e }); d.circle(0, -48, 2.5, c, { edge: e }); d.line([[-3, -38], [4, -32]], 1.2, e, { line: 0 }); }
  if (kind === "knight") d.blob([[-8, -16], [-6, -30], [-2, -42], [4, -46], [12, -38], [14, -30], [8, -30], [4, -26], [8, -16]], c, { edge: e });
};
const card = (d, rank, suit, red) => { d.rect(-15, -22, 30, 44, WHITE, { r: 3, edge: "#8a8a94" }); const c = red ? "#d9372c" : "#1e1e24"; d.text(rank, -9, -15, 8, c); d.text(suit, 0, 4, rank === "A" ? 20 : 13, c); };
const games = {
  bg(d, P) { d.rect(0, 0, 340, 200, P.dark ? "#2e4a3a" : "#4f8a5a", { line: 0 }); d.rect(6, 6, 328, 188, P.dark ? "#34543e" : "#5c9a66", { line: 0, r: 8 }); },
  parts: [
    ["chessboard", 56, 52, 1, (d) => { d.rect(-42, -42, 84, 84, "#6b4226"); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) d.rect(-38 + i * 9.5, -38 + j * 9.5, 9.5, 9.5, (i + j) % 2 ? "#6a4a2a" : "#f0dcb4", { line: 0 }); }, { go: [0, 0], box: [-43, -43, 43, 43] }],
    ["knight", 126, 92, 1, (d) => chessman(d, "knight", WHITE), { box: [-13, -47, 15, 1] }],
    ["bishop", 154, 92, 1, (d) => chessman(d, "bishop", "#2a2a30"), { box: [-13, -51, 13, 1] }],
    ["pawn", 180, 92, 1, (d) => chessman(d, "pawn", WHITE), { box: [-13, -35, 13, 1] }],
    ["jack", 228, 50, 1, (d) => { card(d, "J", "♥", true); d.circle(0, 4, 7, SKIN, { line: 0.5 }); d.poly([[-6, -2], [-6, -6], [-3, -4], [0, -8], [3, -4], [6, -6], [6, -2]], GOLD, { line: 0.4 }); d.circle(-2.5, 4, 0.8, INK, { line: 0 }); d.circle(2.5, 4, 0.8, INK, { line: 0 }); d.text("♥", 9, 15, 7, "#d9372c"); }, { rot: -0.25, box: [-16, -23, 16, 23] }],
    ["ace", 256, 46, 1, (d) => card(d, "A", "♠", false), { rot: 0.05, box: [-16, -23, 16, 23] }],
    ["card3", 284, 50, 1, (d) => card(d, "7", "♦", true), { rot: 0.3, go: [0, 0] }],
    ["dice", 310, 112, 1, (d) => {
      for (const [x, y, n] of [[-8, 0, 5], [10, -6, 3]]) { d.rect(x - 9, y - 9, 18, 18, WHITE, { r: 3, edge: "#8a8a94" }); const pip = { 3: [[-4, -4], [0, 0], [4, 4]], 5: [[-4, -4], [4, -4], [0, 0], [-4, 4], [4, 4]] }[n]; for (const [px, py] of pip) d.circle(x + px, y + py, 1.6, INK, { line: 0 }); }
    }, { box: [-18, -16, 20, 10] }],
    ["gamepad", 52, 156, 1, (d) => {
      d.blob([[-30, -10], [-20, -16], [20, -16], [30, -10], [34, 10], [26, 18], [14, 8], [-14, 8], [-26, 18], [-34, 10]], "#3a3a44");
      d.rect(-22, -5, 12, 4, "#c8c8d0", { line: 0 }); d.rect(-18, -9, 4, 12, "#c8c8d0", { line: 0 });
      for (const [x, y, c] of [[18, -8, "#e0525c"], [24, -3, "#4f9a4a"], [12, -3, "#3f6fc8"], [18, 2, "#f4c430"]]) d.circle(x, y, 2.6, c, { line: 0.5 });
    }, { box: [-35, -17, 35, 19] }],
    ["boardgame", 132, 156, 1, (d) => {
      d.rect(-32, -32, 64, 64, "#f4f1e8"); const cs = ["#e0525c", "#3f6fc8", "#f4c430", "#4f9a4a"];
      [[-32, -32], [10, -32], [10, 10], [-32, 10]].forEach(([x, y], i) => d.rect(x, y, 22, 22, cs[i], { line: 0.6 }));
      for (let i = -2; i <= 2; i++) { d.circle(i * 6, -26, 2, WHITE, { edge: "#9a9aa4" }); d.circle(i * 6, 26, 2, WHITE, { edge: "#9a9aa4" }); d.circle(-26, i * 6, 2, WHITE, { edge: "#9a9aa4" }); d.circle(26, i * 6, 2, WHITE, { edge: "#9a9aa4" }); }
      d.poly([[0, -8], [8, 0], [0, 8], [-8, 0]], "#8e5bc4", { line: 0.5 }); d.ell(-21, -21, 3, 4, "#9a2a24"); d.ell(21, 21, 3, 4, "#2a7a2a");
    }, { box: [-33, -33, 33, 33] }],
    ["roulette", 218, 156, 1, (d) => {
      d.circle(0, 0, 32, "#6b4226"); for (let i = 0; i < 18; i++) { const a0 = (i / 18) * TAU, a1 = ((i + 1) / 18) * TAU; d.poly([[0, 0], [Math.cos(a0) * 26, Math.sin(a0) * 26], [Math.cos(a1) * 26, Math.sin(a1) * 26]], i === 0 ? "#2f8a3a" : i % 2 ? "#d9372c" : "#1e1e24", { line: 0 }); }
      d.circle(0, 0, 14, "#8b5e3c"); d.circle(0, 0, 5, GOLD); d.circle(17, -14, 2.6, WHITE, { line: 0.5 });
    }, { box: [-33, -33, 33, 33] }],
    ["lottery", 296, 160, 1, (d) => {
      d.rect(-26, -22, 52, 44, "#fff4c8", { r: 2, edge: "#c8a84a" }); d.text("LOTTO", 0, -14, 8, "#c0392b");
      for (let i = 0; i < 12; i++) { const x = -18 + (i % 4) * 12, y = -2 + Math.floor(i / 4) * 8; d.rect(x - 4, y - 3, 8, 6, null, { edge: "#d4a84a" }); if ([1, 6, 8].includes(i)) { d.line([[x - 3, y - 2], [x + 3, y + 2]], 1, "#3f6fc8", { line: 0 }); d.line([[x + 3, y - 2], [x - 3, y + 2]], 1, "#3f6fc8", { line: 0 }); } }
    }, { box: [-27, -23, 27, 23] }],
  ],
  groups: { cards: ["jack", "ace", "card3"], chess: ["chessboard", "knight", "bishop", "pawn"] },
};

// ---- THE PLAYGROUND ----------------------------------------------------------------------------------------------------
const playground = {
  bg(d, P) { sky(d, P); d.rect(0, 150, 340, 50, P.dark ? "#3e5a3e" : "#8cc56a", { line: 0 }); d.ell(70, 190, 50, 8, P.dark ? "#6a5a3a" : "#e8d49a", { line: 0 }); },
  parts: [
    ["swing", 70, 190, 1, (d) => {
      d.line([[-46, 0], [-36, -100], [-26, 0]], 4, "#c0392b"); d.line([[46, 0], [36, -100], [26, 0]], 4, "#c0392b"); d.line([[-36, -100], [36, -100]], 4, "#c0392b");
      d.g.save(); d.g.translate(0, -100); d.g.rotate(0.25);
      d.line([[-10, 0], [-10, 70]], 1, "#6a6a74", { line: 0 }); d.line([[10, 0], [10, 70]], 1, "#6a6a74", { line: 0 }); d.rect(-14, 70, 28, 4, "#8b5e3c");
      at(d, 0, 70, 0.5, () => { d.rect(-12, -60, 24, 34, "#f4c430", { r: 6 }); d.line([[-4, -30], [-14, -6], [-24, 6]], 8, "#3f6fc8"); d.line([[4, -30], [-6, -6], [-16, 8]], 8, "#3f6fc8"); d.line([[-10, -56], [-20, -88]], 5, "#f4c430"); d.line([[10, -56], [20, -88]], 5, "#f4c430"); d.circle(0, -74, 12, SKIN); d.blob([[-12, -76], [-8, -88], [8, -88], [12, -76], [0, -82]], "#6b4226"); d.circle(-4, -74, 1.4, INK, { line: 0 }); d.circle(4, -74, 1.4, INK, { line: 0 }); d.arc(0, -70, 4, 0.3, Math.PI - 0.3, 1.2, "#b8604a"); });
      d.g.restore();
    }, { box: [-48, -102, 48, 2] }],
    ["kite", 210, 36, 1, (d) => {
      d.curve([[0, 22], [-6, 50], [6, 80], [-4, 112]], 0.8, "#6a6a74", { line: 0 });
      d.poly([[0, -22], [16, 0], [0, 22], [-16, 0]], "#e0525c"); d.poly([[0, -22], [16, 0], [0, 0]], "#f4c430", { line: 0.6 }); d.poly([[0, 22], [-16, 0], [0, 0]], "#f4c430", { line: 0.6 });
      d.curve([[0, 22], [6, 30], [-2, 38], [4, 46]], 1, "#3f6fc8", { line: 0 }); for (const [x, y] of [[4, 30], [0, 38]]) d.poly([[x - 3, y - 2], [x + 3, y + 2], [x - 3, y + 2], [x + 3, y - 2]], "#3f6fc8", { line: 0 });
    }, { go: [4, -6], box: [-17, -23, 17, 47] }],
    ["kiteflyer", 198, 196, 0.66, (d) => person(d, { shirt: "#4f9a4a", legs: "#3a4a7a", hair: "#3a2412", hands: [[-20, -31], [20, -86]] }), { go: [0, 0] }],
    ["stilts", 236, 196, 0.62, (d) => {
      d.line([[-10, 0], [-12, -150]], 4, "#8b5e3c"); d.line([[10, 0], [12, -150]], 4, "#8b5e3c"); d.rect(-16, -44, 8, 4, "#6a4226"); d.rect(8, -44, 8, 4, "#6a4226");
      at(d, 0, -44, 1, () => person(d, { shirt: "#e0525c", legs: "#3a3a44", hair: "#c9a36a", hands: [[-12, -104], [12, -104]] }));
    }, { box: [-18, -152, 18, 2] }],
    ["rope", 296, 196, 0.66, (d) => {
      d.curve([[-24, -40], [-30, -10], [0, 12], [30, -10], [24, -40]], 1.6, "#e0525c", { line: 0.6 }); for (const s of [-1, 1]) d.rect(s * 24 - 2, -46, 4, 10, "#3f6fc8", { r: 1.5 });
      at(d, 0, -8, 1, () => person(d, { shirt: "#8e5bc4", dress: true, hair: "#3a2412", long: true, hands: [[-24, -40], [24, -40]] }));
    }, { box: [-34, -112, 34, 14] }],
    ["bench", 150, 178, 1, (d) => { d.rect(-28, -14, 56, 5, "#8b5e3c"); d.rect(-28, -30, 56, 5, "#8b5e3c"); d.rect(-24, -9, 4, 9, "#5a3a22"); d.rect(20, -9, 4, 9, "#5a3a22"); }, { go: [0, 0] }],
    ["doll", 138, 164, 1, (d) => {
      d.poly([[-8, -24], [8, -24], [12, 0], [-12, 0]], "#f08cb4"); d.line([[-4, 0], [-4, 6]], 3, SKIN); d.line([[4, 0], [4, 6]], 3, SKIN);
      d.circle(0, -31, 8, SKIN); d.blob([[-9, -32], [-8, -40], [8, -40], [9, -32], [10, -20], [6, -22], [6, -34], [-6, -34], [-6, -22], [-10, -20]], "#f4c430");
      d.circle(-3, -31, 1.2, "#3f6fc8", { line: 0 }); d.circle(3, -31, 1.2, "#3f6fc8", { line: 0 }); d.circle(0, -27, 1, "#e0525c", { line: 0 }); d.ell(9, -38, 4, 2.5, "#e0525c", { line: 0.5 });
    }, { box: [-13, -41, 13, 7] }],
    ["rattle", 164, 160, 1, (d) => { d.line([[0, 0], [0, -12]], 3, "#f4c430"); d.circle(0, 2, 3, "#f4c430"); d.circle(0, -18, 8, "#4fa3e0"); d.circle(-3, -21, 2, "#e0525c", { line: 0 }); d.circle(3, -16, 2, "#f4c430", { line: 0 }); }, { box: [-9, -27, 9, 6] }],
  ],
};

// ---- THE SATCHEL: school things on the desk ----------------------------------------------------------------------------
const lines = (d, x0, x1, y0, y1, step = 5, c = "#b8b8c4") => { for (let y = y0; y <= y1; y += step) d.line([[x0, y], [x1, y]], 0.8, c, { line: 0 }); };
const satchel = {
  bg(d, P) { d.rect(0, 0, 340, 200, P.dark ? "#4a3a2e" : "#d9b58c", { line: 0 }); for (let y = 20; y < 200; y += 34) d.line([[0, y], [340, y + 6]], 1, P.dark ? "#56443a" : "#cfa87e", { line: 0 }); },
  parts: [
    ["test", 50, 54, 1, (d) => {
      d.rect(-30, -40, 60, 80, WHITE, { r: 1, edge: "#9a9aa4" }); d.text("TEST", -12, -31, 7, INK); lines(d, -24, 24, -20, 32, 7);
      for (const y of [-21, -7, 7]) d.poly([[16, y - 1], [19, y + 2], [24, y - 4]], null, { edge: "#d9372c", line: 1.6 });
      d.circle(16, -31, 7, null, { edge: "#d9372c", line: 1.6 }); d.text("1", 16, -31, 9, "#d9372c");
    }, { rot: -0.08, box: [-31, -41, 31, 41] }],
    ["report", 126, 54, 1, (d) => {
      d.rect(-30, -40, 60, 80, "#f8f2dc", { r: 1, edge: "#b8a87a" }); d.rect(-24, -34, 48, 6, "#3f6fc8", { line: 0 });
      for (let i = 0; i < 5; i++) { const y = -20 + i * 9; d.line([[-24, y], [8, y]], 0.8, "#9a9aa4", { line: 0 }); d.rect(14, y - 4, 9, 7, null, { edge: "#9a9aa4", line: 0.6 }); d.text(String(1 + (i % 3)), 18.5, y - 0.5, 6, INK); }
      d.circle(-12, 28, 8, null, { edge: "#8e5bc4", line: 1.4 }); d.curve([[4, 30], [10, 24], [14, 30], [22, 26]], 1, "#3a3a6a", { line: 0 });
    }, { rot: 0.06, box: [-31, -41, 31, 41] }],
    ["ruler", 236, 22, 1, (d) => { d.rect(-64, -8, 128, 16, "#f4d03f", { r: 1 }); for (let i = 0; i <= 24; i++) d.line([[-60 + i * 5, -8], [-60 + i * 5, i % 2 ? -4 : -1]], 0.8, INK, { line: 0 }); for (let i = 0; i <= 4; i++) d.text(String(i * 5), -60 + i * 25, 3, 5, INK, { weight: 500 }); }, { box: [-65, -9, 65, 9] }],
    ["compasses", 214, 82, 1, (d) => {
      d.arc(0, 0, 26, -2.6, -0.2, 1, "#5a5a64"); d.line([[0, -42], [-8, 0]], 2.6, SILVER); d.line([[0, -42], [22, -8]], 2.6, SILVER);
      d.line([[22, -8], [26, 0]], 2, "#f4c430", { line: 0.6 }); d.circle(0, -42, 3.5, "#8a8e96"); d.line([[0, -46], [0, -52]], 2.4, "#3a3a44");
    }, { box: [-10, -53, 28, 4] }],
    ["eraser", 270, 74, 1, (d) => { d.rect(-14, -8, 28, 16, "#f4a6b8", { r: 3 }); d.rect(4, -8, 10, 16, "#5d86cf", { r: 3, line: 0.6 }); }, { rot: -0.2, box: [-15, -9, 15, 9] }],
    ["sharpener", 310, 74, 1, (d) => {
      d.rect(-10, -9, 20, 18, "#4f9a4a", { r: 2 }); d.circle(0, 0, 4, "#2a2a30"); d.line([[-8, -6], [8, -6]], 1.4, SILVER, { line: 0 });
      for (const [x, y] of [[-16, 10], [14, 12]]) d.blob([[x, y], [x + 4, y - 3], [x + 7, y + 1], [x + 3, y + 3]], "#e8c89a", { line: 0.6 });
    }, { box: [-17, -10, 22, 16] }],
    ["textbook", 50, 152, 1, (d) => {
      d.rect(-30, -38, 60, 76, "#e0525c", { r: 2 }); d.rect(-30, -38, 6, 76, "#b83a3a", { line: 0 }); d.rect(-18, -28, 42, 18, WHITE, { r: 2 }); d.text("ABC", 3, -19, 11, "#e0525c");
      d.circle(3, 14, 12, "#f4d03f", { line: 0.6 }); d.ell(3, 14, 5, 12, null, { edge: "#e0913a", line: 1 });
    }, { box: [-31, -39, 31, 39] }],
    ["atlas", 138, 152, 1, (d) => {
      d.rect(-48, -32, 96, 64, "#3f6fc8", { r: 2 }); d.rect(-45, -29, 44, 58, "#cfe8f7", { line: 0.6 }); d.rect(1, -29, 44, 58, "#cfe8f7", { line: 0.6 });
      d.blob([[-38, -16], [-24, -22], [-14, -10], [-22, 4], [-34, 0]], "#9fd08a", { line: 0.6 }); d.blob([[-24, 10], [-14, 8], [-10, 22], [-20, 24]], "#e8d49a", { line: 0.6 });
      d.blob([[8, -18], [30, -22], [40, -8], [26, 6], [12, 0]], "#e8d49a", { line: 0.6 }); d.blob([[22, 12], [36, 10], [38, 22], [26, 24]], "#9fd08a", { line: 0.6 });
    }, { box: [-49, -33, 49, 33] }],
    ["schoolbag", 236, 190, 1, (d) => {
      for (const x of [-16, 16]) d.arc(x, -78, 10, Math.PI, TAU, 3, "#2f5aa8");
      d.rect(-34, -78, 68, 78, "#3f6fc8", { r: 10 }); d.blob([[-34, -72], [-30, -80], [30, -80], [34, -72], [34, -36], [-34, -36]], "#5d86cf");
      for (const x of [-16, 16]) { d.rect(x - 4, -44, 8, 14, "#2f5aa8", { r: 1, line: 0.6 }); d.rect(x - 5, -34, 10, 6, SILVER, { r: 1 }); }
      d.rect(-20, -20, 40, 12, "#f4d03f", { r: 3 });
    }, { box: [-35, -89, 35, 1] }],
    ["globe", 306, 190, 1, (d) => {
      d.rect(-16, -4, 32, 4, "#6b4226"); d.rect(-2, -20, 4, 16, "#6b4226"); d.arc(0, -52, 32, 0.9, 2.6, 2.6, GOLD);
      d.circle(0, -52, 26, "#4fa3e0"); d.inside(ring(24, 26, 26, 0, -52), () => { d.blob([[-20, -66], [-6, -72], [0, -60], [-8, -48], [-18, -50]], "#8cc56a", { line: 0.6 }); d.blob([[6, -50], [18, -58], [26, -44], [14, -32], [6, -38]], "#8cc56a", { line: 0.6 }); });
    }, { box: [-30, -80, 30, 1] }],
  ],
};

// ---- THE LAB -----------------------------------------------------------------------------------------------------------
const glass = "#e4f4fb", glassE = "#7aa8c4";
const lab = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#344048" : "#e8f0f4", { line: 0 });
    d.rect(276, 14, 58, 84, "#ffffff"); d.rect(280, 18, 50, 76, P.dark ? "#1c2340" : "#bfe3f7", { line: 0 }); if (P.dark) d.circle(300, 36, 2, "#f4f1e8", { line: 0 });
  },
  parts: [
    ["formula", 66, 48, 1, (d) => { d.rect(-56, -34, 112, 66, WHITE, { edge: "#8a94a0", r: 2 }); d.text("E = mc²", 0, -12, 17, "#2f5aa8"); d.text("a² + b² = c²", 0, 12, 12, "#c0392b"); d.rect(-20, 32, 40, 3, "#8a94a0", { line: 0 }); }, { box: [-57, -35, 57, 33] }],
    ["diagram", 172, 46, 1, (d) => {
      d.rect(-36, -30, 72, 60, WHITE, { edge: "#8a94a0" }); d.line([[-28, 22], [28, 22]], 1, INK, { line: 0 }); d.line([[-28, 22], [-28, -22]], 1, INK, { line: 0 });
      for (const [i, h, c] of [[0, 14, "#3f6fc8"], [1, 26, "#e0525c"], [2, 20, "#f4c430"], [3, 38, "#4f9a4a"]]) d.rect(-22 + i * 12, 22 - h, 8, h, c, { line: 0.6 });
    }, { box: [-37, -31, 37, 31] }],
    ["telescope", 306, 128, 1, (d) => {
      for (const s of [-1, 0, 1]) d.line([[0, -30], [s * 16, 0]], 1.8, "#3a3a44", { line: s ? 1 : 0 });
      d.g.save(); d.g.translate(0, -34); d.g.rotate(-0.6); d.rect(-26, -6, 52, 12, "#e8e8f0", { r: 2 }); d.rect(26, -8, 8, 16, "#c8c8d0", { r: 1 }); d.rect(-32, -3, 8, 6, "#3a3a44", { r: 1 }); d.g.restore();
    }, { box: [-30, -64, 30, 1] }],
    ["scientist", 230, 178, 0.92, (d) => {
      person(d, { robe: WHITE, hair: "#8a8a8a", hands: [[-18, -52], [18, -52]] });
      d.line([[-4, -68], [0, -52], [4, -68]], 1, "#c8c8d0", { line: 0 }); d.rect(-12, -92, 24, 8, "#9fdcf0", { r: 4, edge: "#3a3a44" }); d.line([[-13, -88], [13, -88]], 1, "#3a3a44", { line: 0 });
      d.rect(6, -60, 6, 8, "#3f6fc8", { line: 0.5 });
    }, { box: [-20, -102, 20, -50] }],
    ["counter", 0, 0, 1, (d) => { d.rect(0, 130, 340, 8, "#c8d0d8"); d.rect(0, 138, 340, 62, "#8a94a0", { line: 0 }); for (const x of [60, 170, 280]) d.rect(x, 146, 50, 46, "#9aa4b0", { r: 2, line: 0.6 }); }, { go: [0, 0], box: [0, 130, 340, 200] }],
    ["microscope", 44, 130, 1, (d) => {
      d.rect(-18, -6, 36, 6, "#3a3a44", { r: 2 }); d.curve([[8, -6], [14, -24], [8, -40]], 6, "#3a3a44"); d.rect(-14, -26, 22, 4, "#5a5a64");
      d.g.save(); d.g.translate(4, -44); d.g.rotate(-0.4); d.rect(-4, -20, 8, 28, "#e8e8f0", { r: 1 }); d.rect(-5, -24, 10, 5, "#3a3a44", { r: 1 }); d.g.restore(); d.circle(14, -32, 3, SILVER);
    }, { box: [-19, -70, 19, 1] }],
    ["flask", 94, 130, 1, (d) => {
      d.poly([[-5, -44], [5, -44], [5, -30], [20, -2], [-20, -2]], glass, { edge: glassE }); d.poly([[-14, -12], [14, -12], [20, -2], [-20, -2]], "#6ad06a", { line: 0 });
      for (const [x, y, r] of [[-4, -18, 2.5], [5, -24, 2], [0, -32, 1.6], [3, -50, 2.4], [-2, -58, 1.8]]) d.circle(x, y, r, "#b8ecb8", { edge: "#6ad06a" }); d.rect(-6, -46, 12, 3, glassE, { line: 0 });
    }, { box: [-21, -61, 21, 1] }],
    ["tubes", 140, 130, 1, (d) => {
      d.rect(-24, -20, 48, 4, "#8b5e3c"); d.rect(-24, -4, 48, 4, "#8b5e3c"); d.rect(-24, -20, 3, 20, "#8b5e3c", { line: 0 }); d.rect(21, -20, 3, 20, "#8b5e3c", { line: 0 });
      for (const [x, c] of [[-12, "#e0525c"], [0, "#4fa3e0"], [12, "#f4c430"]]) { d.rect(x - 4, -44, 8, 40, glass, { r: 4, edge: glassE }); d.rect(x - 3.4, -24, 6.8, 19, c, { r: 3.4, line: 0 }); }
      d.rect(-24, -20, 48, 4, "#8b5e3c");
    }, { box: [-25, -45, 25, 1] }],
    ["funnel", 186, 130, 1, (d) => {
      d.rect(-14, -4, 28, 4, glassE); d.poly([[-12, -4], [12, -4], [10, -22], [-10, -22]], glass, { edge: glassE });
      d.poly([[-16, -52], [16, -52], [2, -34], [2, -22], [-2, -22], [-2, -34]], glass, { edge: glassE }); d.poly([[-11, -46], [11, -46], [2, -36], [-2, -36]], "#8e5bc4", { line: 0 }); d.circle(0, -18, 1.6, "#8e5bc4", { line: 0 });
    }, { box: [-17, -53, 17, 1] }],
    ["prism", 250, 128, 1, (d) => {
      d.line([[-38, -12], [-10, -14]], 3, "#fbfbf8", { edge: "#c8c8d0" });
      ["#e0302c", "#f08a2c", "#f4d03f", "#4f9a4a", "#3f6fc8", "#8e5bc4"].forEach((c, i) => d.line([[8, -14], [40, -30 + i * 6]], 2.2, c, { line: 0 }));
      d.poly([[0, -36], [16, -4], [-16, -4]], "#e4f4fb", { edge: glassE, line: 1.4 });
    }, { box: [-39, -37, 41, -3] }],
  ],
  groups: { experiment: ["flask", "tubes", "funnel"] },
};

// ---- THE CAMPUS ------------------------------------------------------------------------------------------------------
const campus = {
  bg(d, P) { sky(d, P); d.rect(0, 160, 340, 40, P.dark ? "#3e5a3e" : "#8cc56a", { line: 0 }); d.poly([[100, 200], [118, 160], [132, 160], [150, 200]], P.dark ? "#6a6a60" : "#d8d0bc", { line: 0 }); },
  parts: [
    ["university", 0, 0, 1, (d) => {
      const br = "#b8563a", st = "#e8dcc4";
      d.rect(20, 80, 210, 82, br); d.rect(98, 26, 54, 136, br); d.poly([[94, 26], [125, 2], [156, 26]], "#5a5a64");
      d.circle(125, 46, 11, WHITE, { edge: INK }); d.line([[125, 46], [125, 38]], 1.4, INK, { line: 0 }); d.line([[125, 46], [131, 48]], 1.4, INK, { line: 0 });
      for (const x of [32, 56, 166, 190, 212]) for (const y of [92, 124]) { d.ell(x + 5, y, 5, 4, "#bfe3f7", { a0: Math.PI, a1: TAU, close: true, line: 0.6 }); d.rect(x, y, 10, 14, "#bfe3f7", { line: 0.6 }); }
      d.rect(20, 76, 210, 6, st); d.ell(125, 140, 12, 12, "#6b4a2a", { a0: Math.PI, a1: TAU, close: true }); d.rect(113, 140, 24, 22, "#6b4a2a");
      for (const x of [104, 140]) d.rect(x, 70, 6, 66, st, { line: 0.6 });
    }, { go: [0, 0], box: [18, 0, 232, 162] }],
    ["graduate", 178, 196, 0.8, (d) => {
      person(d, { robe: "#1e1e24", hair: "#6b4226", long: true, hands: [[-20, -40], [24, -74]] });
      d.poly([[-20, -100], [0, -108], [20, -100], [0, -92]], "#1e1e24"); d.rect(-10, -100, 20, 6, "#1e1e24"); d.line([[14, -100], [16, -84]], 1.4, GOLD, { line: 0 }); d.circle(16, -83, 2, GOLD, { line: 0 });
    }, { box: [-22, -110, 26, 2] }],
    ["diploma", 202, 132, 1, (d) => { d.rect(-6, -14, 12, 28, "#f8f2dc", { r: 4, edge: "#b8a87a" }); d.ell(0, -14, 6, 2.5, "#e8dcb8", { edge: "#b8a87a" }); d.rect(-7, -3, 14, 4, "#c0392b", { line: 0.5 }); d.poly([[-2, 1], [-6, 10], [-1, 6]], "#c0392b", { line: 0.5 }); }, { rot: 0.5, box: [-8, -17, 8, 15] }],
    ["professor", 238, 196, 0.8, (d) => {
      person(d, { shirt: "#8a6a4a", legs: "#4a4a58", hair: "#d8d8d8", bald: true, beard: true, hands: [[-20, -31], [26, -76]] });
      d.blob([[-13, -90], [-12, -96], [-7, -88]], "#d8d8d8"); d.blob([[13, -90], [12, -96], [7, -88]], "#d8d8d8");
      d.circle(-4.5, -86, 3.5, null, { edge: INK, line: 1 }); d.circle(4.5, -86, 3.5, null, { edge: INK, line: 1 }); d.line([[-1, -86], [1, -86]], 1, INK, { line: 0 });
      d.rect(-28, -42, 14, 18, "#3f6fc8", { r: 1 }); d.line([[26, -76], [32, -92]], 1.6, "#6b4226", { line: 0 });
    }, { box: [-30, -102, 34, 2] }],
    ["student", 282, 196, 0.8, (d) => {
      d.rect(-18, -66, 36, 34, "#e0913a", { r: 6 });
      person(d, { shirt: "#4f9a4a", legs: "#3a4a7a", hair: "#3a2412", hands: [[-20, -31], [18, -44]] });
      d.line([[-12, -66], [-12, -40]], 3, "#c0703a", { line: 0 }); d.line([[12, -66], [12, -40]], 3, "#c0703a", { line: 0 });
      d.rect(12, -54, 14, 20, "#e0525c", { r: 1 }); d.rect(14, -54, 14, 20, "#3f6fc8", { r: 1 });
    }, { box: [-22, -102, 30, 2] }],
    ["studentf", 320, 196, 0.8, (d) => {
      person(d, { shirt: "#8e5bc4", legs: "#3a3a44", hair: "#c9a36a", long: true, hands: [[-18, -48], [20, -31]] }); d.rect(-26, -58, 16, 20, "#f4c430", { r: 1 });
    }, { box: [-28, -102, 24, 2] }],
  ],
};

// ---- CHECKOUT: the shop ----------------------------------------------------------------------------------------------
const checkout = {
  bg(d, P) { d.rect(0, 0, 340, 200, P.dark ? "#3a3a44" : "#f4efe6", { line: 0 }); d.rect(0, 172, 340, 28, P.dark ? "#4a4a54" : "#d8d4cc", { line: 0 }); },
  parts: [
    ["goods", 0, 0, 1, (d) => {
      d.rect(6, 10, 146, 112, "#c8a27a"); d.rect(10, 14, 138, 104, "#efe2cc", { line: 0 });
      for (const y of [44, 80, 116]) d.rect(8, y, 142, 4, "#a9784b");
      const cs = ["#e0525c", "#3f6fc8", "#f4c430", "#4f9a4a", "#e0913a", "#8e5bc4"];
      for (let i = 0; i < 6; i++) { const x = 14 + i * 22; d.rect(x, 22, 18, 22, cs[i], { r: 1 }); d.rect(x + 3, 28, 12, 6, WHITE, { line: 0 }); }
      for (let i = 0; i < 7; i++) { const x = 20 + i * 19; d.rect(x - 7, 60, 14, 20, cs[(i + 2) % 6], { r: 2 }); d.ell(x, 60, 7, 2.5, SILVER); }
      for (let i = 0; i < 6; i++) { const x = 22 + i * 22; d.rect(x - 4, 92, 8, 24, cs[(i + 4) % 6], { r: 3 }); d.rect(x - 2, 86, 4, 7, cs[(i + 4) % 6], { line: 0.6 }); }
      d.rect(60, 46, 26, 9, "#fff4a8", { edge: "#c8a84a" }); d.text("1,99 €", 73, 50.5, 6, INK);
    }, { go: [0, 0], box: [6, 10, 152, 122] }],
    ["sale", 214, 30, 1, (d) => { d.line([[-14, -26], [0, -36], [14, -26]], 1, "#7a7a84", { line: 0 }); d.rect(-26, -26, 52, 34, "#e0302c", { r: 3 }); d.text("−50%", 0, -9, 15, WHITE, { weight: 800 }); }, { go: [0, 0], box: [-27, -37, 27, 9] }],
    ["cart", 70, 172, 1, (d) => {
      for (const [x, c] of [[-14, "#e0913a"], [0, "#4f9a4a"], [12, "#f4c430"]]) d.rect(x - 7, -60, 14, 18, c, { r: 2 });
      d.poly([[-34, -48], [34, -48], [28, -18], [-26, -18]], null, { edge: "#7a808a", line: 2.4 });
      d.inside([[-34, -48], [34, -48], [28, -18], [-26, -18]], () => { for (let x = -34; x < 36; x += 8) d.line([[x, -48], [x - 2, -18]], 1, "#9aa0a8", { line: 0 }); for (let y = -42; y < -18; y += 8) d.line([[-34, y], [34, y]], 1, "#9aa0a8", { line: 0 }); }, { poly: true });
      d.line([[34, -48], [44, -64]], 3, "#7a808a"); d.rect(40, -68, 14, 5, "#e0302c", { r: 2 }); d.line([[-26, -18], [-24, -8], [26, -8], [28, -18]], 2.4, "#7a808a", { line: 0 });
      d.circle(-20, -4, 4, INK); d.circle(20, -4, 4, INK);
    }, { box: [-35, -69, 55, 1] }],
    ["list", 130, 128, 1, (d) => {
      d.rect(-14, -20, 28, 40, WHITE, { edge: "#9a9aa4" }); d.rect(-14, -20, 28, 5, "#e0525c", { line: 0 });
      for (let i = 0; i < 4; i++) { const y = -8 + i * 8; d.rect(-10, y - 2.5, 5, 5, null, { edge: INK, line: 0.6 }); d.line([[-2, y], [10, y]], 1, "#9a9aa4", { line: 0 }); if (i < 2) d.poly([[-10, y - 1], [-8, y + 2], [-4, y - 4]], null, { edge: "#3f8a4a", line: 1.4 }); }
    }, { rot: -0.15, box: [-15, -21, 15, 21] }],
    ["cashier", 304, 172, 0.84, (d) => {
      person(d, { shirt: "#3fae9a", legs: "#3a3a44", hair: "#3a2412", long: true, hands: [[-24, -60], [20, -50]] }); d.rect(4, -62, 10, 6, WHITE, { line: 0.5 });
    }, { box: [-22, -102, 22, -56] }],
    ["counter", 0, 0, 1, (d) => { d.rect(162, 120, 178, 8, "#5a5a64"); d.rect(166, 128, 174, 44, "#8a94a0"); d.rect(176, 136, 150, 28, "#9aa4b0", { line: 0.6 }); }, { go: [0, 0], box: [162, 120, 340, 172] }],
    ["barcode", 192, 120, 1, (d) => {
      d.rect(-18, -26, 36, 26, "#e0913a"); d.rect(-14, -20, 28, 14, WHITE, { line: 0.5 });
      [1, 2, 1, 1, 3, 1, 2, 1, 1, 2, 1, 3, 1].reduce((x, w, i) => { if (i % 2 === 0) d.rect(x, -18, w * 0.8, 10, INK, { line: 0 }); return x + w * 0.8 + 0.6; }, -12);
    }, { box: [-19, -27, 19, 1] }],
    ["register", 262, 120, 1, (d) => {
      d.rect(-28, -18, 56, 18, "#5a5a64", { r: 2 }); d.poly([[-22, -18], [22, -18], [18, -34], [-18, -34]], "#6a6a74"); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) d.rect(-14 + j * 7, -31 + i * 4.4, 5, 3, "#d8d8e0", { line: 0 });
      d.rect(-6, -52, 28, 14, "#3a3a44", { r: 2 }); d.rect(-3, -49, 22, 8, "#7ad0a0", { line: 0 }); d.text("12,50", 8, -45, 6, "#1e3a2a"); d.rect(4, -38, 4, 4, "#3a3a44", { line: 0 });
      d.rect(-26, -12, 52, 3, "#3a3a44", { line: 0 });
    }, { box: [-29, -53, 29, 1] }],
    ["receipt", 238, 98, 1, (d) => {
      d.poly([[-8, -26], [8, -26], [8, 10], [6, 12], [4, 10], [2, 12], [0, 10], [-2, 12], [-4, 10], [-6, 12], [-8, 10]], WHITE, { edge: "#9a9aa4" });
      for (let y = -20; y < 0; y += 4) { d.line([[-6, y], [0, y]], 0.8, "#8a8a94", { line: 0 }); d.line([[3, y], [6, y]], 0.8, "#8a8a94", { line: 0 }); } d.line([[-6, 5], [6, 5]], 1.4, INK, { line: 0 });
    }, { rot: -0.2, box: [-9, -27, 9, 13] }],
  ],
};

// ---- THE BANK ----------------------------------------------------------------------------------------------------------
const coin = (d, sym, c = GOLD) => { d.circle(0, 0, 18, c); d.circle(0, 0, 14, null, { edge: darker(c), line: 1 }); d.text(sym, 0, 1, 18, darker(c, 0.5), { weight: 800 }); };
const bank = {
  bg(d, P) { d.rect(0, 0, 340, 200, P.dark ? "#38363e" : "#eeeae2", { line: 0 }); d.rect(0, 176, 340, 24, P.dark ? "#48464e" : "#c8c0b4", { line: 0 }); d.rect(0, 90, 340, 3, P.dark ? "#48464e" : "#d8d0c4", { line: 0 }); },
  parts: [
    ["euro", 28, 44, 1, (d) => coin(d, "€", "#e6c04a"), { box: [-19, -19, 19, 19] }],
    ["dollar", 72, 44, 1, (d) => coin(d, "$", "#8ac06a"), { box: [-19, -19, 19, 19] }],
    ["pound", 116, 44, 1, (d) => coin(d, "£", "#c8c8d4"), { box: [-19, -19, 19, 19] }],
    ["stocks", 196, 46, 1, (d) => {
      d.rect(-40, -32, 80, 60, "#1e2430", { r: 3, edge: "#5a5a64" }); for (let y = -20; y < 24; y += 11) d.line([[-34, y], [34, y]], 0.6, "#3a4458", { line: 0 });
      d.line([[-34, 16], [-20, 6], [-10, 12], [4, -6], [14, 0], [32, -20]], 2, "#5ad07a", { line: 0 }); d.poly([[32, -24], [34, -14], [26, -18]], "#5ad07a", { line: 0 });
      d.rect(-3, 28, 6, 8, "#5a5a64"); d.text("DAX", -24, -24, 7, "#c8c8d0");
    }, { box: [-41, -33, 41, 36] }],
    ["insurance", 290, 52, 1, (d) => {
      for (const [x, y] of [[-30, -34], [-14, -40], [16, -38], [30, -30]]) d.line([[x, y], [x - 3, y + 7]], 1.4, "#4fa3e0", { line: 0 });
      d.ell(0, -16, 32, 18, "#e0525c", { a0: Math.PI, a1: TAU, close: true }); for (const x of [-16, 0, 16]) d.ell(x + 8, -16, 8, 3, "#eeeae2", { a0: 0, a1: Math.PI, line: 0 });
      d.line([[0, -34], [0, 12]], 2, "#3a3a44", { line: 0 }); d.arc(4, 12, 4, 0, Math.PI, 2, "#3a3a44");
      d.rect(-14, 4, 22, 20, "#f0d0a8"); d.poly([[-18, 4], [-3, -8], [12, 4]], "#8a6a4a"); d.rect(-6, 12, 7, 12, "#8b5a2b", { line: 0.6 });
    }, { box: [-33, -41, 33, 25] }],
    ["atm", 38, 176, 1, (d) => {
      d.rect(-30, -78, 60, 78, "#5a6a8a", { r: 3 }); d.rect(-22, -70, 44, 26, "#7ad0f0", { r: 2 }); d.text("€", 0, -57, 12, "#2a4a6a");
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) d.rect(-18 + j * 8, -38 + i * 6, 6, 4, "#d8d8e0", { line: 0 });
      d.rect(8, -38, 12, 3, INK, { line: 0 }); d.rect(-14, -14, 28, 4, INK, { line: 0 }); d.rect(-10, -14, 20, 10, "#8ac06a", { line: 0.6 });
    }, { box: [-31, -79, 31, 1] }],
    ["safe", 106, 176, 1, (d) => {
      d.rect(-30, -66, 60, 62, "#6a6e78", { r: 4 }); d.rect(-24, -60, 48, 50, "#7a808a", { r: 2 }); d.rect(-28, -4, 8, 4, INK); d.rect(20, -4, 8, 4, INK);
      d.circle(-4, -35, 11, SILVER); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; d.line([[-4 + Math.cos(a) * 8, -35 + Math.sin(a) * 8], [-4 + Math.cos(a) * 10, -35 + Math.sin(a) * 10]], 0.8, INK, { line: 0 }); } d.circle(-4, -35, 3, "#5a5a64");
      d.line([[14, -44], [14, -26]], 3, SILVER); d.rect(-24, -60, 3, 50, "#5a5e68", { line: 0 });
    }, { box: [-31, -67, 31, 1] }],
    ["treasure", 178, 176, 1, (d) => {
      d.blob([[-32, -30], [-34, -58], [-20, -70], [20, -70], [34, -58], [32, -30]], "#a0682e", { edge: "#6b4226" }); d.blob([[-26, -34], [-28, -56], [-16, -64], [16, -64], [28, -56], [26, -34]], "#6b4226", { line: 0 });
      d.blob([[-30, -30], [-26, -42], [-10, -48], [10, -48], [26, -42], [30, -30]], "#f4c430"); for (const [x, y] of [[-14, -40], [4, -46], [16, -40]]) d.circle(x, y, 4, GOLD); d.circle(-4, -38, 3, "#e0302c", { line: 0.5 }); d.circle(12, -34, 3, "#3f6fc8", { line: 0.5 });
      d.rect(-32, -30, 64, 30, "#8b5a2b", { r: 2 }); d.rect(-32, -30, 64, 5, GOLD, { line: 0.6 }); for (const x of [-22, 18]) d.rect(x, -30, 4, 30, GOLD, { line: 0.6 }); d.rect(-5, -22, 10, 10, GOLD); d.circle(0, -17, 1.6, INK, { line: 0 });
    }, { box: [-35, -71, 35, 1] }],
    ["card", 252, 132, 1, (d) => {
      d.rect(-34, -22, 68, 44, "#2f5aa8", { r: 5 }); d.rect(-34, -12, 68, 2, "#4f7ad0", { line: 0 }); d.rect(-26, -6, 14, 11, GOLD, { r: 2 }); d.line([[-19, -6], [-19, 5]], 0.6, "#b38b1e", { line: 0 });
      d.text("1234  5678  9012", 0, 11, 6.5, WHITE, { weight: 600 }); for (const [x, c] of [[18, "#e0302c"], [26, "#f4a020"]]) d.circle(x, -8, 6, c, { line: 0 });
    }, { rot: -0.1, box: [-35, -23, 35, 23] }],
    ["cheque", 252, 172, 1, (d) => {
      d.rect(-40, -16, 80, 32, "#e8f4e0", { edge: "#8ab07a" }); d.text("CHEQUE", -22, -9, 6, "#4a7a3a"); d.rect(14, -12, 22, 8, WHITE, { edge: "#8ab07a" }); d.text("€ 500", 25, -8, 5.5, INK);
      d.line([[-34, 2], [10, 2]], 0.8, "#8ab07a", { line: 0 }); d.line([[6, 11], [36, 11]], 0.8, "#8ab07a", { line: 0 }); d.curve([[8, 9], [14, 4], [18, 10], [24, 5], [30, 9]], 1, "#2a3a6a", { line: 0 });
    }, { rot: 0.05, box: [-41, -17, 41, 17] }],
    ["contract", 314, 150, 1, (d) => {
      d.rect(-20, -28, 40, 56, WHITE, { edge: "#9a9aa4" }); d.text("§", -12, -20, 8, INK); lines(d, -14, 14, -14, 8, 4.5, "#a8a8b4");
      d.curve([[-14, 18], [-8, 12], [-4, 20], [2, 14]], 1, "#2a3a6a", { line: 0 }); d.line([[-15, 22], [3, 22]], 0.6, INK, { line: 0 }); d.circle(12, 18, 5, "#e0302c", { line: 0.6 });
      d.line([[4, 30], [20, 6]], 3, "#2a2a30"); d.poly([[4, 30], [3, 34], [6, 31]], GOLD, { line: 0.4 });
    }, { box: [-21, -29, 21, 35] }],
  ],
  groups: { currency: ["euro", "dollar", "pound"] },
};

export const SOCIETY = { court, crime, politics, throne, army, arms, worship, holy, graveyard, fable, stage, film, studio, orchestra, arena, sports, games, playground, satchel, lab, campus, checkout, bank };
