// pictboardwork.js -- BOARDS: the trades and jobs, the hospital, devices and machines (engine/pictflat.js has what a board is; engine/pictboards.js gathers them).
// People at work (each in the clothes of the job, holding its tool), what the doctor and the nurse use, ailments and
// hurts, the face close up (hair, the eye, the mouth, the ear), the body inside (organs, bones), the hand and the foot,
// the building site, the workbench and its bits, industry, the computer desk, gadgets, and an app screen's icons.
import { darker, lighter, frock } from "./pictflat.js";

const INK = "#3a3a44", SKIN = "#f4cfae", SKE = "#c99a7a", WHITE = "#fbfbf8", GOLD = "#e6b83a", SILVER = "#c9cdd4", STEEL = "#9aa1ab";
const RED = "#e0302c", NAVY = "#2c3e6b", HIVIS = "#f2e030";
const TAU = 2 * Math.PI;
const plain = (d, P) => d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#f3f1f8", { line: 0 });
const room = (wall, wallD, floor, floorD, at = 178) => (d, P) => { d.rect(0, 0, 340, 200, P.dark ? wallD : wall, { line: 0 }); d.rect(0, at, 340, 200 - at, P.dark ? floorD : floor, { line: 0 }); };
const star = (n, r0, r1, cx = 0, cy = 0, a0 = -Math.PI / 2) => Array.from({ length: 2 * n }, (_, i) => { const a = a0 + (i * Math.PI) / n, r = i % 2 ? r0 : r1; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const ring = (n, r, cx = 0, cy = 0, sx = 1) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * TAU) * r * sx, cy + Math.sin((i / n) * TAU) * r]);

// ---- A WORKER: a standing figure in the clothes of the job (drawn from the feet, 0 0, up ~105; its hands at -20 -31
//  and 20 -31 -- or the right one raised, `raise`, at 22 -98), its hat; the tool drawn after it, in its frame --------
export function worker(d, o = {}) {
  const { shirt = "#5d86cf", legs = "#4a4a58", hair = "#6b4226", sleeve = shirt, shoes = INK, dress = false, skin = SKIN } = o;
  if (dress) frock(d, legs, { hem: -8, w: 20 });
  else { d.rect(-12, -38, 10, 36, legs, { r: 3 }); d.rect(2, -38, 10, 36, legs, { r: 3 }); }
  if (o.stripes && !dress) for (const x of [-7, 7]) d.rect(x - 5, -14, 10, 3, o.stripes, { line: 0 });
  if (dress) { d.rect(-9, -10, 6, 8, skin, { line: 0.6 }); d.rect(3, -10, 6, 8, skin, { line: 0.6 }); }
  d.ell(-8, 0, 7.5, 3.5, shoes); d.ell(8, 0, 7.5, 3.5, shoes);
  if (!dress) d.rect(-14, -70, 28, 38, shirt, { r: 7 }); else d.rect(-13, -70, 26, 22, shirt, { r: 7 });
  if (o.bib) { d.rect(-10, -62, 20, 26, legs, { r: 2 }); d.line([[-10, -62], [-12, -70]], 2, legs, { line: 0 }); d.line([[10, -62], [12, -70]], 2, legs, { line: 0 }); d.rect(-12, -40, 24, 6, legs, { line: 0 }); }
  if (o.coat) { d.poly([[-15, -70], [15, -70], [16, -22], [-16, -22]], o.coat); d.line([[0, -62], [0, -22]], 1, darker(o.coat), { line: 0 }); d.poly([[-6, -70], [0, -58], [6, -70]], o.under ?? "#9fc4e8", { line: 0.6 }); }
  if (o.apron) { d.poly([[-11, -62], [11, -62], [13, -18], [-13, -18]], o.apron); d.line([[-11, -62], [-7, -72]], 1.5, o.apron, { line: 0 }); d.line([[11, -62], [7, -72]], 1.5, o.apron, { line: 0 }); }
  if (o.vest) { d.poly([[-14, -68], [-5, -68], [-3, -40], [-14, -38]], o.vest); d.poly([[14, -68], [5, -68], [3, -40], [14, -38]], o.vest); }
  if (o.stripes) d.rect(-14, -46, 28, 3, o.stripes, { line: 0 });
  if (o.tie) d.poly([[-2, -68], [2, -68], [3, -50], [0, -46], [-3, -50]], o.tie, { line: 0.6 });
  if (o.bow) { d.poly([[-6, -71], [0, -68], [-6, -65]], o.bow, { line: 0 }); d.poly([[6, -71], [0, -68], [6, -65]], o.bow, { line: 0 }); }
  const L = [[-14, -64], [-20, -34]], R = o.raise ? [[14, -64], [24, -76], [22, -94]] : [[14, -64], [20, -34]];
  d.line(L, 6, sleeve); d.line(R, 6, sleeve);
  const hc = o.gloves ?? skin;
  d.circle(-20, -31, 4, hc); if (o.raise) d.circle(22, -98, 4, hc); else d.circle(20, -31, 4, hc);
  if (o.stripes) { d.line([[-17, -50], [-18.5, -44]], 3, o.stripes, { line: 0 }); if (!o.raise) d.line([[17, -50], [18.5, -44]], 3, o.stripes, { line: 0 }); }
  d.rect(-4, -76, 8, 7, skin, { line: 0 });
  if (o.long) for (const s of [-1, 1]) d.blob([[s * 9, -98], [s * 15, -92], [s * 16, -70], [s * 10, -68], [s * 10, -86]], hair);
  d.circle(0, -88, 13, skin);
  d.blob([[-13, -90], [-10, -102], [10, -102], [13, -90], [8, -96], [-6, -96]], hair);
  if (o.mask) { d.rect(-11, -88, 22, 11, o.mask, { r: 3 }); d.circle(-4.5, -92, 1.4, INK, { line: 0 }); d.circle(4.5, -92, 1.4, INK, { line: 0 }); }
  else { d.circle(-4.5, -88, 1.4, INK, { line: 0 }); d.circle(4.5, -88, 1.4, INK, { line: 0 }); d.arc(0, -84, 4, 0.3, Math.PI - 0.3, 1.2, "#b8604a"); }
  if (o.beard) d.blob([[-11, -86], [-8, -76], [0, -72], [8, -76], [11, -86], [0, -80]], hair);
  if (o.moust) d.blob([[-6, -83], [0, -85], [6, -83], [4, -81], [-4, -81]], hair);
  if (o.glasses) { d.circle(-4.5, -88, 3.2, null, { edge: INK, line: 1.2 }); d.circle(4.5, -88, 3.2, null, { edge: INK, line: 1.2 }); }
  HATS[o.hat]?.(d, o);
}
const HATS = {
  hard: (d, o) => { d.blob([[-15, -90], [-13, -102], [0, -107], [13, -102], [15, -90]], o.hatc ?? "#f4c430"); d.line([[-18, -90], [18, -90]], 2.5, o.hatc ?? "#f4c430"); },
  miner: (d) => { d.poly([[3, -102], [30, -114], [30, -84], [3, -96]], "#fff3b0", { line: 0 }); HATS.hard(d, { hatc: "#f0f0ea" }); d.circle(0, -99, 4, "#ffe680"); },
  cap: (d, o) => { d.poly([[-13, -96], [-15, -106], [15, -106], [13, -96]], o.hatc ?? NAVY); d.ell(0, -106, 16, 3.5, o.top ?? o.hatc ?? NAVY); d.poly([[-12, -96], [12, -96], [9, -91], [-9, -91]], INK); d.circle(0, -101, 2.6, GOLD, { line: 0.6 }); },
  peak: (d, o) => { d.blob([[-13, -92], [-12, -102], [0, -105], [12, -102], [13, -92]], o.hatc); d.ell(10, -92, 10, 2.6, darker(o.hatc)); },
  fire: (d) => { d.blob([[-14, -90], [-13, -103], [0, -109], [13, -103], [14, -90]], "#d42a20"); d.ell(0, -90, 19, 4, "#b8231a"); d.poly(star(5, 2, 4.5, 0, -98), GOLD, { line: 0.6 }); },
  toque: (d) => { d.rect(-11, -104, 22, 10, WHITE); d.blob([[-14, -104], [-16, -114], [-8, -122], [0, -118], [8, -122], [16, -114], [14, -104]], WHITE); },
  nurse: (d) => { d.poly([[-11, -98], [11, -98], [9, -106], [-9, -106]], WHITE); d.rect(-1, -105, 2, 6, RED, { line: 0 }); d.rect(-3, -103, 6, 2, RED, { line: 0 }); },
  scrub: (d, o) => d.blob([[-14, -90], [-13, -101], [0, -106], [13, -101], [14, -90], [0, -94]], o.hatc ?? "#5fae8f"),
  straw: (d) => { d.ell(0, -95, 22, 4.5, "#e8c66a"); d.blob([[-11, -96], [-10, -106], [0, -109], [10, -106], [11, -96]], "#e8c66a"); d.rect(-11, -100, 22, 3, "#c0392b", { line: 0 }); },
};

// ---- THE TRADES: a row of craftsmen with their tools ----------------------------------------------------------------
const BRICK = "#b5533c";
const X7 = (i) => 27 + i * 47;
const trades = {
  bg: room("#ece6da", "#3a3748", "#cfc8bc", "#4a4658", 186),
  parts: [
    ["bricklayer", X7(0), 188, 1, (d) => {
      worker(d, { shirt: "#e8823a", legs: "#5a6478", hat: "hard" });
      d.each([[-30, -36], [-30, -43]], (x, y) => d.rect(x, y, 18, 7, BRICK)); d.line([[20, -31], [26, -38]], 2.5, "#8b5e3c"); d.poly([[24, -40], [38, -48], [34, -34]], SILVER);
    }],
    ["carpenter", X7(1), 188, 1, (d) => {
      d.rect(-36, -104, 9, 104, "#d9a96a"); d.line([[-31.5, -96], [-31.5, -10]], 0.8, "#b8864a", { line: 0 });
      worker(d, { shirt: "#c0392b", legs: "#6b5a44", hair: "#a0703a", beard: true });
      const blade = [[18, -32], [24, -36], [34, -6], [26, -2]];
      d.poly(blade, SILVER); d.inside(blade, () => { for (let t = 0; t < 1; t += 0.1) d.poly([[18 + 8 * t, -32 + 30 * t], [16 + 8 * t, -29 + 30 * t], [21 + 8 * t, -30 + 30 * t]], "#ece6da", { line: 0 }); }, { poly: true });
      d.rect(16, -38, 8, 10, "#8b5e3c", { r: 2 });
    }],
    ["electrician", X7(2), 188, 1, (d) => {
      worker(d, { shirt: "#3f6fb0", legs: "#3a4a68", hat: "hard", hatc: WHITE });
      d.poly([[2, -64], [-4, -52], [0, -52], [-3, -42], [5, -56], [1, -56], [4, -64]], HIVIS, { line: 0.6 });
      d.circle(22, -46, 8, "#fff27a", { edge: "#d8b820" }); d.rect(18, -39, 8, 7, SILVER);
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.5; d.line([[22 + Math.cos(a) * 11, -46 + Math.sin(a) * 11], [22 + Math.cos(a) * 15, -46 + Math.sin(a) * 15]], 1.4, "#f4c430", { line: 0 }); }
      for (const r of [9, 6]) d.ell(-22, -24, r, r * 0.8, null, { edge: "#e0525c", line: 2.4 });
    }],
    ["plumber", X7(3), 188, 1, (d) => {
      worker(d, { shirt: "#e0525c", legs: "#2f68b8", bib: true, hat: "peak", hatc: "#e0525c", moust: true, hair: "#3a2412" });
      d.line([[20, -31], [30, -60]], 4, "#c0392b"); d.poly([[25, -62], [36, -68], [38, -60], [32, -58]], STEEL); d.poly([[30, -54], [38, -56], [36, -50]], STEEL);
      d.rect(-34, -20, 22, 7, SILVER); d.rect(-36, -22, 5, 11, STEEL);
    }],
    ["mechanic", X7(4), 188, 1, (d) => {
      d.circle(-28, -16, 16, "#2b2b33"); d.circle(-28, -16, 8, SILVER); d.circle(-28, -16, 2.5, STEEL);
      worker(d, { shirt: "#6a7a8a", legs: "#6a7a8a", hat: "peak", hatc: "#3a5a8a" });
      d.ell(6, -50, 3, 2, "#3a3a3a", { line: 0 }); d.rect(-8, -66, 10, 6, "#e0525c", { line: 0.6 });
      d.line([[20, -31], [28, -56]], 4, STEEL); d.blob([[24, -60], [27, -66], [33, -64], [32, -58]], STEEL);
    }],
    ["blacksmith", X7(5), 188, 1, (d) => {
      worker(d, { shirt: "#8a7a6a", legs: "#3a3a3a", apron: "#7a4a2a", hair: INK, beard: true, raise: true });
      d.line([[22, -98], [22, -118]], 3.5, "#8b5e3c"); d.rect(14, -126, 18, 9, "#4a4a52");
    }],
    ["anvil", X7(5) - 6, 188, 1, (d) => {
      d.poly([[-10, 0], [10, 0], [6, -8], [-6, -8]], "#3a3a42"); d.rect(-4, -16, 8, 8, "#3a3a42", { line: 0.6 });
      d.poly([[-22, -24], [-14, -16], [16, -16], [16, -24]], "#4a4a52"); d.rect(-10, -27, 16, 3, "#ff9a3a", { line: 0 });
    }, { front: true, box: [-22, -28, 16, 0] }],
    ["miner", X7(6), 188, 1, (d) => {
      worker(d, { shirt: "#3a3a44", legs: "#2b2b33", hat: "miner", stripes: HIVIS });
      d.ell(-3, -82, 3, 1.6, "#7a7a7a", { line: 0 });
      d.line([[-20, -31], [-28, -76]], 3, "#8b5e3c"); d.curve([[-42, -66], [-30, -80], [-14, -78]], 3.5, STEEL);
    }],
  ],
};

// ---- JOBS IN TOWN: police, the fire brigade, the pilot, the postman, the waiter, the baker, the farmer --------------
const jobs = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#3a4a6e" : "#dcedf7", { line: 0 }); d.rect(0, 186, 340, 14, P.dark ? "#5a5a64" : "#c8c8d0", { line: 0 }); },
  parts: [
    ["police", X7(0), 188, 1, (d) => {
      worker(d, { shirt: "#3d5a8a", legs: NAVY, hat: "cap", hatc: NAVY, raise: true });
      d.poly(star(6, 2.4, 4.5, -7, -60), GOLD, { line: 0.6 }); d.rect(-14, -40, 28, 4, INK, { line: 0 });
      d.blob([[18, -100], [18, -110], [21, -112], [24, -110], [26, -108], [26, -98]], SKIN);
    }],
    ["firefighter", X7(1), 188, 1, (d) => {
      worker(d, { shirt: "#3a3a30", legs: "#3a3a30", hat: "fire", stripes: HIVIS, gloves: "#5a4a3a" });
      d.curve([[-20, -31], [-10, -14], [8, -10], [20, -31]], 5, "#c9b28a"); d.rect(16, -40, 8, 10, STEEL);
      for (let i = 0; i < 6; i++) d.circle(26 + i * 3.5, -44 - i * 3 + (i % 2) * 2, 2.2 + i * 0.3, "#9fd3f4", { line: 0 });
    }],
    ["pilot", X7(2), 188, 1, (d) => {
      worker(d, { shirt: NAVY, legs: NAVY, hat: "cap", hatc: NAVY, top: WHITE });
      d.poly([[-6, -70], [0, -58], [6, -70]], WHITE, { line: 0 }); d.poly([[-2, -68], [2, -68], [3, -52], [0, -48], [-3, -52]], INK, { line: 0 });
      for (const s of [-1, 1]) d.line([[s * 18, -38], [s * 21, -37]], 2, GOLD, { line: 0 });
      d.poly([[-6, -62], [-14, -64], [-14, -60]], GOLD, { line: 0 });
      d.g.save(); d.g.translate(10, -146); d.blob([[-22, 0], [-18, -3], [18, -3], [24, 0], [18, 3], [-18, 3]], WHITE); d.poly([[-4, -2], [6, -14], [10, -14], [6, -2]], "#c9d6e6"); d.poly([[-4, 2], [6, 14], [10, 14], [6, 2]], "#c9d6e6"); d.poly([[-22, 0], [-26, -9], [-20, -9], [-16, -2]], "#e0525c"); d.g.restore();
    }, { box: [-20, -165, 40, 0] }],
    ["postman", X7(3), 188, 1, (d) => {
      worker(d, { shirt: "#f4c430", legs: "#2f4a8a", hat: "peak", hatc: "#2f4a8a" });
      d.line([[-12, -68], [14, -36]], 2.5, "#3a2a1a"); d.rect(4, -42, 26, 22, "#3a2a1a", { r: 3 }); d.rect(8, -50, 18, 12, WHITE); d.poly([[8, -50], [17, -44], [26, -50]], null, { edge: "#9a9aa4" });
    }],
    ["waiter", X7(4), 188, 1, (d) => {
      worker(d, { shirt: WHITE, legs: INK, vest: INK, bow: INK, raise: true, hair: INK });
      d.ell(22, -102, 15, 2.5, SILVER); d.rect(12, -116, 8, 14, "#bfe3f7", { line: 0.8 }); d.rect(12, -110, 8, 8, "#c0392b", { line: 0 }); d.line([[28, -104], [28, -116]], 1, "#9a9aa4", { line: 0 }); d.poly([[23, -122], [33, -122], [28, -114]], "#f4d27a", { line: 0.6 });
      d.rect(-24, -50, 8, 18, WHITE, { r: 2 });
    }],
    ["baker", X7(5), 188, 1, (d) => {
      worker(d, { shirt: WHITE, legs: "#d8d4cc", apron: "#efe6d4", hat: "toque" });
      d.ell(-24, -30, 12, 6, "#c98a3a", { rot: -0.4 }); for (const x of [-30, -24, -18]) d.line([[x - 2, -33], [x + 2, -27]], 1, "#9a5a1a", { line: 0 });
      d.g.save(); d.g.translate(26, -40); d.curve([[-8, 6], [-12, -6], [-4, -12], [3, -4], [6, 6]], 3.6, "#a8602a"); d.curve([[8, 6], [12, -6], [4, -12], [-3, -4], [-6, 6]], 3.6, "#a8602a"); d.g.restore();
    }],
    ["farmer", X7(6), 188, 1, (d) => {
      worker(d, { shirt: "#4caf50", legs: "#3d6fb0", bib: true, hat: "straw", shoes: "#3a5a2a" });
      d.line([[20, -31], [22, -120]], 2.5, "#b5713a"); d.line([[14, -120], [30, -120]], 2, STEEL); for (const x of [14, 22, 30]) d.line([[x, -120], [x, -138]], 1.8, STEEL);
    }],
  ],
};

// ---- CARERS: the nurse, the surgeon, the dentist, the vet, the pharmacist, the paramedic, the midwife ---------------
const carers = {
  bg: room("#e4f0ee", "#33454a", "#cfd8d6", "#45504e", 186),
  parts: [
    ["nurse", X7(0), 188, 1, (d) => {
      worker(d, { shirt: "#7fb7e0", legs: "#7fb7e0", dress: true, hat: "nurse", long: true, hair: "#a0522d" });
      d.rect(-30, -50, 14, 18, "#a9784b", { r: 1 }); d.rect(-28, -46, 10, 13, WHITE, { line: 0 }); for (const y of [-43, -40, -37]) d.line([[-27, y], [-20, y]], 0.8, "#9a9aa4", { line: 0 });
      d.rect(-1, -66, 2, 8, RED, { line: 0 }); d.rect(-4, -63, 8, 2, RED, { line: 0 });
    }],
    ["surgeon", X7(1), 188, 1, (d) => {
      worker(d, { shirt: "#5fae8f", legs: "#5fae8f", hat: "scrub", mask: "#d9eef0", raise: true, gloves: "#a8d8f0" });
      d.poly([[21, -100], [23, -100], [23, -112], [22, -118], [21, -112]], STEEL); d.rect(20.5, -104, 3, 4, "#7a8a9a", { line: 0 });
    }],
    ["dentist", X7(2), 188, 1, (d) => {
      worker(d, { shirt: "#7fb7e0", legs: "#e8eef4", coat: WHITE, hair: INK, glasses: true });
      d.blob([[-32, -54], [-27, -60], [-21, -56], [-15, -60], [-10, -54], [-12, -42], [-15, -30], [-18, -40], [-24, -40], [-27, -30], [-30, -42]], WHITE, { edge: "#9aa8b5" });
      d.line([[20, -31], [24, -52]], 1.5, STEEL); d.circle(25, -55, 3.5, "#d8ecf8", { edge: STEEL });
    }],
    ["vet", X7(3), 188, 1, (d) => {
      worker(d, { shirt: "#3a9a8a", legs: "#3a5a6a", hair: "#c48a3a", long: true });
      d.curve([[-8, -70], [-6, -56], [0, -52], [6, -56], [8, -70]], 1.5, INK); d.circle(0, -50, 2.5, SILVER);
      d.g.save(); d.g.translate(28, 0); d.ell(2, -12, 11, 8, "#c48a4a"); d.circle(-8, -24, 7.5, "#c48a4a"); d.ell(-12, -21, 3.5, 6, "#8b5a2b", { rot: 0.4 }); d.circle(-9, -26, 1.2, INK, { line: 0 }); d.ell(-15, -23, 2, 1.5, INK, { line: 0 }); d.curve([[12, -14], [16, -20], [18, -26]], 2.5, "#c48a4a"); d.rect(-6, -6, 4, 6, "#c48a4a"); d.rect(4, -6, 4, 6, "#c48a4a"); d.g.restore();
    }, { box: [-20, -100, 46, 0] }],
    ["pharmacist", X7(4), 188, 1, (d) => {
      worker(d, { shirt: "#e0a0b8", legs: "#4a4a58", coat: WHITE, under: "#e0a0b8", hair: "#3a2412", long: true });
      d.rect(14, -46, 12, 16, "#e8a03a", { r: 2 }); d.rect(14, -50, 12, 5, WHITE, { r: 1 }); d.rect(16, -42, 8, 6, WHITE, { line: 0 });
      d.rect(-34, -40, 18, 12, WHITE); d.rect(-34, -40, 18, 3, "#3f9f5f", { line: 0 }); d.rect(-26, -36, 2, 7, RED, { line: 0 }); d.rect(-28.5, -33.5, 7, 2, RED, { line: 0 });
      d.text("A", -7, -54, 10, RED, { weight: 900 });
    }],
    ["paramedic", X7(5), 188, 1, (d) => {
      worker(d, { shirt: "#e8502c", legs: "#2c3e6b", stripes: HIVIS, hair: "#6b4226" });
      d.rect(-36, -36, 22, 18, "#e0302c", { r: 3 }); d.line([[-30, -36], [-30, -40], [-20, -40], [-20, -36]], 2, INK, { line: 0 }); d.rect(-26.5, -33, 3, 12, WHITE, { line: 0 }); d.rect(-31, -28.5, 12, 3, WHITE, { line: 0 });
    }],
    ["midwife", X7(6), 188, 1, (d) => {
      worker(d, { shirt: "#d98ab8", legs: "#d98ab8", dress: true, hair: "#f4c430", long: true });
      d.ell(0, -44, 16, 9, "#fff4d0", { rot: -0.3 }); d.circle(-11, -48, 7, SKIN); d.circle(-13, -49, 0.9, INK, { line: 0 }); d.blob([[-17, -52], [-13, -56], [-7, -54], [-9, -52]], "#fff4d0");
      d.line([[-14, -62], [-16, -40], [8, -38]], 6, "#d98ab8"); d.circle(10, -38, 4, SKIN);
    }],
  ],
};

// ---- PROFESSIONALS: the boss, the architect, the photographer, the reporter, the programmer, the barber, the cobbler
const pros = {
  bg: room("#efe9f6", "#2e2a3e", "#d9cfe6", "#3e384e", 186),
  parts: [
    ["boss", X7(0), 188, 1, (d) => {
      worker(d, { shirt: "#3a3f4e", legs: "#3a3f4e", coat: "#3a3f4e", under: WHITE, hair: "#8a8a8a" });
      d.poly([[-2, -68], [2, -68], [3, -52], [0, -48], [-3, -52]], "#c0392b", { line: 0.6 });
      d.rect(-36, -30, 24, 18, "#6b4226", { r: 2 }); d.rect(-28, -34, 8, 5, null, { edge: "#4a2e1a", line: 1.5 }); d.rect(-36, -24, 24, 1.5, "#4a2e1a", { line: 0 });
    }],
    ["architect", X7(1), 188, 1, (d) => {
      worker(d, { shirt: "#3a3a44", legs: "#5a5a64", hair: INK, glasses: true });
      d.line([[-30, -48], [-12, -20]], 7, "#7fa8d8"); d.ell(-30, -48, 3.5, 3.5, "#c8dcf0");
      d.g.save(); d.g.translate(8, -62); d.g.rotate(0.1); d.rect(0, 0, 30, 22, "#2f5aa8"); d.rect(4, 4, 12, 10, null, { edge: "#e8f0ff", line: 1 }); d.line([[16, 9], [26, 9], [26, 18], [4, 18]], 1, "#e8f0ff", { line: 0 }); d.g.restore();
    }],
    ["photographer", X7(2), 188, 1, (d) => {
      worker(d, { shirt: "#5a7a4a", legs: "#4a4a58", hair: "#a0522d" });
      d.line([[-14, -64], [-12, -86]], 6, "#5a7a4a"); d.line([[14, -64], [14, -86]], 6, "#5a7a4a");
      d.rect(-12, -98, 26, 17, "#2b2b33", { r: 2 }); d.circle(3, -89, 7, "#4a5a70", { edge: "#1a1a20" }); d.circle(3, -89, 3.5, "#8ab0d8", { line: 0 }); d.rect(-10, -102, 8, 4, "#2b2b33");
      for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.35; d.line([[-6 + Math.cos(a) * 9, -102 + Math.sin(a) * 9], [-6 + Math.cos(a) * 15, -102 + Math.sin(a) * 15]], 1.5, "#f4c430", { line: 0 }); }
    }, { box: [-24, -120, 24, 0] }],
    ["reporter", X7(3), 188, 1, (d) => {
      worker(d, { shirt: "#c0392b", legs: "#3a3a44", hair: "#3a2412", long: true, coat: "#c0392b", under: WHITE });
      d.line([[20, -31], [14, -66]], 4, INK); d.circle(13, -70, 5.5, "#4a4a52"); d.rect(10, -60, 9, 7, "#3f7fd8", { line: 0.6 });
      d.rect(-32, -40, 12, 15, "#f4f1e8"); for (const y of [-36, -32, -28]) d.line([[-30, y], [-22, y]], 0.8, "#9a9aa4", { line: 0 });
    }],
    ["programmer", X7(4), 188, 1, (d) => {
      worker(d, { shirt: "#5a5a6e", legs: "#3d6fb0", hair: "#3a2412", glasses: true });
      d.rect(-22, -60, 44, 28, "#2b2b33", { r: 2 }); d.rect(-19, -57, 38, 22, "#14202a", { line: 0 });
      d.each([[-16, -53], [-12, -49], [-12, -45], [-16, -41]], (x, y, i) => d.rect(x, y, [14, 20, 10, 16][i], 2, ["#5cd65c", "#e8c64a", "#5cd65c", "#7fc4f4"][i], { line: 0 }));
      d.rect(-24, -32, 48, 4, "#5a5a64");
    }],
    ["barber", X7(5), 188, 1, (d) => {
      worker(d, { shirt: WHITE, legs: INK, apron: INK, hair: INK, moust: true });
      d.g.save(); d.g.translate(22, -40); d.poly([[-1, 0], [-4, -16], [-1.5, -16], [1.5, 0]], STEEL); d.poly([[1, 0], [4, -16], [1.5, -16], [-1.5, 0]], SILVER); d.circle(-3, 5, 3.4, null, { edge: RED, line: 2 }); d.circle(3, 5, 3.4, null, { edge: RED, line: 2 }); d.g.restore();
      d.rect(-28, -42, 5, 20, "#3a3a44"); d.inside([[-28, -42], [-18, -42], [-18, -22], [-28, -22]], () => { for (let y = -41; y < -22; y += 2) d.line([[-23, y], [-18, y]], 0.9, "#3a3a44", { line: 0 }); }, { poly: true });
    }],
    ["shoemaker", X7(6), 188, 1, (d) => {
      worker(d, { shirt: "#c8a070", legs: "#5a4a3a", apron: "#7a4a2a", hair: "#bdbdbd", glasses: true });
      d.blob([[-38, -30], [-36, -42], [-26, -42], [-24, -34], [-12, -30], [-10, -24], [-38, -24]], "#7a3a1a"); d.rect(-39, -24, 30, 3, INK, { line: 0 });
      d.line([[20, -31], [26, -50]], 2.5, "#8b5e3c"); d.rect(20, -56, 14, 6, "#5a5a64", { r: 1 });
    }],
  ],
};

// ---- THE CLINIC: an X-ray on the wall, a stretcher, crutches, a patient in a wheelchair (his leg in plaster), the
//  ambulance at the door -------------------------------------------------------------------------------------------
const clinic = {
  bg(d, P) {
    d.rect(0, 0, 230, 200, P.dark ? "#33454a" : "#e4f0ee", { line: 0 }); d.rect(0, 178, 230, 22, P.dark ? "#45504e" : "#cfd8d6", { line: 0 });
    d.rect(230, 0, 110, 200, P.dark ? "#3a4a6e" : "#d7ecf8", { line: 0 }); d.rect(230, 178, 110, 22, P.dark ? "#5a5a64" : "#b8b8c0", { line: 0 }); d.rect(226, 0, 6, 178, "#9aa8a6");
    d.rect(0, 120, 230, 3, P.dark ? "#4a5e62" : "#c4dcd8", { line: 0 });
  },
  parts: [
    ["xray", 56, 52, 1, (d) => {
      d.rect(-36, -36, 72, 72, "#8a9496", { r: 3 }); d.rect(-31, -31, 62, 62, "#1c2430", { line: 0 });
      d.line([[-4, -28], [-2, -4]], 7, "#e8eef4", { line: 0 }); d.ell(-2, -2, 7, 5, "#e8eef4", { line: 0 }); d.ell(0, 2, 6, 3.5, "#e8eef4", { line: 0 });
      d.line([[-1, 6], [1, 13]], 6, "#e8eef4", { line: 0 }); d.line([[3, 18], [5, 28]], 6, "#e8eef4", { line: 0 }); d.line([[6, 6], [9, 28]], 2.5, "#c8d2dc", { line: 0 });
      d.line([[-5, 13], [0, 16], [-3, 18], [7, 17]], 1.4, "#ff5a4a", { line: 0 });
    }, { go: [0, 0], box: [-36, -36, 36, 36] }],
    ["stretcher", 58, 178, 1, (d) => {
      for (const x of [-38, 38]) { d.line([[x, -6], [x, -24]], 2.5, STEEL); d.circle(x, -3, 3.5, INK); }
      d.line([[-50, -24], [50, -24]], 3, STEEL); d.rect(-46, -32, 92, 8, "#e86a3a", { r: 3 }); d.rect(-42, -38, 22, 7, WHITE, { r: 3 });
    }, { box: [-50, -40, 50, 0] }],
    ["wheelchair", 160, 178, 1, (d) => {
      d.circle(-30, -5, 5, INK); d.line([[-30, -10], [-24, -30]], 2, STEEL); d.line([[-24, -30], [12, -30], [16, -66], [24, -70]], 3, STEEL); d.rect(-24, -34, 36, 5, "#3a3a44", { r: 1 });
      d.line([[-12, -32], [-24, -6], [-34, -6]], 2.6, SKIN); d.ell(-38, -5, 6, 3, INK);
      d.line([[-4, -38], [-22, -36]], 9, "#3f7fd8"); d.rect(-2, -74, 16, 40, "#5cb85c", { r: 6 }); d.line([[2, -66], [-14, -50]], 5.5, "#5cb85c"); d.circle(-16, -48, 4, SKIN);
      d.circle(4, -86, 12, SKIN); d.blob([[-6, -88], [0, -100], [14, -98], [17, -86], [11, -90]], "#6b4226"); d.circle(-2, -87, 1.4, INK, { line: 0 });
      d.circle(4, -22, 22, null, { edge: INK, line: 3.5 }); d.circle(4, -22, 18, null, { edge: SILVER, line: 1.5 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI; d.line([[4 + Math.cos(a) * 18, -22 + Math.sin(a) * 18], [4 - Math.cos(a) * 18, -22 - Math.sin(a) * 18]], 0.8, STEEL, { line: 0 }); } d.circle(4, -22, 3, STEEL);
    }, { box: [-44, -100, 28, 0] }],
    ["cast", 160, 178, 1, (d) => { d.line([[-18, -37], [-50, -42]], 11, WHITE, { edge: "#b8c0c8" }); d.ell(-56, -43, 4, 5, SKIN, { edge: SKE }); for (const x of [-26, -34, -42]) d.line([[x, -42], [x - 1, -32]], 0.8, "#c8d0d8", { line: 0 }); }, { front: true, box: [-60, -50, -14, -30] }],
    ["crutches", 206, 178, 1, (d) => { for (const dx of [0, 7]) { d.line([[dx, 0], [dx + 4, -78]], 3, SILVER); d.line([[dx + 4, -78], [dx + 8, -96]], 3, SILVER); d.rect(dx - 1, -62, 9, 4, "#3a3a44", { r: 2 }); d.rect(dx + 2, -100, 12, 5, "#3a3a44", { r: 2 }); d.ell(dx, 0, 3, 2, INK); } }, { box: [-6, -104, 22, 2] }],
    ["ambulance", 232, 178, 1, (d) => {
      d.poly([[2, -14], [2, -46], [14, -62], [30, -62], [30, -14]], WHITE); d.rect(30, -76, 76, 62, WHITE, { r: 3 }); d.poly([[6, -46], [16, -58], [28, -58], [28, -46]], "#9fd0f0");
      d.rect(2, -34, 104, 8, RED, { line: 0 }); d.rect(60, -66, 8, 24, RED, { line: 0 }); d.rect(52, -58, 24, 8, RED, { line: 0 });
      d.rect(44, -82, 18, 6, "#3f7fd8", { r: 2 }); d.rect(84, -82, 6, 6, "#3f7fd8", { r: 2 }); d.rect(-1, -20, 6, 6, "#f4c430", { line: 0.6 });
      for (const x of [22, 88]) { d.circle(x, -12, 11, INK); d.circle(x, -12, 5, SILVER); }
    }, { box: [0, -84, 108, 0] }],
  ],
};

// ---- FIRST AID: what the doctor and the nurse use, laid on a cloth ---------------------------------------------------
const firstaid = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#e8eef4", { line: 0 }); d.rect(8, 8, 324, 184, P.dark ? "#2e4a58" : "#cfe6ef", { r: 10 }); },
  parts: [
    ["stethoscope", 44, 58, 1, (d) => {
      d.curve([[-16, -34], [-18, -18], [-6, 2], [0, 6]], 2.4, INK); d.curve([[16, -34], [18, -18], [6, 2], [0, 6]], 2.4, INK);
      d.circle(-16, -36, 2.6, SILVER); d.circle(16, -36, 2.6, SILVER); d.curve([[0, 6], [0, 22], [12, 34], [26, 26]], 3, INK); d.circle(28, 24, 8, SILVER, { edge: STEEL }); d.circle(28, 24, 4.5, "#e8ecf0", { line: 0 });
    }, { box: [-20, -40, 36, 34] }],
    ["syringe", 128, 52, 1, (d) => {
      d.rect(-26, -6, 40, 12, "#f4fbff", { edge: STEEL }); d.rect(-14, -4, 26, 8, "#9fd0f0", { line: 0 }); for (let x = -22; x < 12; x += 5) d.line([[x, -6], [x, -2]], 0.7, STEEL, { line: 0 });
      d.rect(-40, -2, 16, 4, SILVER); d.rect(-42, -8, 3, 16, SILVER); d.rect(-28, -9, 3, 18, SILVER); d.rect(14, -2.5, 6, 5, SILVER); d.line([[20, 0], [40, 0]], 1, STEEL, { line: 0 });
    }, { box: [-42, -10, 40, 10] }],
    ["vial", 196, 56, 1, (d) => { d.rect(-9, -16, 18, 30, "#eef8ff", { r: 3, edge: STEEL }); d.rect(-8, -2, 16, 15, "#f4c430", { line: 0, r: 2 }); d.rect(-9, -2, 18, 8, WHITE, { line: 0.6 }); d.rect(-6, -22, 12, 7, "#e0525c", { r: 2 }); d.rect(-7, -16, 14, 3, SILVER, { line: 0.6 }); }],
    ["thermometer", 250, 54, 1, (d) => { d.g.rotate(-0.5); d.rect(-32, -4, 56, 8, "#f4fbff", { r: 4, edge: STEEL }); d.line([[-24, 0], [8, 0]], 2.5, RED, { line: 0 }); d.circle(-28, 0, 5, RED); for (let x = -16; x < 22; x += 5) d.line([[x, -4], [x, -1.5]], 0.7, INK, { line: 0 }); }, { box: [-30, -24, 26, 20] }],
    ["scalpel", 300, 66, 1, (d) => { d.g.rotate(-0.9); d.rect(-26, -3, 30, 6, SILVER, { r: 1 }); for (let x = -22; x < 0; x += 4) d.line([[x, -2], [x, 2]], 0.7, STEEL, { line: 0 }); d.blob([[4, -3], [18, -6], [24, -2], [16, 3], [4, 3]], "#e8ecf0", { edge: STEEL }); }, { box: [-20, -24, 20, 22] }],
    ["tweezers", 308, 140, 1, (d) => { d.g.rotate(0.3); d.poly([[-2, -30], [2, -30], [-1, 26], [-4, 26]], SILVER); d.poly([[-2, -30], [2, -30], [6, 26], [3, 26]], STEEL); }, { box: [-12, -32, 12, 30] }],
    ["plaster", 46, 150, 1, (d) => { d.g.rotate(-0.2); d.rect(-34, -10, 68, 20, "#e8b88a", { r: 10 }); d.rect(-11, -8, 22, 16, "#f8f0e8", { r: 2, line: 0.6 }); d.each([[-26, -4], [-26, 4], [-20, 0], [20, 0], [26, -4], [26, 4]], (x, y) => d.circle(x, y, 1, "#c89868", { line: 0 })); }, { box: [-34, -14, 34, 14] }],
    ["bandage", 118, 150, 1, (d) => { d.curve([[6, 12], [24, 18], [40, 10], [44, 22]], 12, "#fdfcf6", { edge: "#c8c4b4" }); d.ell(0, 0, 16, 18, "#fdfcf6", { edge: "#c8c4b4" }); d.ell(0, 0, 6, 7, "#d8d4c4"); for (const r of [10, 13]) d.ell(0, 0, r, r * 1.12, null, { edge: "#e4e0d0", line: 0.8 }); }, { box: [-16, -18, 48, 26] }],
    ["ointment", 182, 150, 1, (d) => { d.g.rotate(-0.15); d.poly([[-28, -9], [14, -10], [16, 10], [-28, 9], [-32, 6], [-32, -6]], "#f4f4f8"); d.rect(-24, -7, 30, 14, "#3f9fd8", { line: 0 }); d.rect(16, -5, 7, 10, SILVER); d.rect(23, -4, 6, 8, "#e0525c", { r: 1 }); d.line([[-34, -8], [-34, 8]], 2, "#d8d8e0", { line: 0 }); }, { box: [-34, -12, 30, 12] }],
    ["mask", 250, 150, 1, (d) => { d.curve([[-26, -6], [-38, -2], [-26, 12]], 1.4, WHITE); d.curve([[26, -6], [38, -2], [26, 12]], 1.4, WHITE); d.blob([[-26, -12], [0, -16], [26, -12], [26, 14], [0, 20], [-26, 14]], "#a8d8f0"); for (const y of [-6, 2, 10]) d.curve([[-24, y], [0, y + 2], [24, y]], 1, "#88b8d8", { line: 0 }); d.line([[-10, -14], [10, -14]], 1.5, SILVER, { line: 0 }); }, { box: [-38, -18, 38, 22] }],
  ],
};

// ---- AILMENTS: heads that cough, sneeze, run, ache; and the germs -------------------------------------------------
function bust(d, o = {}) {
  const sk = o.skin ?? SKIN;
  d.blob([[-24, 46], [-22, 30], [-10, 24], [10, 24], [22, 30], [24, 46]], o.shirt ?? "#8e9fc4");
  d.rect(-5, 14, 10, 12, sk, { line: 0 }); d.circle(0, 0, 20, sk, { edge: SKE });
  if (!o.nohair) d.blob([[-20, -2], [-16, -18], [0, -23], [16, -18], [20, -2], [12, -12], [-10, -12]], o.hair ?? "#6b4226");
  const e = o.eyes ?? "open";
  if (e === "open") { d.circle(-7, 0, 1.8, INK, { line: 0 }); d.circle(7, 0, 1.8, INK, { line: 0 }); }
  if (e === "shut") { d.line([[-10, -1], [-7, 2], [-4, -1]], 1.4, INK, { line: 0 }); d.line([[4, -1], [7, 2], [10, -1]], 1.4, INK, { line: 0 }); }
  if (e === "squeeze") { d.line([[-10, -2], [-5, 0], [-10, 2]], 1.4, INK, { line: 0 }); d.line([[10, -2], [5, 0], [10, 2]], 1.4, INK, { line: 0 }); }
  if (e === "spiral") for (const s of [-7, 7]) d.line(Array.from({ length: 14 }, (_, i) => { const a = i * 0.9, r = 0.4 + i * 0.3; return [s + Math.cos(a) * r, Math.sin(a) * r]; }), 1, INK, { line: 0 });
  if (e === "droop") { d.line([[-10, 0], [-4, 1]], 1.4, INK, { line: 0 }); d.line([[4, 1], [10, 0]], 1.4, INK, { line: 0 }); d.circle(-7, 2, 1.4, INK, { line: 0 }); d.circle(7, 2, 1.4, INK, { line: 0 }); }
  const m = o.mouth ?? "flat";
  if (m === "flat") d.line([[-4, 11], [4, 11]], 1.3, "#a0504a", { line: 0 });
  if (m === "frown") d.arc(0, 15, 4.5, Math.PI + 0.5, TAU - 0.5, 1.3, "#a0504a");
  if (m === "wave") d.line([[-6, 11], [-3, 9], [0, 11], [3, 9], [6, 11]], 1.2, "#a0504a", { line: 0 });
  if (m === "open") d.ell(0, 11, 4, 3, "#7a2a2a");
}
const C5 = (i) => 36 + (i % 5) * 67, R2 = (i) => (i < 5 ? 46 : 142);
const ills = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#f3f1f8", { line: 0 }); d.line([[0, 98], [340, 98]], 1, P.dark ? "#3a384a" : "#dcd8e6", { line: 0 }); },
  parts: [
    ["cough", C5(0), R2(0), 1, (d) => { bust(d, { eyes: "squeeze", mouth: "open" }); d.circle(-2, 14, 5, SKIN, { edge: SKE }); for (const [x, y, r] of [[18, 8, 3], [24, 12, 4], [30, 6, 3.5]]) d.circle(x, y, r, "#dfe4ea", { edge: "#aab4c0" }); d.line([[16, 16], [24, 20]], 1.2, "#aab4c0", { line: 0 }); }, { box: [-24, -24, 34, 46] }],
    ["sneeze", C5(1), R2(1), 1, (d) => { bust(d, { eyes: "squeeze", mouth: "open", hair: "#a0703a" }); for (let i = 0; i < 14; i++) { const a = -0.5 + (i % 5) * 0.22, r = 18 + (i * 7) % 16; d.circle(4 + Math.cos(a) * r, 6 + Math.sin(a) * r, 1.2 + (i % 3) * 0.5, "#7fc4ee", { line: 0 }); } }, { box: [-24, -24, 34, 46] }],
    ["runnynose", C5(2), R2(2), 1, (d) => { bust(d, { eyes: "droop", mouth: "frown", hair: "#3a2412", shirt: "#c8a0d8" }); d.ell(0, 5, 3.4, 3, "#f08080", { line: 0 }); d.blob([[1, 8], [3, 10], [3, 15], [1, 16], [0, 12]], "#9fd8f0", { line: 0.6 }); d.blob([[-22, 14], [-14, 10], [-8, 18], [-14, 28], [-24, 24]], WHITE, { edge: "#c8c8d0" }); }],
    ["sorethroat", C5(3), R2(3), 1, (d) => { bust(d, { eyes: "droop", mouth: "frown", hair: "#c48a3a", shirt: "#5cb85c" }); d.rect(-11, 20, 22, 8, "#d9534f", { r: 3 }); d.rect(4, 24, 6, 16, "#d9534f", { r: 2 }); for (const s of [-1, 1]) d.line([[s * 14, 14], [s * 19, 12], [s * 17, 18], [s * 22, 17]], 1.6, RED, { line: 0 }); }],
    ["toothache", C5(4), R2(4), 1, (d) => { bust(d, { eyes: "squeeze", mouth: "wave", hair: "#6b4226", shirt: "#e8a03a" }); d.circle(14, 8, 9, SKIN, { edge: SKE }); d.blob([[-21, 6], [-18, 20], [0, 24], [18, 20], [24, 6], [16, -16], [0, -22], [-16, -16]], null, { edge: WHITE, line: 3 }); d.blob([[-4, -24], [-10, -30], [-2, -28]], WHITE); d.blob([[4, -24], [10, -30], [2, -28]], WHITE); }],
    ["rash", C5(5), R2(5), 1, (d) => { bust(d, { eyes: "open", mouth: "frown", hair: "#f4c430", shirt: "#3f7fd8" }); d.each([[-12, 6], [-8, 10], [-14, -4], [10, 8], [13, 2], [6, 13], [-4, -8], [8, -6], [0, 4], [-6, 14], [16, -2]], (x, y) => d.circle(x, y, 1.6, "#e04848", { line: 0 })); }],
    ["dizzy", C5(6), R2(6), 1, (d) => { bust(d, { eyes: "spiral", mouth: "wave", hair: INK, shirt: "#e0525c" }); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; d.poly(star(5, 1.8, 4, Math.cos(a) * 24, -26 + Math.sin(a) * 5), "#f4c430", { line: 0.6 }); } d.ell(0, -26, 24, 5, null, { edge: "#c8b0e0", line: 0.8 }); }],
    ["vomit", C5(7), R2(7), 1, (d) => { bust(d, { eyes: "squeeze", mouth: "open", skin: "#cfe0a8", hair: "#8a6a4a", shirt: "#8e9fc4" }); d.blob([[-4, 12], [4, 12], [10, 30], [14, 44], [4, 46], [-2, 32]], "#a8c040", { edge: "#7a9020" }); }],
    ["virus", C5(8), R2(8) + 8, 0.85, (d) => { for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; d.line([[Math.cos(a) * 16, Math.sin(a) * 16], [Math.cos(a) * 26, Math.sin(a) * 26]], 2, "#c0392b"); d.circle(Math.cos(a) * 27, Math.sin(a) * 27, 3, "#e0525c"); } d.circle(0, 0, 18, "#e0525c"); d.each([[-6, -5], [6, 2], [-2, 8], [5, -8]], (x, y) => d.circle(x, y, 2.5, "#c0392b", { line: 0 })); }, { box: [-30, -30, 30, 30] }],
    ["bacterium", C5(9) - 4, R2(9) + 8, 0.8, (d) => { d.g.rotate(-0.4); for (const s of [-1, 1]) for (const dy of [-4, 4]) d.curve([[s * 22, dy], [s * 28, dy - 4], [s * 32, dy + 3], [s * 36, dy - 2]], 1.2, "#4a9a3a"); d.rect(-24, -10, 48, 20, "#8ad06a", { r: 10 }); d.each([[-12, -2], [-2, 3], [8, -3], [14, 3]], (x, y) => d.circle(x, y, 2, "#4a9a3a", { line: 0 })); }, { box: [-34, -20, 34, 20] }],
  ],
};

// ---- HURTS: a forearm, ten times: cut, bruised, blistered, burnt, scarred, swollen, splinter, stung, stitched, scabbed
const arm = (d) => { d.rect(-28, -13, 56, 26, SKIN, { r: 12, edge: SKE }); };
const hurts = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#f3f1f8", { line: 0 }); for (let i = 0; i < 10; i++) d.rect(C5(i) - 32, R2(i) - 38, 64, 76, P.dark ? "#34324a" : "#ebe8f2", { r: 8, line: 0 }); },
  parts: [
    ["wound", C5(0), R2(0), 1, (d) => { arm(d); d.line([[-14, -4], [12, 2]], 3, "#b81c1c"); d.blob([[0, 0], [3, 6], [1, 12], [-1, 6]], "#d42020", { line: 0 }); d.blob([[0, 16], [3, 22], [0, 26], [-3, 22]], "#d42020", { line: 0 }); }, { box: [-28, -16, 28, 28] }],
    ["bruise", C5(1), R2(1), 1, (d) => { arm(d); d.blob([[-12, -6], [0, -10], [12, -4], [10, 6], [-2, 9], [-12, 4]], "#7a5aa8", { line: 0 }); d.blob([[-6, -3], [4, -5], [6, 3], [-4, 4]], "#5a3a88", { line: 0 }); }],
    ["blister", C5(2), R2(2), 1, (d) => { arm(d); d.ell(0, -6, 10, 8, "#fbeee0", { edge: "#e0a0a0" }); d.ell(-3, -9, 3, 2, WHITE, { line: 0 }); d.ell(0, 1, 13, 3, "#f0a0a0", { line: 0 }); }],
    ["burn", C5(3), R2(3), 1, (d) => { arm(d); d.blob([[-16, -6], [-4, -10], [14, -6], [16, 4], [0, 8], [-14, 6]], "#e8604a", { line: 0 }); d.blob([[-8, -3], [6, -4], [8, 2], [-6, 3]], "#c83a2a", { line: 0 }); for (const x of [-10, 0, 10]) d.curve([[x, -16], [x + 3, -21], [x - 2, -26], [x + 1, -31]], 1.4, "#f08a3a", { line: 0 }); }, { box: [-28, -32, 28, 14] }],
    ["scar", C5(4), R2(4), 1, (d) => { arm(d); d.line([[-16, 2], [16, -4]], 2.4, "#e0a8a0", { line: 0 }); for (let x = -12; x <= 12; x += 6) d.line([[x - 1, -6 - x * 0.18], [x + 1, 4 - x * 0.18]], 1, "#e0a8a0", { line: 0 }); }],
    ["swelling", C5(5), R2(5), 1, (d) => { arm(d); d.ell(0, -12, 14, 10, "#f2b8a0", { edge: SKE }); d.ell(-3, -15, 4, 2.4, "#f8d8c8", { line: 0 }); }, { box: [-28, -24, 28, 14] }],
    ["splinter", C5(6), R2(6), 1, (d) => { arm(d); d.circle(4, 2, 4, "#f0a0a0", { line: 0 }); d.poly([[4, 2], [-14, -16], [-12, -18]], "#a0703a"); }, { box: [-28, -20, 28, 14] }],
    ["sting", C5(7), R2(7), 1, (d) => { arm(d); d.circle(-4, 2, 5, "#f08a8a", { line: 0 }); d.circle(-4, 2, 1.5, "#c03030", { line: 0 }); d.g.save(); d.g.translate(14, -22); d.ell(-5, -6, 5, 3.5, "#e8f4ff", { edge: "#9ab", rot: -0.5 }); d.ell(0, 0, 8, 5.5, "#f4c430"); d.inside(ring(12, 5.5, 0, 0, 8 / 5.5), () => { for (const x of [-3, 2]) d.rect(x, -6, 2.5, 12, INK, { line: 0 }); }, { poly: true }); d.circle(-8, 1, 3.4, INK); d.poly([[8, 0], [12, 1], [8, 2]], INK, { line: 0 }); d.g.restore(); }, { box: [-28, -34, 28, 14] }],
    ["stitches", C5(8), R2(8), 1, (d) => { arm(d); d.line([[-16, 0], [16, -2]], 1.6, "#c04848", { line: 0 }); for (let x = -12; x <= 12; x += 6) { d.line([[x - 2, -5], [x + 2, 3]], 1.3, INK, { line: 0 }); d.line([[x + 2, -5], [x - 2, 3]], 1.3, INK, { line: 0 }); } }],
    ["scab", C5(9), R2(9), 1, (d) => { arm(d); d.ell(0, 0, 16, 10, "#f0b0a0", { line: 0 }); d.blob([[-10, -4], [-2, -7], [10, -3], [8, 5], [-4, 6], [-11, 3]], "#8a3a22", { edge: "#5a2212" }); d.circle(-2, -1, 1.4, "#6a2a18", { line: 0 }); d.circle(4, 2, 1.2, "#6a2a18", { line: 0 }); }],
  ],
};

// ---- HAIR AND FACES: hairdos, beards, freckles, wrinkles, a tattoo ------------------------------------------------
const C6 = (i) => 30 + (i % 6) * 56, R6 = (i) => (i < 6 ? 50 : 146);
const head = (d, o = {}) => bust(d, { nohair: true, ...o });
const hairdo = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#f3f1f8", { line: 0 }); d.line([[0, 98], [340, 98]], 1, P.dark ? "#3a384a" : "#dcd8e6", { line: 0 }); },
  parts: [
    ["curly", C6(0), R6(0), 0.9, (d) => { head(d, { shirt: "#5cb85c" }); d.each([[-18, -6], [-20, 4], [-16, -16], [-8, -22], [2, -24], [12, -20], [18, -12], [20, -2], [19, 8], [-19, 12], [-4, -16], [8, -14]], (x, y) => d.circle(x, y, 6, "#8a4a20")); }, { box: [-26, -30, 26, 46] }],
    ["plait", C6(1), R6(1), 0.9, (d) => { head(d, { shirt: "#e0525c" }); d.blob([[-20, 2], [-17, -16], [0, -23], [17, -16], [20, 2], [14, -10], [-12, -10]], "#c8862a"); for (let i = 0; i < 5; i++) d.ell(18 + (i % 2) * 2, 6 + i * 8, 5, 5, "#c8862a"); d.poly([[16, 44], [24, 44], [20, 50]], "#3f7fd8"); d.rect(15, 42, 10, 3, "#3f7fd8", { line: 0 }); }, { box: [-24, -26, 28, 50] }],
    ["bun", C6(2), R6(2), 0.9, (d) => { head(d, { shirt: "#8e5bc4" }); d.circle(0, -27, 9, "#3a2412"); d.blob([[-20, 0], [-17, -16], [0, -22], [17, -16], [20, 0], [12, -12], [-12, -12]], "#3a2412"); }, { box: [-24, -38, 24, 46] }],
    ["fringe", C6(3), R6(3), 0.9, (d) => { d.blob([[-22, -4], [-20, -18], [0, -24], [20, -18], [22, -4], [22, 20], [14, 20], [-14, 20], [-22, 20]], "#1e1e28"); head(d, { shirt: "#f4c430" }); d.blob([[-20, -2], [-18, -16], [0, -23], [18, -16], [20, -2], [17, -6], [-17, -6]], "#1e1e28"); d.rect(-18, -7, 36, 4, "#1e1e28", { line: 0 }); }, { box: [-24, -26, 24, 46] }],
    ["bald", C6(4), R6(4), 0.9, (d) => { head(d, { shirt: "#6a7a8a" }); d.blob([[-21, -2], [-20, 8], [-16, 6], [-17, -4]], "#8a8a8a"); d.blob([[21, -2], [20, 8], [16, 6], [17, -4]], "#8a8a8a"); d.ell(-6, -13, 6, 3, "#fff0e0", { line: 0, rot: -0.4 }); }, { box: [-24, -24, 24, 46] }],
    ["messy", C6(5), R6(5), 0.9, (d) => { head(d, { shirt: "#3f7fd8", mouth: "wave" }); d.poly([[-20, 0], [-26, -10], [-18, -12], [-22, -24], [-10, -18], [-8, -30], [0, -20], [6, -32], [10, -19], [22, -26], [17, -12], [26, -6], [20, 0], [12, -12], [-12, -12]], "#a0602a"); }, { box: [-26, -32, 26, 46] }],
    ["beard", C6(6), R6(6), 0.9, (d) => { head(d, { shirt: "#8b5a2b" }); d.blob([[-20, -2], [-17, -16], [0, -23], [17, -16], [20, -2], [12, -12], [-12, -12]], "#5a3a1e"); d.blob([[-20, 0], [-18, 16], [-8, 28], [0, 30], [8, 28], [18, 16], [20, 0], [14, 6], [6, 14], [-6, 14], [-14, 6]], "#5a3a1e"); d.line([[-4, 11], [4, 11]], 1.3, "#a0504a", { line: 0 }); }, { box: [-24, -26, 24, 34] }],
    ["moustache", C6(7), R6(7), 0.9, (d) => { head(d, { shirt: "#c0392b", mouth: "none" }); d.blob([[-20, -2], [-17, -16], [0, -23], [17, -16], [20, -2], [12, -12], [-12, -12]], INK); d.blob([[-14, 12], [-10, 6], [0, 6], [10, 6], [14, 12], [8, 10], [0, 11], [-8, 10]], INK); }, { box: [-24, -26, 24, 20] }],
    ["goatee", C6(8), R6(8), 0.9, (d) => { head(d, { shirt: "#3a9a8a", mouth: "none" }); d.blob([[-20, -2], [-17, -16], [0, -23], [17, -16], [20, -2], [12, -12], [-12, -12]], "#6b4226"); d.line([[-4, 10], [4, 10]], 1.3, "#a0504a", { line: 0 }); d.blob([[-5, 14], [5, 14], [3, 26], [0, 28], [-3, 26]], "#6b4226"); }, { box: [-24, -26, 24, 32] }],
    ["freckles", C6(9), R6(9), 0.9, (d) => { head(d, { shirt: "#5cb85c", mouth: "flat" }); d.blob([[-20, 2], [-17, -16], [0, -23], [17, -16], [20, 2], [12, -12], [-12, -12]], "#d86a20"); d.each([[-12, 5], [-9, 8], [-14, 9], [-6, 5], [12, 5], [9, 8], [14, 9], [6, 5], [-2, 4], [2, 6]], (x, y) => d.circle(x, y, 1.1, "#b86a3a", { line: 0 })); }],
    ["wrinkles", C6(10), R6(10), 0.9, (d) => { head(d, { shirt: "#8e9fc4", eyes: "shut" }); d.blob([[-20, -2], [-17, -14], [0, -21], [17, -14], [20, -2], [14, -8], [-14, -8]], "#d8d8d8"); for (const y of [-7, -4]) d.curve([[-10, y], [0, y - 1], [10, y]], 0.9, "#b8866a", { line: 0 }); for (const s of [-1, 1]) for (const dy of [-2, 1, 4]) d.line([[s * 12, 1], [s * 16, dy]], 0.8, "#b8866a", { line: 0 }); d.curve([[-9, 6], [-7, 12]], 0.8, "#b8866a", { line: 0 }); d.curve([[9, 6], [7, 12]], 0.8, "#b8866a", { line: 0 }); }],
    ["tattoo", C6(11), R6(11), 0.9, (d) => { d.g.rotate(-0.3); d.rect(-34, -12, 68, 26, SKIN, { r: 12, edge: SKE }); d.blob([[0, 6], [-10, -2], [-8, -8], [0, -5], [8, -8], [10, -2]], "#d84a5a", { edge: "#2a3a6a" }); d.curve([[-18, 2], [-12, -6], [-4, 0], [4, -6]], 1.4, "#2a3a6a", { line: 0 }); d.curve([[4, 6], [12, 0], [18, 6]], 1.4, "#2a3a6a", { line: 0 }); }, { box: [-34, -20, 34, 20] }],
  ],
};

// ---- THE EYE, THE NOSE, THE MOUTH, THE EAR -- close up -------------------------------------------------------------
const EYE = [[-44, 0], [-24, -18], [0, -24], [24, -18], [44, 0], [24, 16], [0, 20], [-24, 16]];
const eyemouth = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#f3f1f8", { line: 0 }); d.rect(8, 8, 116, 100, "#f4cfae", { r: 12, line: 0 }); d.rect(8, 116, 116, 76, "#f4cfae", { r: 12, line: 0 });
    d.rect(132, 8, 128, 184, "#f4cfae", { r: 12, line: 0 }); d.rect(268, 8, 64, 184, "#f4cfae", { r: 12, line: 0 });
    d.curve([[24, 30], [50, 18], [90, 18], [112, 30]], 7, "#6b4226", { line: 0 });
    d.blob([[50, 120], [58, 120], [62, 150], [80, 158], [84, 176], [66, 184], [46, 184], [28, 176], [32, 158], [46, 150]], "#ecc09c", { edge: SKE });
    d.blob([[148, 82], [176, 66], [196, 72], [216, 66], [244, 82], [228, 148], [196, 166], [164, 148]], "#d0605a", { edge: "#a84a44" });
  },
  parts: [
    ["eyeball", 66, 64, 1, (d) => d.blob(EYE, WHITE, { edge: "#c8b8b0" }), { go: [0, 0], box: [-44, -24, 44, 20] }],
    ["iris", 66, 64, 1, (d) => { d.inside(EYE, () => { d.circle(0, 0, 18, "#3f8fc8"); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; d.line([[Math.cos(a) * 9, Math.sin(a) * 9], [Math.cos(a) * 17, Math.sin(a) * 17]], 0.8, "#2a6aa0", { line: 0 }); } }); }, { go: [0, 0], box: [-18, -18, 18, 18] }],
    ["pupil", 66, 64, 1, (d) => { d.circle(0, 0, 8, "#101018", { line: 0 }); d.circle(4, -4, 3, WHITE, { line: 0 }); }, { go: [0, 0], box: [-9, -9, 9, 9] }],
    ["eyelid", 66, 64, 1, (d) => { d.blob([[-46, 0], [-26, -26], [0, -34], [26, -26], [46, 0], [24, -16], [0, -22], [-24, -16]], "#e8b894", { edge: SKE }); }, { on: "eyeball", box: [-46, -34, 46, -4] }],
    ["eyelash", 66, 64, 1, (d) => { for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9, x = -40 + t * 80, y = -Math.sin(t * Math.PI) * 22; d.line([[x, y - 1], [x * 1.12, y - 9 - Math.sin(t * Math.PI) * 3]], 1.8, "#1e1e28", { line: 0 }); } d.curve([[-44, 0], [-24, -18], [0, -24], [24, -18], [44, 0]], 2.2, "#1e1e28", { line: 0 }); }, { on: "eyeball", box: [-44, -34, 44, -2] }],
    ["nostril", 56, 170, 1, (d) => { d.ell(-12, 6, 7, 4, "#5a2a22", { rot: 0.3 }); d.ell(12, 6, 7, 4, "#5a2a22", { rot: -0.3 }); }, { go: [0, 0], box: [-20, 0, 20, 12] }],
    ["palate", 196, 110, 1, (d) => d.blob([[-40, -20], [-20, -34], [0, -38], [20, -34], [40, -20], [30, -4], [-30, -4]], "#7a2030", { line: 0 }), { go: [0, 0], box: [-40, -38, 40, -4] }],
    ["gum", 196, 110, 1, (d) => { d.blob([[-44, -36], [0, -48], [44, -36], [40, -26], [0, -36], [-40, -26]], "#f08a9a"); d.blob([[-38, 26], [0, 38], [38, 26], [34, 18], [0, 28], [-34, 18]], "#f08a9a"); }, { go: [0, 0], box: [-44, -48, 44, 38] }],
    ["tongue", 196, 116, 1, (d) => { d.blob([[-30, 8], [-20, -10], [0, -14], [20, -10], [30, 8], [16, 22], [0, 26], [-16, 22]], "#e86a7a"); d.line([[0, -10], [0, 14]], 1.2, "#c04a5a", { line: 0 }); }, { go: [0, -3], box: [-30, -14, 30, 26] }],
    ["incisors", 196, 110, 1, (d) => { for (const x of [-12, -4, 4, 12]) { d.rect(x - 4, -40, 8, 13, WHITE, { r: 2, edge: "#b8b8a8" }); d.rect(x - 4, 16, 8, 11, WHITE, { r: 2, edge: "#b8b8a8" }); } }, { box: [-16, -40, 16, 27] }],
    // (a human canine: as wide as an incisor and a little longer, its crown narrowing to one blunt, rounded cusp -- not a fang)
    ["canines", 196, 110, 1, (d) => { for (const s of [-1, 1]) {
      d.blob([[s * 16, -40], [s * 24, -40], [s * 24.3, -32.5], [s * 23.4, -27.8], [s * 21.6, -25], [s * 19.6, -24.4], [s * 17.6, -25.4], [s * 16.2, -29.5]], WHITE, { edge: "#b8b8a8" });
      d.blob([[s * 16, 27], [s * 23.4, 27], [s * 23.6, 20.5], [s * 22.6, 16.6], [s * 20.8, 14.2], [s * 18.8, 13.8], [s * 17, 15.2], [s * 16, 19.5]], WHITE, { edge: "#b8b8a8" }); } }, { box: [-25, -40, 25, 27] }],
    ["molars", 196, 110, 1, (d) => { for (const s of [-1, 1]) { d.rect(s * 29 - 4, -38, 8, 10, WHITE, { r: 2, edge: "#b8b8a8" }); d.rect(s * 36 - 3.5, -34, 7, 9, WHITE, { r: 2, edge: "#b8b8a8" }); d.rect(s * 28 - 4, 14, 8, 10, WHITE, { r: 2, edge: "#b8b8a8" }); d.rect(s * 34 - 3.5, 12, 7, 9, WHITE, { r: 2, edge: "#b8b8a8" }); } }, { box: [-40, -38, 40, 24] }],
    ["corner", 196, 110, 1, (d) => { d.circle(-48, -26, 3, "#c04a44"); d.circle(48, -26, 3, "#c04a44"); }, { go: [0, 0], box: [-52, -30, 52, -22] }],
    ["auricle", 300, 100, 1, (d) => { d.blob([[-6, -64], [14, -70], [26, -50], [24, -18], [14, 8], [8, 30], [-8, 34], [-14, 20], [-4, 0], [-10, -30], [-18, -52]], "#ecbe9a", { edge: SKE }); d.curve([[-6, -54], [10, -58], [16, -40], [10, -14], [2, 4]], 2.4, "#d89a78", { line: 0 }); d.curve([[2, -40], [8, -30], [4, -18]], 2, "#d89a78", { line: 0 }); }, { go: [0, 0], box: [-18, -70, 26, 34] }],
    ["earcanal", 300, 100, 1, (d) => d.ell(6, -12, 4.5, 6.5, "#4a2420"), { go: [0, 0], box: [0, -20, 12, -4] }],
    ["earlobe", 300, 100, 1, (d) => d.blob([[-6, 14], [6, 10], [10, 22], [6, 32], [-6, 34], [-12, 24]], "#f0b090", { edge: SKE }), { on: "auricle", box: [-12, 10, 10, 34] }],
  ],
  groups: { teeth: ["incisors", "canines", "molars"] },
};

// ---- INSIDE THE BODY: the organs, a flexed muscle, blood ----------------------------------------------------------
const organs = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#f3f1f8", { line: 0 });
    const sk = P.dark ? "#5a4a52" : "#f2ddd0", ed = "#d8b8a8";
    d.line([[124, 66], [108, 130], [104, 186]], 16, sk, { edge: ed }); d.line([[216, 66], [232, 130], [236, 186]], 16, sk, { edge: ed });
    d.blob([[120, 60], [150, 52], [190, 52], [220, 60], [214, 130], [218, 200], [122, 200], [126, 130]], sk, { edge: ed });
    d.rect(160, 36, 20, 20, sk, { edge: ed }); d.ell(170, 22, 18, 20, sk, { edge: ed });
  },
  parts: [
    ["brain", 170, 16, 1, (d) => { d.blob([[-14, 6], [-15, -6], [-8, -13], [2, -14], [12, -9], [15, 2], [10, 8], [-4, 9]], "#f0a8b8"); for (const p of [[[-10, -6], [-4, -2], [-8, 4]], [[0, -10], [2, -2], [-2, 4]], [[8, -6], [6, 0], [10, 4]]]) d.curve(p, 1, "#c87888", { line: 0 }); }, { box: [-16, -16, 16, 10] }],
    ["thyroid", 170, 50, 1, (d) => { d.ell(-4, 0, 4, 3, "#c86a7a"); d.ell(4, 0, 4, 3, "#c86a7a"); }, { box: [-9, -4, 9, 4] }],
    ["windpipe", 170, 56, 1, (d) => { d.rect(-4, -14, 8, 30, "#b8d0e0", { r: 3 }); for (let y = -11; y < 16; y += 4) d.line([[-4, y], [4, y]], 1, "#88a0b8", { line: 0 }); d.line([[0, 16], [-10, 26]], 4, "#b8d0e0"); d.line([[0, 16], [10, 26]], 4, "#b8d0e0"); }, { box: [-10, -14, 10, 26] }],
    ["lungs", 170, 92, 1, (d) => { d.blob([[-6, -24], [-14, -26], [-26, -14], [-30, 10], [-28, 26], [-12, 24], [-6, 10]], "#e8909a"); d.blob([[6, -24], [14, -26], [26, -14], [30, 10], [28, 26], [12, 24], [6, 10]], "#e8909a"); }, { box: [-30, -26, 30, 26] }],
    ["heart", 176, 100, 1, (d) => { d.blob([[0, 14], [-12, 2], [-14, -8], [-8, -14], [0, -10], [8, -14], [14, -8], [12, 2]], "#d42a2a", { edge: "#8a1a1a" }); d.line([[-3, -10], [-4, -18]], 3, "#c03030"); d.line([[3, -11], [6, -18]], 3, "#3a5ab0"); }, { front: true, box: [-14, -18, 14, 14] }],
    ["liver", 152, 128, 1, (d) => d.blob([[-24, -6], [0, -10], [24, -8], [18, 2], [0, 8], [-22, 10]], "#9a3a2a"), { box: [-24, -10, 24, 10] }],
    ["gallbladder", 160, 140, 1, (d) => d.ell(0, 0, 4, 5, "#5aa040"), { box: [-5, -5, 5, 5] }],
    ["stomach", 190, 132, 1, (d) => d.blob([[-10, -16], [-2, -12], [8, -14], [14, -4], [10, 10], [-4, 14], [-14, 10], [-8, 4], [0, 2], [2, -6], [-8, -10]], "#f0a060"), { box: [-14, -16, 14, 14] }],
    ["spleen", 210, 128, 1, (d) => d.ell(0, 0, 4, 8, "#8a3a6a", { rot: 0.3 }), { box: [-5, -8, 5, 8] }],
    ["pancreas", 182, 148, 1, (d) => d.blob([[-16, 2], [-8, -3], [10, -4], [18, -1], [10, 3], [-8, 4]], "#f4d070"), { box: [-18, -4, 18, 4] }],
    ["kidneys", 170, 156, 1, (d) => { for (const s of [-1, 1]) d.blob([[s * 34, -10], [s * 40, -6], [s * 40, 6], [s * 34, 10], [s * 30, 4], [s * 32, 0], [s * 30, -4]], "#a83a3a"); }, { box: [-42, -10, 42, 10] }],
    ["largeint", 170, 170, 1, (d) => d.line([[-26, 24], [-28, -8], [26, -8], [28, 24]], 8, "#d8907a"), { box: [-30, -12, 30, 26] }],
    ["smallint", 170, 176, 1, (d) => d.curve([[-18, -6], [16, -6], [18, 0], [-16, 0], [-18, 6], [16, 6], [14, 12], [-10, 12], [0, 18]], 4, "#f0b0a0"), { box: [-20, -8, 20, 18] }],
    ["bladder", 170, 194, 1, (d) => d.ell(0, 0, 8, 6, "#e8d070"), { box: [-8, -6, 8, 6] }],
    ["artery", 0, 0, 1, (d) => d.curve([[122, 68], [112, 120], [106, 182]], 2.4, "#d42a2a"), { go: [0, 0], box: [100, 64, 128, 186] }],
    ["vein", 0, 0, 1, (d) => d.curve([[218, 68], [228, 120], [234, 182]], 2.4, "#3a5ab0"), { go: [0, 0], box: [212, 64, 240, 186] }],
    ["muscle", 50, 100, 1, (d) => { d.line([[-38, 40], [-6, 30]], 16, SKIN, { edge: SKE }); d.line([[-6, 30], [6, -20]], 14, SKIN, { edge: SKE }); d.circle(8, -28, 10, SKIN, { edge: SKE }); d.ell(-21, 21, 15, 12, "#d85050", { edge: "#9a2a2a", rot: -0.3 }); for (const k of [-6, 0, 6]) d.curve([[-34, 30 + k * 0.4], [-22, 26 + k], [-10, 22 + k * 0.4]], 0.8, "#f08080", { line: 0 }); }, { box: [-40, -38, 18, 46] }],
    ["blood", 292, 52, 1, (d) => { d.blob([[0, -30], [14, -6], [16, 10], [0, 22], [-16, 10], [-14, -6]], "#c81e1e", { edge: "#8a1010" }); d.ell(-6, 4, 3, 6, "#f07070", { line: 0, rot: 0.3 }); }, { box: [-16, -30, 16, 22] }],
    ["redcell", 280, 140, 1, (d) => { d.ell(0, 0, 16, 14, "#d83a3a", { edge: "#8a1a1a" }); d.ell(0, 0, 7, 6, "#b02626", { line: 0 }); }, { box: [-16, -14, 16, 14] }],
    ["whitecell", 314, 160, 1, (d) => { d.blob([[-14, -4], [-8, -12], [4, -13], [13, -6], [14, 6], [6, 13], [-6, 12], [-13, 6]], "#f4f0f8", { edge: "#9a8ab8" }); d.blob([[-6, -4], [0, -7], [4, -2], [2, 4], [-5, 3]], "#8a6ab8", { line: 0 }); }, { box: [-14, -13, 14, 13] }],
  ],
  groups: { gut: ["largeint", "smallint"] },
};

// ---- BONES: the skeleton, each bone its own; a bone, a vertebra ---------------------------------------------------
const BONE = "#f4efe0", BE = "#a89c80";
const bl = (d, a, b, w = 5) => { d.line([a, b], w, BONE, { edge: BE }); d.circle(a[0], a[1], w * 0.7, BONE, { edge: BE }); d.circle(b[0], b[1], w * 0.7, BONE, { edge: BE }); };
const bones = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#26303e" : "#e3ecf4", { line: 0 }); d.rect(216, 0, 2, 200, P.dark ? "#3a4658" : "#c8d4e0", { line: 0 }); },
  parts: [
    ["spine", 110, 10, 0.95, (d) => { for (let y = 38; y < 112; y += 6) d.rect(-3.5, y, 7, 5, BONE, { r: 1.5, edge: BE }); }, { box: [-5, 38, 5, 112] }],
    ["ribs", 110, 10, 0.95, (d) => { for (let i = 0; i < 6; i++) { const y = 52 + i * 8, w = 24 - Math.abs(i - 2) * 1.6; for (const s of [-1, 1]) d.curve([[s * 4, y], [s * w, y + 2], [s * (w - 2), y + 8]], 2.2, BONE, { edge: BE }); } }, { box: [-26, 50, 26, 102] }],
    ["breastbone", 110, 10, 0.95, (d) => d.rect(-3, 50, 6, 34, BONE, { r: 3, edge: BE }), { front: true, box: [-4, 50, 4, 84] }],
    ["collarbone", 110, 10, 0.95, (d) => { d.curve([[-4, 46], [-14, 44], [-28, 46]], 3.2, BONE, { edge: BE }); d.curve([[4, 46], [14, 44], [28, 46]], 3.2, BONE, { edge: BE }); }, { front: true, box: [-30, 40, 30, 50] }],
    ["pelvis", 110, 10, 0.95, (d) => { d.blob([[-22, 108], [-8, 112], [0, 118], [8, 112], [22, 108], [20, 122], [8, 128], [-8, 128], [-20, 122]], BONE, { edge: BE }); d.ell(0, 122, 6, 4, "#e3ecf4", { line: 0.6 }); }, { box: [-22, 106, 22, 128] }],
    ["skull", 110, 10, 0.95, (d) => { d.blob([[-15, 22], [-17, 6], [-12, -6], [0, -10], [12, -6], [17, 6], [15, 22], [8, 26], [-8, 26]], BONE, { edge: BE }); d.ell(-6, 10, 4.5, 5, "#3a3a44"); d.ell(6, 10, 4.5, 5, "#3a3a44"); d.poly([[0, 15], [-2, 20], [2, 20]], "#3a3a44"); }, { box: [-17, -10, 17, 26] }],
    ["jaw", 110, 10, 0.95, (d) => { d.blob([[-12, 24], [12, 24], [10, 32], [0, 35], [-10, 32]], BONE, { edge: BE }); for (const x of [-6, -2, 2, 6]) d.line([[x, 24], [x, 28]], 0.8, BE, { line: 0 }); }, { box: [-12, 22, 12, 35] }],
    ["humerus", 110, 10, 0.95, (d) => { bl(d, [-30, 50], [-36, 90]); bl(d, [30, 50], [36, 90]); }, { box: [-40, 46, 40, 94] }],
    ["ulna", 110, 10, 0.95, (d) => { bl(d, [-38, 94], [-40, 126], 3); bl(d, [38, 94], [40, 126], 3); }, { box: [-42, 92, 42, 128] }],
    ["radius", 110, 10, 0.95, (d) => { bl(d, [-34, 95], [-34, 127], 3); bl(d, [34, 95], [34, 127], 3); }, { box: [-36, 92, 36, 128] }],
    ["handbones", 110, 10, 0.95, (d) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) d.line([[s * (34 + i * 2), 131], [s * (32 + i * 3), 146]], 1.6, BONE, { edge: BE }); }, { box: [-44, 128, 44, 148] }],
    ["femur", 110, 10, 0.95, (d) => { bl(d, [-14, 124], [-16, 162], 6); bl(d, [14, 124], [16, 162], 6); }, { box: [-20, 120, 20, 166] }],
    ["kneecap", 110, 10, 0.95, (d) => { d.ell(-16, 165, 4.5, 4, BONE, { edge: BE }); d.ell(16, 165, 4.5, 4, BONE, { edge: BE }); }, { front: true, box: [-21, 160, 21, 170] }],
    ["shin", 110, 10, 0.95, (d) => { bl(d, [-14, 170], [-14, 192], 4.5); bl(d, [14, 170], [14, 192], 4.5); }, { box: [-18, 168, 18, 194] }],
    ["fibula", 110, 10, 0.95, (d) => { bl(d, [-21, 171], [-20, 191], 2.2); bl(d, [21, 171], [20, 191], 2.2); }, { box: [-23, 168, 23, 194] }],
    ["footbones", 110, 10, 0.95, (d) => { d.ell(-18, 196, 8, 3, BONE, { edge: BE }); d.ell(18, 196, 8, 3, BONE, { edge: BE }); }, { box: [-26, 192, 26, 200] }],
    ["bone", 278, 56, 1, (d) => { d.g.rotate(-0.3); d.rect(-30, -6, 60, 12, BONE, { edge: BE }); for (const x of [-32, 32]) for (const y of [-7, 7]) d.circle(x, y, 9, BONE, { edge: BE }); d.rect(-30, -5, 60, 10, BONE, { line: 0 }); }, { box: [-42, -24, 42, 24] }],
    ["vertebra", 278, 150, 1, (d) => { d.ell(0, 10, 20, 12, BONE, { edge: BE }); d.blob([[-14, 0], [-30, -8], [-28, -14], [-10, -10], [0, -16], [10, -10], [28, -14], [30, -8], [14, 0]], BONE, { edge: BE }); d.poly([[-4, -12], [4, -12], [2, -34], [-2, -34]], BONE, { edge: BE }); d.ell(0, -4, 7, 5, "#c8bca0"); }, { box: [-30, -34, 30, 22] }],
  ],
};

// ---- THE HAND AND THE FOOT: a palm, the back of a hand, a fist, a fingerprint, a sole ------------------------------
const finger = (x, y, len, w, rot) => (d) => { d.g.save(); d.g.translate(x, y); d.g.rotate(rot); d.rect(-w / 2, -len, w, len + 6, SKIN, { r: w / 2, edge: SKE }); for (const f of [0.35, 0.65]) d.line([[-w / 2 + 2, -len * f], [w / 2 - 2, -len * f]], 0.8, "#d8a888", { line: 0 }); d.g.restore(); };
const tip = (x, y, len, w, rot) => (d) => { d.g.save(); d.g.translate(x, y); d.g.rotate(rot); d.ell(0, -len + w * 0.5, w * 0.36, w * 0.45, "#f8b8a0", { edge: "#e09080" }); d.g.restore(); };
const FING = [["index", 48, 104, 50, 15, -0.12], ["middle", 66, 100, 58, 15, -0.02], ["ring", 84, 102, 52, 14, 0.08], ["little", 100, 110, 40, 12, 0.2]];
const hands = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#f3f1f8", { line: 0 }); d.rect(52, 168, 44, 32, SKIN, { line: 0 }); d.rect(160, 168, 44, 32, SKIN, { line: 0 }); },
  parts: [
    ...FING.map(([id, x, y, len, w, rot]) => [id, 0, 0, 1, finger(x, y, len, w, rot), { box: [x - 9, y - len - 2, x + 9, y + 4] }]),
    ["thumb", 0, 0, 1, (d) => { d.g.save(); d.g.translate(40, 140); d.g.rotate(-0.9); d.rect(-8, -40, 16, 44, SKIN, { r: 8, edge: SKE }); d.line([[-5, -22], [5, -22]], 0.8, "#d8a888", { line: 0 }); d.g.restore(); }, { box: [6, 104, 44, 146] }],
    ["palm", 0, 0, 1, (d) => { d.blob([[40, 104], [74, 98], [108, 108], [104, 150], [96, 172], [52, 172], [42, 150]], SKIN, { edge: SKE }); d.curve([[46, 128], [70, 120], [104, 122]], 1.2, "#d8a888", { line: 0 }); d.curve([[50, 136], [72, 132], [90, 138]], 1.2, "#d8a888", { line: 0 }); d.curve([[60, 116], [56, 140], [64, 164]], 1.2, "#d8a888", { line: 0 }); }, { go: [0, 0], box: [40, 98, 108, 172] }],
    ["fingertip", 0, 0, 1, (d) => FING.forEach(([, x, y, len, w, rot]) => tip(x, y, len, w, rot)(d)), { box: [36, 40, 112, 76] }],
    ["backhand", 0, 0, 1, (d) => {
      for (const [x, y, len, w, rot] of [[156, 104, 50, 15, -0.12], [174, 100, 58, 15, -0.02], [192, 102, 52, 14, 0.08], [208, 110, 40, 12, 0.2]]) finger(x, y, len, w, rot)(d);
      d.g.save(); d.g.translate(150, 140); d.g.rotate(-0.9); d.rect(-8, -40, 16, 44, SKIN, { r: 8, edge: SKE }); d.g.restore();
      d.blob([[148, 104], [182, 98], [216, 108], [212, 150], [204, 172], [160, 172], [150, 150]], SKIN, { edge: SKE });
      d.curve([[168, 160], [170, 130], [166, 108]], 1.4, "#a8b8e0", { line: 0 }); d.curve([[190, 160], [188, 130], [192, 108]], 1.4, "#a8b8e0", { line: 0 });
    }, { go: [0, 0], box: [146, 100, 216, 172] }],
    ["nails", 0, 0, 1, (d) => { for (const [x, y, len, w, rot] of [[156, 104, 50, 15, -0.12], [174, 100, 58, 15, -0.02], [192, 102, 52, 14, 0.08], [208, 110, 40, 12, 0.2]]) { d.g.save(); d.g.translate(x, y); d.g.rotate(rot); d.rect(-w * 0.32, -len + 1, w * 0.64, w * 0.75, "#fbe0e0", { r: 3, edge: "#d0a0a0" }); d.g.restore(); } d.g.save(); d.g.translate(150, 140); d.g.rotate(-0.9); d.rect(-5, -38, 10, 10, "#fbe0e0", { r: 3, edge: "#d0a0a0" }); d.g.restore(); }, { box: [118, 40, 218, 76] }],
    ["knuckles", 0, 0, 1, (d) => { for (const [x, y] of [[158, 102], [175, 98], [192, 100], [207, 108]]) d.ell(x, y, 5, 3, "#e8b090", { edge: "#c88a6a" }); }, { box: [150, 94, 214, 112] }],
    ["fist", 296, 58, 1, (d) => { d.rect(-6, 22, 26, 30, SKIN, { line: 0 }); d.blob([[-26, -16], [10, -24], [28, -12], [28, 18], [10, 28], [-20, 24], [-28, 6]], SKIN, { edge: SKE }); for (const y of [-12, -2, 8, 18]) d.curve([[-26, y], [-14, y - 2], [-4, y]], 1.2, SKE, { line: 0 }); d.blob([[-24, -18], [-10, -30], [8, -28], [6, -20], [-12, -16]], SKIN, { edge: SKE }); }, { box: [-28, -30, 28, 28] }],
    ["fingerprint", 248, 170, 1, (d) => { d.ell(0, 0, 13, 17, "#f8f4ee", { edge: "#d8d0c0" }); for (let r = 3; r <= 12; r += 3) d.ell(0, 1, r * 0.8, r, null, { edge: "#5a5a8a", line: 1, a0: 0.4, a1: TAU - 0.2 }); }, { box: [-13, -17, 13, 17] }],
    ["sole", 312, 160, 1, (d) => d.blob([[-8, -30], [8, -32], [14, -16], [10, 6], [12, 24], [0, 36], [-12, 26], [-10, 6], [-14, -14]], "#f6c8a8", { edge: SKE }), { go: [0, 0], box: [-14, -32, 14, 36] }],
    ["heel", 312, 160, 1, (d) => d.ell(0, 24, 10, 11, "#eeb090", { edge: SKE }), { go: [0, 0], box: [-10, 13, 10, 35] }],
    ["toes", 312, 160, 1, (d) => { d.each([[-7, -38, 6], [2, -42, 4.4], [8, -40, 3.8], [12, -36, 3.4], [15, -31, 3]], (x, y, i) => d.circle(x, y, [6, 4.4, 3.8, 3.4, 3][i], "#f6c8a8", { edge: SKE })); }, { box: [-13, -46, 18, -28] }],
  ],
  groups: { fingers: ["index", "middle", "ring", "little", "thumb"] },
};

// ---- THE BODY, FRONT AND BACK: limbs, waist, belly button, armpit; nape, back, bottom, calves --------------------------
const SHORTS = "#3f7fd8";
const limbs = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#f3f1f8", { line: 0 }); d.rect(0, 192, 340, 8, P.dark ? "#3a384a" : "#dcd8e6", { line: 0 });
    for (const x of [100, 250]) { d.ell(x - 9, 192, 8, 3.5, SKIN, { edge: SKE }); d.ell(x + 9, 192, 8, 3.5, SKIN, { edge: SKE }); }
    d.ell(100, 28, 14, 16, SKIN, { edge: SKE }); d.blob([[86, 26], [88, 12], [100, 8], [112, 12], [114, 26], [108, 18], [92, 18]], "#6b4226"); d.circle(95, 28, 1.4, INK, { line: 0 }); d.circle(105, 28, 1.4, INK, { line: 0 }); d.arc(100, 33, 4, 0.4, Math.PI - 0.4, 1.2, "#b8604a");
    d.ell(250, 28, 14, 16, "#6b4226"); d.blob([[236, 30], [238, 14], [250, 10], [262, 14], [264, 30], [258, 40], [242, 40]], "#6b4226");
  },
  parts: [
    // front
    ["throat", 100, 0, 1, (d) => { d.rect(-6, 42, 12, 12, SKIN, { edge: SKE }); d.line([[-1, 48], [1, 48]], 1.4, "#d8a888", { line: 0 }); }, { box: [-6, 42, 6, 54] }],
    ["upperarm", 100, 0, 1, (d) => d.line([[-22, 60], [-28, 98]], 10, SKIN, { edge: SKE }), { box: [-34, 56, -16, 100] }],
    ["forearm", 100, 0, 1, (d) => { d.line([[-28, 100], [-32, 136]], 8.5, SKIN, { edge: SKE }); d.circle(-33, 142, 5, SKIN, { edge: SKE }); }, { box: [-38, 98, -24, 146] }],
    ["raised", 100, 0, 1, (d) => { d.line([[22, 60], [34, 36], [37, 14]], 9.5, SKIN, { edge: SKE }); d.circle(37, 9, 5, SKIN, { edge: SKE }); }, { box: [18, 4, 42, 64] }],
    ["torso", 100, 0, 1, (d) => { d.blob([[-24, 54], [24, 54], [26, 66], [18, 96], [20, 112], [-20, 112], [-18, 96], [-26, 66]], SKIN, { edge: SKE }); d.curve([[-14, 66], [-8, 72], [-2, 70]], 1, "#d8a888", { line: 0 }); d.curve([[14, 66], [8, 72], [2, 70]], 1, "#d8a888", { line: 0 }); }, { go: [0, 0], box: [-26, 54, 26, 112] }],
    ["armpit", 100, 0, 1, (d) => d.blob([[16, 58], [24, 56], [26, 64], [20, 70]], "#e0b494", { edge: "#c89a7a" }), { front: true, box: [16, 54, 28, 72] }],
    ["waist", 100, 0, 1, (d) => d.rect(-19, 92, 38, 9, "#f8d4b8", { edge: SKE, r: 2 }), { front: true, box: [-20, 90, 20, 102] }],
    ["bellybutton", 100, 0, 1, (d) => d.ell(0, 88, 1.8, 2.4, "#b8806a"), { front: true, box: [-4, 84, 4, 92] }],
    ["shorts", 100, 0, 1, (d) => d.poly([[-21, 108], [21, 108], [22, 132], [2, 132], [0, 122], [-2, 132], [-22, 132]], SHORTS), { go: [0, 0], box: [-22, 108, 22, 132] }],
    ["thigh", 100, 0, 1, (d) => { d.line([[-11, 132], [-10, 158]], 15, SKIN, { edge: SKE }); d.line([[11, 132], [10, 158]], 15, SKIN, { edge: SKE }); }, { box: [-18, 128, 18, 162] }],
    ["lowerleg", 100, 0, 1, (d) => { d.line([[-10, 164], [-9, 188]], 11, SKIN, { edge: SKE }); d.line([[10, 164], [9, 188]], 11, SKIN, { edge: SKE }); for (const s of [-1, 1]) d.circle(s * 10, 162, 6, SKIN, { edge: SKE }); }, { box: [-16, 156, 16, 190] }],
    // back
    ["backlegs", 250, 0, 1, (d) => { for (const s of [-1, 1]) { d.line([[s * 11, 132], [s * 10, 158]], 15, SKIN, { edge: SKE }); d.circle(s * 10, 162, 6, SKIN, { edge: SKE }); } }, { go: [0, 0], box: [-18, 128, 18, 166] }],
    ["calf", 250, 0, 1, (d) => { for (const s of [-1, 1]) { d.blob([[s * 4, 164], [s * 16, 166], [s * 15, 178], [s * 12, 190], [s * 6, 190], [s * 4, 176]], SKIN, { edge: SKE }); d.curve([[s * 10, 168], [s * 11, 178]], 1, "#d8a888", { line: 0 }); } }, { box: [-17, 162, 17, 190] }],
    ["backarms", 250, 0, 1, (d) => { for (const s of [-1, 1]) { d.line([[s * 22, 60], [s * 28, 98], [s * 32, 136]], 9.5, SKIN, { edge: SKE }); d.circle(s * 33, 142, 5, SKIN, { edge: SKE }); } }, { go: [0, 0], box: [-38, 56, 38, 146] }],
    ["nape", 250, 0, 1, (d) => d.rect(-6, 40, 12, 14, SKIN, { edge: SKE }), { box: [-6, 40, 6, 54] }],
    ["back", 250, 0, 1, (d) => { d.blob([[-24, 54], [24, 54], [26, 66], [18, 96], [20, 112], [-20, 112], [-18, 96], [-26, 66]], SKIN, { edge: SKE }); d.line([[0, 58], [0, 108]], 1, "#d8a888", { line: 0 }); }, { box: [-26, 54, 26, 112] }],
    ["shoulderblade", 250, 0, 1, (d) => { for (const s of [-1, 1]) d.poly([[s * 6, 62], [s * 20, 62], [s * 9, 84]], "#f8d4b8", { edge: "#d0a080" }); }, { front: true, box: [-20, 60, 20, 86] }],
    ["bottom", 250, 0, 1, (d) => { d.poly([[-21, 108], [21, 108], [22, 132], [2, 132], [0, 122], [-2, 132], [-22, 132]], SHORTS); d.curve([[0, 110], [0, 124]], 1.2, "#2a5aa8", { line: 0 }); d.curve([[-18, 128], [-10, 132], [-2, 128]], 1.2, "#2a5aa8", { line: 0 }); d.curve([[18, 128], [10, 132], [2, 128]], 1.2, "#2a5aa8", { line: 0 }); }, { box: [-22, 106, 22, 134] }],
  ],
};

// ---- THE BUILDING SITE: a crane with its hook and a beam, scaffolding, a worker, a wheelbarrow, bricks, a concrete
//  mixer, a shovel in the sand, a pickaxe, a digger ------------------------------------------------------------------
const YEL = "#f4b41a";
const worksite = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3a4a6e" : "#d7ecf8", { line: 0 }); d.rect(0, 178, 340, 22, P.dark ? "#5a4a3c" : "#c8a27a", { line: 0 });
    d.rect(50, 96, 84, 82, "#c8b8a8", { line: 0 }); for (let y = 100; y < 178; y += 8) for (let x = 50 + ((y / 8) % 2) * 6; x < 132; x += 12) d.rect(x, y, 11, 7, "#c07050", { line: 0.6 });
    d.poly([[50, 96], [80, 96], [70, 88], [56, 88]], "#c07050", { line: 0.6 });
  },
  parts: [
    ["crane", 0, 0, 1, (d) => {
      for (const x of [22, 34]) d.line([[x, 178], [x, 24]], 2, YEL); for (let y = 30; y < 178; y += 12) { d.line([[22, y], [34, y + 12]], 1.2, YEL, { line: 0 }); d.line([[22, y], [34, y]], 1, YEL, { line: 0 }); }
      d.line([[6, 22], [260, 22]], 2, YEL); d.line([[34, 30], [260, 26]], 2, YEL); for (let x = 40; x < 260; x += 12) d.line([[x, 22], [x + 6, 29]], 1, YEL, { line: 0 });
      d.rect(4, 22, 14, 14, "#7a7a84"); d.rect(34, 30, 14, 12, "#e8e8f0", { r: 2 }); d.rect(36, 32, 10, 6, "#9fd0f0", { line: 0 }); d.line([[28, 24], [28, 6], [6, 22]], 1.2, INK, { line: 0 }); d.line([[28, 6], [200, 22]], 0.8, INK, { line: 0 });
      d.rect(196, 26, 10, 5, "#5a5a64"); d.line([[201, 31], [201, 48]], 1, INK, { line: 0 });
    }, { go: [0, 0], box: [4, 4, 262, 178] }],
    ["scaffolding", 0, 0, 1, (d) => { for (const x of [46, 90, 134]) d.line([[x, 178], [x, 88]], 2.2, STEEL); for (const y of [134, 92]) { d.rect(42, y, 96, 4, "#c8945a", { r: 1 }); d.line([[46, y - 12], [134, y - 12]], 1.2, STEEL, { line: 0 }); } d.line([[46, 176], [90, 136]], 1, STEEL, { line: 0 }); d.line([[90, 176], [134, 136]], 1, STEEL, { line: 0 }); }, { go: [0, 0], box: [42, 86, 138, 178] }],
    ["worker", 110, 134, 0.42, (d) => worker(d, { shirt: "#e8823a", legs: "#3a4a68", hat: "hard", vest: HIVIS }), { box: [-24, -110, 24, 2] }],
    ["hook", 201, 50, 1, (d) => { d.rect(-4, -4, 8, 6, "#5a5a64"); d.curve([[0, 2], [0, 8], [5, 13], [0, 17], [-4, 13]], 2.4, "#3a3a44"); }, { go: [0, -4], box: [-6, -4, 6, 18] }],
    ["beam", 201, 50, 1, (d) => { d.line([[-2, 14], [-24, 30]], 0.9, INK, { line: 0 }); d.line([[2, 14], [24, 30]], 0.9, INK, { line: 0 }); d.rect(-36, 30, 72, 9, "#b07a44"); d.line([[-32, 34], [30, 34]], 0.8, "#8a5a2a", { line: 0 }); }, { go: [0, -4], box: [-36, 28, 36, 40] }],
    ["wheelbarrow", 72, 178, 1, (d) => { d.line([[-8, -16], [-34, -22]], 2.4, "#5a5a64"); d.line([[12, -8], [10, 0]], 2, "#5a5a64"); d.poly([[-14, -26], [22, -26], [16, -10], [-6, -10]], "#3f8a4a"); d.blob([[-12, -26], [0, -32], [18, -28]], "#d8c090", { line: 0.6 }); d.circle(-10, -6, 6, INK); d.circle(-10, -6, 2, SILVER); }, { box: [-36, -34, 24, 0] }],
    ["bricks", 152, 178, 1, (d) => { d.rect(-18, -4, 36, 4, "#a9784b"); for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) d.rect(-17 + c * 17 + (r % 2) * 0, -12 - r * 8, 16, 8, BRICK); }, { box: [-18, -30, 18, 0] }],
    ["sand", 232, 178, 1, (d) => { d.blob([[-22, 0], [-12, -14], [0, -18], [12, -12], [22, 0]], "#e2c48a"); }, { go: [0, 0], box: [-22, -18, 22, 0] }],
    ["shovel", 236, 166, 1, (d) => { d.g.rotate(0.25); d.line([[0, -2], [0, -40]], 2.6, "#b5713a"); d.rect(-5, -46, 10, 6, "#3a3a44", { r: 2 }); d.poly([[-6, -2], [6, -2], [6, 10], [0, 16], [-6, 10]], STEEL); }, { box: [-10, -48, 14, 16] }],
    ["pickaxe", 196, 178, 1, (d) => { d.line([[0, 0], [-6, -38]], 2.6, "#b5713a"); d.curve([[-20, -30], [-8, -42], [8, -38]], 3, STEEL); }, { box: [-20, -44, 10, 2] }],
    ["digger", 290, 178, 1, (d) => {
      d.rect(-36, -12, 70, 12, "#3a3a44", { r: 6 }); d.each([[-28, -6], [-14, -6], [0, -6], [14, -6], [28, -6]], (x, y) => d.circle(x, y, 4, "#5a5a64"));
      d.rect(-26, -30, 54, 18, YEL); d.rect(-24, -54, 26, 26, YEL); d.rect(-20, -50, 18, 14, "#9fd0f0", { line: 0.6 }); d.rect(10, -40, 16, 10, "#c89010");
      d.line([[-24, -38], [-54, -76]], 6, YEL); d.line([[-54, -76], [-70, -40]], 5, YEL); d.poly([[-74, -42], [-62, -40], [-62, -26], [-76, -30]], "#5a5a64");
    }, { box: [-78, -80, 36, 0] }],
  ],
};

// ---- THE WORKBENCH: hand tools on the wall, power tools and sticky things on the bench --------------------------
const bench = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3a3748" : "#ece6da", { line: 0 }); d.rect(8, 8, 324, 112, P.dark ? "#5a4a3c" : "#d9b98e", { r: 3 });
    for (let x = 16; x < 330; x += 12) for (let y = 16; y < 118; y += 12) d.circle(x, y, 1.2, P.dark ? "#3e3428" : "#b8956a", { line: 0 });
    d.rect(0, 160, 340, 12, "#a9784b"); d.rect(10, 172, 8, 28, "#8b5e3c"); d.rect(322, 172, 8, 28, "#8b5e3c");
  },
  parts: [
    ["screwdriver", 28, 66, 1, (d) => { d.rect(-6, -38, 12, 30, "#e0525c", { r: 5 }); d.line([[-2, -34], [-2, -12]], 1.2, "#f08888", { line: 0 }); d.rect(-1.8, -8, 3.6, 40, STEEL); d.poly([[-2, 32], [2, 32], [1, 38], [-1, 38]], STEEL); }, { box: [-6, -38, 6, 38] }],
    ["pliers", 64, 66, 1, (d) => { d.poly([[-3, -36], [1, -36], [2, -6], [-12, 36], [-17, 34], [-4, -6]], STEEL); d.poly([[3, -36], [-1, -36], [-2, -6], [12, 36], [17, 34], [4, -6]], SILVER); d.line([[-6, 4], [-14, 34]], 5, "#e0525c", { line: 0.6 }); d.line([[6, 4], [14, 34]], 5, "#e0525c", { line: 0.6 }); d.circle(0, -8, 2.4, "#5a5a64"); }, { box: [-17, -36, 17, 36] }],
    ["spanner", 100, 66, 1, (d) => { d.rect(-3.5, -24, 7, 50, STEEL, { r: 2 }); d.blob([[-9, -24], [-10, -36], [-4, -40], [-3, -32], [3, -32], [4, -40], [10, -36], [9, -24]], STEEL); d.circle(0, 30, 8, STEEL); d.circle(0, 30, 3.5, "#d9b98e", { line: 0.6 }); }, { box: [-10, -40, 10, 38] }],
    ["chisel", 130, 66, 1, (d) => { d.rect(-5, -38, 10, 28, "#c08a4a", { r: 3 }); d.rect(-3.5, -10, 7, 38, SILVER); d.poly([[-3.5, 28], [3.5, 28], [3.5, 36], [-3.5, 32]], "#e8ecf0"); }, { box: [-5, -38, 5, 36] }],
    ["file", 156, 66, 1, (d) => { d.rect(-4, -38, 8, 22, "#3a3a44", { r: 3 }); d.poly([[-4, -16], [4, -16], [3, 36], [-3, 36]], "#8a909a"); for (let y = -12; y < 34; y += 3) d.line([[-3.5, y], [3.5, y + 2]], 0.6, "#5a5a64", { line: 0 }); }, { box: [-5, -38, 5, 36] }],
    ["crowbar", 186, 66, 1, (d) => d.curve([[0, 36], [0, -24], [-4, -34], [-10, -36], [-14, -32]], 4, "#c0392b"), { box: [-16, -38, 4, 36] }],
    ["clamp", 228, 66, 1, (d) => { d.line([[-12, -32], [-12, 30]], 4, "#5a5a64"); d.line([[-12, -30], [12, -30]], 4, "#3f7fd8"); d.line([[-12, 18], [12, 18]], 4, "#3f7fd8"); d.line([[8, 18], [8, -20]], 2, STEEL); d.rect(4, -24, 8, 4, "#5a5a64", { line: 0.6 }); d.rect(4, 22, 8, 12, "#e0525c", { r: 2 }); }, { box: [-14, -34, 14, 36] }],
    ["drillbit", 270, 66, 1, (d) => { for (const [x, l] of [[-16, 56], [-6, 50], [4, 44], [14, 38]]) { d.rect(x - 1.8, -l / 2, 3.6, l * 0.4, STEEL); d.line(Array.from({ length: 8 }, (_, i) => [x + (i % 2 ? 1.6 : -1.6), -l / 2 + l * 0.4 + (i * l * 0.6) / 8]), 2.2, "#c8ccd4", { line: 0 }); } }, { box: [-20, -30, 18, 30] }],
    ["sandpaper", 310, 66, 1, (d) => { d.rect(-16, -28, 32, 50, "#d8a868", { rot: 0.1 }); d.inside([[-14, -28], [18, -24], [14, 26], [-18, 22]], () => { for (let i = 0; i < 70; i++) d.circle(-14 + ((i * 37) % 32), -26 + ((i * 53) % 50), 0.8, "#a87838", { line: 0 }); }, { poly: true }); }, { box: [-18, -30, 18, 28] }],
    ["drill", 50, 160, 1, (d) => { d.rect(-22, -40, 42, 16, "#3f9a4a", { r: 5 }); d.rect(20, -36, 8, 8, "#3a3a44"); d.line([[28, -32], [42, -32]], 2, STEEL); d.poly([[-14, -24], [-2, -24], [0, -6], [-14, -6]], "#3a3a44"); d.rect(-18, -8, 22, 8, "#3f9a4a", { r: 2 }); d.rect(-4, -22, 4, 6, "#e0525c", { line: 0 }); }, { box: [-22, -42, 42, 0] }],
    ["toolbox", 120, 160, 1, (d) => { d.rect(-30, -28, 60, 28, "#d9342c", { r: 3 }); d.rect(-30, -28, 60, 8, "#b8231a", { r: 3 }); d.line([[-10, -28], [-10, -36], [10, -36], [10, -28]], 3, "#3a3a44", { line: 0 }); d.rect(-4, -22, 8, 5, SILVER); }, { box: [-30, -38, 30, 0] }],
    ["chainsaw", 200, 160, 1, (d) => { d.rect(-28, -26, 30, 22, "#f08a1a", { r: 4 }); d.line([[-28, -30], [-14, -32], [-4, -28]], 3, "#3a3a44"); d.rect(2, -22, 42, 12, "#c8ccd4", { r: 6 }); d.rect(2, -22, 42, 12, null, { edge: INK, line: 1.5, r: 6 }); d.rect(-30, -6, 30, 6, "#3a3a44", { r: 2 }); }, { box: [-30, -34, 44, 0] }],
    ["glue", 256, 160, 1, (d) => { d.rect(-8, -34, 16, 34, WHITE, { r: 3 }); d.rect(-8, -24, 16, 14, "#f4c430", { line: 0 }); d.poly([[-4, -34], [4, -34], [1, -44], [-1, -44]], "#e0525c"); d.ell(0, -46, 2, 2.6, "#f4f4e8", { line: 0.6 }); }, { box: [-8, -48, 8, 0] }],
    ["tape", 288, 160, 1, (d) => { d.ell(0, -13, 14, 13, "#c8b890"); d.ell(0, -13, 7, 6.5, "#ece6da"); d.line([[12, -4], [22, 0]], 6, "#d8c8a0", { line: 0.6 }); }, { box: [-14, -26, 24, 2] }],
    ["string", 322, 160, 1, (d) => { d.circle(0, -12, 11, "#e8d8b0"); for (const a of [0.3, 1.1, 1.9, 2.7]) d.line([[Math.cos(a) * 11, -12 + Math.sin(a) * 11], [-Math.cos(a) * 11, -12 - Math.sin(a) * 11]], 0.8, "#b8a070", { line: 0 }); d.curve([[-8, -4], [-16, 0], [-12, -4]], 1, "#b8a070", { line: 0 }); }, { box: [-16, -24, 12, 0] }],
  ],
};

// ---- HARDWARE: the small bits, each in its tray --------------------------------------------------------------------
const C3 = (i) => 32 + (i % 6) * 55, R3 = (i) => 36 + Math.floor(i / 6) * 64;
const hardware = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#e8e6ee", { line: 0 }); for (let i = 0; i < 17; i++) d.rect(C3(i) - 25, R3(i) - 28, 50, 56, P.dark ? "#34324a" : "#f6f5fa", { r: 6, edge: P.dark ? "#4a4860" : "#d0cede" }); },
  parts: [
    ["screw", C3(0), R3(0), 1, (d) => { d.ell(0, -18, 9, 3.5, STEEL); d.line([[-4, -18], [4, -18]], 1.2, "#5a5a64", { line: 0 }); d.poly([[-4, -16], [4, -16], [3, 14], [0, 22], [-3, 14]], SILVER); for (let y = -12; y < 16; y += 4) d.line([[-4, y], [4, y + 2.5]], 1, STEEL, { line: 0 }); }, { box: [-10, -22, 10, 22] }],
    ["nail", C3(1), R3(1), 1, (d) => { d.ell(0, -20, 7, 2.2, STEEL); d.poly([[-1.8, -19], [1.8, -19], [1.4, 16], [0, 22], [-1.4, 16]], SILVER); }, { box: [-8, -22, 8, 22] }],
    ["bolt", C3(2), R3(2), 1, (d) => { d.poly(ring(6, 9, 0, -16).map(([x, y]) => [x, (y + 16) * 0.5 - 16]), STEEL); d.rect(-4, -12, 8, 32, SILVER); for (let y = -4; y < 20; y += 3) d.line([[-4, y], [4, y + 1.5]], 0.8, STEEL, { line: 0 }); d.poly(ring(6, 8, 0, 6).map(([x, y]) => [x, (y - 6) * 0.6 + 6]), "#b0b6c0"); d.circle(0, 6, 3, "#8a909a"); }, { box: [-10, -22, 10, 22] }],
    ["spring", C3(3), R3(3), 1, (d) => d.line(Array.from({ length: 22 }, (_, i) => [i % 2 ? 9 : -9, -20 + i * 2]), 2, "#8a909a", { smooth: true }), { box: [-10, -22, 10, 22] }],
    ["cog", C3(4), R3(4), 1, (d) => { d.poly(Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * TAU, r = i % 4 < 2 ? 20 : 15; return [Math.cos(a) * r, Math.sin(a) * r]; }), "#c8a030"); d.circle(0, 0, 5, "#f6f5fa"); }, { box: [-20, -20, 20, 20] }],
    ["pulley", C3(5), R3(5), 1, (d) => { d.line([[0, -24], [0, -10]], 2, "#5a5a64"); d.circle(0, 0, 13, "#8a909a"); d.circle(0, 0, 9, "#b0b6c0"); d.circle(0, 0, 2.5, INK); d.line([[-13, 0], [-13, 24]], 1.4, "#c99a4a", { line: 0 }); d.line([[13, 0], [13, 18]], 1.4, "#c99a4a", { line: 0 }); d.arc(0, 0, 13, Math.PI, TAU, 1.4, "#c99a4a"); d.rect(9, 18, 8, 7, "#5a5a64"); }, { box: [-15, -24, 17, 25] }],
    ["wedge", C3(6), R3(6), 1, (d) => d.poly([[-20, 10], [20, 10], [20, -8]], "#c8945a"), { box: [-20, -10, 20, 12] }],
    ["valve", C3(7), R3(7), 1, (d) => { d.rect(-22, 6, 44, 10, SILVER); d.rect(-8, 0, 16, 18, "#c8a030", { r: 3 }); d.rect(-2, -10, 4, 10, STEEL); d.ell(0, -12, 14, 4, "#d9342c"); }, { box: [-22, -16, 22, 18] }],
    ["bearing", C3(8), R3(8), 1, (d) => { d.circle(0, 0, 18, SILVER); d.circle(0, 0, 9, "#f6f5fa", { edge: STEEL }); d.each(ring(9, 13.5), (x, y) => d.circle(x, y, 3.2, "#e8ecf0", { edge: STEEL })); d.circle(0, 0, 6, "#f6f5fa", { line: 0 }); }, { box: [-18, -18, 18, 18] }],
    ["sheetmetal", C3(9), R3(9), 1, (d) => { d.poly([[-20, -12], [16, -18], [22, 12], [-16, 18]], "#b8c0ca"); d.line([[-14, -8], [10, -12]], 1.4, "#e8eef4", { line: 0 }); d.each([[-16, -9], [16, -14], [18, 9], [-12, 14]], (x, y) => d.circle(x, y, 1.4, "#8a909a", { line: 0 })); }, { box: [-20, -18, 22, 18] }],
    ["wire", C3(10), R3(10), 1, (d) => { for (const r of [16, 13, 10]) d.ell(0, 0, r, r * 0.8, null, { edge: "#c87a3a", line: 1.6 }); d.curve([[14, 6], [18, 14], [12, 22]], 1.6, "#c87a3a", { line: 0 }); }, { box: [-16, -14, 18, 22] }],
    ["pipe", C3(11), R3(11), 1, (d) => { d.rect(-20, -6, 40, 12, "#9aa4ae"); d.ell(20, 0, 3.5, 6, "#5a5a64"); d.ell(20, 0, 2, 4, "#2a2a30", { line: 0 }); d.line([[-18, -3], [18, -3]], 1.2, "#c8d0d8", { line: 0 }); }, { box: [-20, -8, 24, 8] }],
    ["rod", C3(12), R3(12), 1, (d) => { d.g.rotate(-0.7); d.rect(-26, -2.5, 52, 5, "#6a7078", { r: 2 }); }, { box: [-20, -20, 20, 20] }],
    ["cork", C3(13), R3(13), 1, (d) => { d.poly([[-10, -12], [10, -12], [7, 12], [-7, 12]], "#c89a5a"); d.ell(0, -12, 10, 3, "#d8b07a"); d.each([[-4, -4], [3, 2], [-2, 6], [4, -6]], (x, y) => d.circle(x, y, 1, "#a07838", { line: 0 })); }, { box: [-10, -15, 10, 12] }],
    ["lever", C3(14), R3(14), 1, (d) => { d.poly([[-6, 14], [6, 14], [0, 4]], "#5a5a64"); d.line([[-22, 10], [22, -4]], 3, "#b07a44"); d.rect(-22, 2, 8, 7, "#7a7a84", { rot: -0.3 }); d.line([[18, -14], [20, -6]], 2, "#e0525c", { line: 0 }); d.poly([[16, -14], [22, -16], [19, -20]], "#e0525c", { line: 0 }); }, { box: [-22, -20, 22, 14] }],
    ["axle", C3(15), R3(15), 1, (d) => { d.line([[-14, 0], [14, 0]], 3.5, "#6a7078"); for (const x of [-15, 15]) { d.ell(x, 0, 4, 12, INK); d.ell(x, 0, 1.5, 4, SILVER, { line: 0 }); } }, { box: [-20, -12, 20, 12] }],
    ["piston", C3(16), R3(16), 1, (d) => { d.rect(-12, -18, 24, 14, SILVER, { r: 2 }); for (const y of [-14, -10]) d.line([[-12, y], [12, y]], 1, STEEL, { line: 0 }); d.line([[0, -6], [0, 18]], 4, STEEL); d.circle(0, 18, 4, "#8a909a"); d.circle(0, -10, 2, "#8a909a", { line: 0 }); }, { box: [-12, -18, 12, 22] }],
  ],
};

// ---- INDUSTRY: a factory and its conveyor belt, a forklift, barrels, a container; a pylon, solar panels, a wind turbine
const industry = {
  bg(d, P) { d.rect(0, 0, 340, 200, P.dark ? "#3a4a6e" : "#d7ecf8", { line: 0 }); d.rect(0, 178, 340, 22, P.dark ? "#5a5a64" : "#b8b8c0", { line: 0 }); },
  parts: [
    ["turbine", 304, 140, 1, (d) => { d.poly([[-3, 0], [3, 0], [1.5, -100], [-1.5, -100]], WHITE); d.rect(-4, -104, 12, 6, WHITE, { r: 2 }); for (const a of [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6]) d.poly([[0, -101], [Math.cos(a - 0.08) * 40, -101 + Math.sin(a - 0.08) * 40], [Math.cos(a) * 42, -101 + Math.sin(a) * 42], [Math.cos(a + 0.1) * 6, -101 + Math.sin(a + 0.1) * 6]], WHITE, { edge: "#9aa4ae" }); d.circle(0, -101, 3, SILVER); }, { go: [0, 0], box: [-40, -144, 40, 0] }],
    ["pylon", 214, 140, 1, (d) => { d.line([[-12, 0], [0, -96], [12, 0]], 2, "#7a808a"); for (const [y, w] of [[-70, 20], [-50, 16]]) d.line([[-w, y], [w, y]], 2, "#7a808a"); for (let y = -90; y < 0; y += 14) { const w = -y / 8; d.line([[-w, y], [w * 1.1, y + 14]], 0.8, "#7a808a", { line: 0 }); } for (const x of [-20, 20, -16, 16]) d.curve([[x, x * x === 400 ? -70 : -50], [x < 0 ? -60 : 60, (x * x === 400 ? -70 : -50) + 10]], 0.8, INK, { line: 0 }); }, { go: [0, 0], box: [-22, -98, 22, 0] }],
    ["solar", 258, 150, 1, (d) => { d.line([[0, 0], [0, -14]], 2, "#7a808a"); d.poly([[-22, -12], [22, -12], [16, -34], [-16, -34]], "#2a4a8a"); for (const x of [-8, 0, 8]) d.line([[x * 1.25, -12], [x, -34]], 0.6, "#8ab0e0", { line: 0 }); d.line([[-19, -23], [19, -23]], 0.6, "#8ab0e0", { line: 0 }); }, { box: [-22, -34, 22, 0] }],
    ["factory", 0, 0, 1, (d) => {
      for (const x of [26, 46]) { d.rect(x, 40, 12, 60, "#a85a40"); d.rect(x, 46, 12, 4, WHITE, { line: 0 }); }
      d.rect(12, 92, 150, 86, "#c8a080"); for (let i = 0; i < 5; i++) d.poly([[12 + i * 30, 92], [12 + i * 30, 72], [42 + i * 30, 92]], "#9a7a62");
      for (let i = 0; i < 5; i++) d.rect(18 + i * 29, 104, 20, 18, "#bfe3f7", { line: 0.8 }); d.rect(118, 140, 32, 38, "#7a8a9a"); for (let y = 144; y < 178; y += 5) d.line([[118, y], [150, y]], 0.8, "#5a6a7a", { line: 0 });
    }, { go: [0, 0], box: [12, 40, 162, 178] }],
    ["smoke", 0, 0, 1, (d) => { for (const [x, y, r] of [[32, 30, 7], [38, 20, 9], [48, 10, 10], [52, 28, 7], [60, 18, 9]]) d.circle(x, y, r, "#d8dce4", { edge: "#aab0bc" }); }, { go: [4, -3], box: [24, 0, 70, 38] }],
    ["conveyor", 0, 0, 1, (d) => { d.rect(16, 158, 96, 8, "#3a3a44", { r: 4 }); d.each([[22, 162], [40, 162], [58, 162], [76, 162], [94, 162], [106, 162]], (x, y) => d.circle(x, y, 3, SILVER, { line: 0.6 })); for (const x of [24, 104]) d.line([[x, 166], [x, 178]], 3, "#5a5a64"); d.each([[24, 158], [52, 158], [80, 158]], (x, y) => { d.rect(x, y - 14, 18, 14, "#c98a4b"); d.rect(x + 7, y - 14, 4, 14, "#e8c48e", { line: 0 }); }); }, { box: [16, 142, 112, 178] }],
    ["forklift", 196, 178, 1, (d) => {
      d.line([[-30, 0], [-30, -62]], 3, "#5a5a64"); d.line([[-30, -2], [-46, -2]], 3, "#5a5a64"); d.rect(-46, -26, 14, 22, "#c98a4b"); d.rect(-46, -42, 14, 16, "#d99a5b");
      d.rect(-28, -28, 52, 20, "#f4b41a", { r: 3 }); d.line([[-22, -28], [-16, -60], [10, -60], [12, -28]], 2.4, INK); d.rect(10, -40, 14, 12, "#e0a010"); d.rect(-12, -38, 8, 10, INK, { r: 2 });
      d.circle(-16, -6, 7, INK); d.circle(14, -6, 7, INK); d.circle(-16, -6, 2.5, SILVER); d.circle(14, -6, 2.5, SILVER);
    }, { box: [-46, -62, 24, 0] }],
    ["barrel", 246, 178, 1, (d) => { for (const dx of [-11, 11]) { d.rect(dx - 10, -30, 20, 30, "#2f7ab8", { r: 3 }); for (const y of [-22, -9]) d.line([[dx - 10, y], [dx + 10, y]], 1.6, "#1f5a90", { line: 0 }); d.ell(dx, -30, 10, 2.5, "#3f8ac8"); } }, { box: [-22, -34, 22, 0] }],
    ["container", 304, 178, 1, (d) => { d.rect(-36, -40, 72, 40, "#c0392b"); for (let x = -32; x < 36; x += 6) d.line([[x, -38], [x, -2]], 1.2, "#962a1f", { line: 0 }); d.rect(-36, -40, 72, 40, null, { edge: "#7a1f14", line: 1.5 }); }, { box: [-36, -40, 36, 0] }],
  ],
};

// ---- THE COMPUTER DESK: screen, keyboard, speakers, webcam, printer, router, tablet, calculator; sockets on the wall
const desktop = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#2e2a3e" : "#ecebf4", { line: 0 }); d.rect(0, 150, 340, 10, "#a9784b"); d.rect(0, 160, 340, 40, P.dark ? "#3a3448" : "#d8d2e2", { line: 0 });
    d.ell(232, 152, 7, 4, "#5a5a64");
  },
  parts: [
    ["socket", 24, 66, 1, (d) => { d.rect(-12, -12, 24, 24, WHITE, { r: 4, edge: "#b8b8c4" }); d.circle(0, 0, 8, "#f0f0f4", { edge: "#c8c8d0" }); d.circle(-3, 0, 1.6, INK, { line: 0 }); d.circle(3, 0, 1.6, INK, { line: 0 }); }, { go: [0, 0], box: [-12, -12, 12, 12] }],
    ["charger", 54, 66, 1, (d) => { d.rect(-12, -12, 24, 24, WHITE, { r: 4, edge: "#b8b8c4" }); d.rect(-8, -8, 16, 18, "#f8f8fa", { r: 3, edge: "#9a9aa8" }); d.curve([[0, 10], [2, 30], [-14, 50], [-30, 76]], 1.6, "#f0f0f4", { edge: "#9a9aa8" }); }, { box: [-12, -12, 12, 30] }],
    ["plug", 92, 70, 1, (d) => { d.line([[-2, -10], [-2, -16]], 1.6, SILVER, { line: 0 }); d.line([[2, -10], [2, -16]], 1.6, SILVER, { line: 0 }); d.rect(-6, -10, 12, 14, INK, { r: 3 }); }, { box: [-6, -16, 6, 4] }],
    ["cable", 92, 70, 1, (d) => d.curve([[0, 4], [2, 24], [-6, 40], [8, 60], [14, 80]], 2, INK), { go: [0, 0], box: [-8, 4, 16, 80] }],
    ["switch", 246, 56, 1, (d) => { d.rect(-10, -14, 20, 28, WHITE, { r: 3, edge: "#b8b8c4" }); d.rect(-5, -8, 10, 16, "#e8e8ee", { r: 2, edge: "#a8a8b4" }); d.rect(-4, -7, 8, 7, "#d8d8e0", { line: 0 }); }, { go: [0, 0], box: [-10, -14, 10, 14] }],
    ["tablet", 24, 150, 1, (d) => { d.g.rotate(-0.12); d.rect(-14, -46, 28, 44, "#2b2b33", { r: 3 }); d.rect(-12, -44, 24, 38, "#7fb7e0", { line: 0 }); d.each([[-7, -38], [0, -38], [7, -38], [-7, -30], [0, -30]], (x, y, i) => d.rect(x - 2.5, y - 2.5, 5, 5, ["#f4c430", "#e0525c", "#5cb85c", WHITE, "#8e5bc4"][i], { line: 0, r: 1 })); }, { box: [-16, -48, 16, 0] }],
    ["calculator", 56, 150, 1, (d) => { d.rect(-10, -30, 20, 30, "#4a4a58", { r: 3 }); d.rect(-7, -27, 14, 7, "#c8d8b0", { line: 0 }); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) d.rect(-7 + c * 5, -17 + r * 5, 4, 3.6, c === 2 && r === 2 ? "#e8823a" : "#d8d8e0", { line: 0, r: 1 }); }, { box: [-10, -30, 10, 0] }],
    ["speaker", 0, 0, 1, (d) => { for (const x of [92, 226]) { d.rect(x - 10, 104, 20, 46, "#3a3a44", { r: 3 }); d.circle(x, 118, 5, "#5a5a64", { edge: "#1e1e24" }); d.circle(x, 136, 8, "#5a5a64", { edge: "#1e1e24" }); d.circle(x, 136, 3, "#2a2a30", { line: 0 }); } }, { box: [80, 104, 238, 150] }],
    ["monitor", 160, 150, 1, (d) => { d.rect(-6, -26, 12, 24, "#5a5a64"); d.ell(0, -1, 20, 3, "#5a5a64"); d.rect(-52, -110, 104, 86, "#2b2b33", { r: 4 }); d.rect(-48, -106, 96, 74, "#3f7fd8", { line: 0 }); d.rect(-40, -96, 36, 26, WHITE, { line: 0 }); d.rect(4, -96, 36, 10, "#bfe3f7", { line: 0 }); d.rect(4, -82, 36, 10, "#bfe3f7", { line: 0 }); d.rect(-40, -62, 80, 18, "#bfe3f7", { line: 0 }); }, { box: [-52, -110, 52, 0] }],
    ["webcam", 160, 38, 1, (d) => { d.rect(-10, -8, 20, 10, "#2b2b33", { r: 4 }); d.circle(0, -3, 3.5, "#4a6a9a", { edge: "#1a1a20" }); d.circle(7, -5, 1, "#5cd65c", { line: 0 }); }, { box: [-10, -8, 10, 4] }],
    ["keyboard", 160, 166, 1, (d) => { d.poly([[-54, 6], [54, 6], [48, -10], [-48, -10]], "#d8d8e0"); for (let r = 0; r < 3; r++) for (let c = 0; c < 12; c++) { const y = -8 + r * 4.4, sh = (1 - r / 3) * 6; d.rect(-46 + sh * 0.3 + c * 7.8 - r * 0.8, y, 6, 3.4, WHITE, { line: 0.5, r: 0.8 }); } }, { box: [-54, -10, 54, 6] }],
    ["spacebar", 160, 166, 1, (d) => d.rect(-22, 1.4, 44, 3.6, WHITE, { r: 1, edge: "#8a8a98" }), { front: true, box: [-22, 0, 22, 6] }],
    ["usb", 216, 160, 1, (d) => { d.rect(-10, -4, 16, 8, "#3f7fd8", { r: 2 }); d.rect(6, -3, 7, 6, SILVER); d.rect(8, -1.5, 2, 1.5, INK, { line: 0 }); }, { box: [-10, -5, 13, 5] }],
    ["printer", 292, 150, 1, (d) => { d.rect(-6, -60, 22, 16, WHITE, { edge: "#b8b8c4" }); d.rect(-38, -48, 76, 40, "#5a5a68", { r: 5 }); d.rect(-38, -48, 76, 10, "#6a6a78", { r: 5 }); d.rect(-24, -22, 48, 6, "#2b2b33", { line: 0 }); d.rect(-20, -18, 40, 18, WHITE, { edge: "#b8b8c4" }); for (const y of [-12, -8, -4]) d.line([[-14, y], [14, y]], 0.8, "#9a9aa4", { line: 0 }); d.circle(28, -40, 2, "#5cd65c", { line: 0 }); }, { box: [-38, -62, 38, 0] }],
    ["router", 292, 88, 1, (d) => { d.rect(-20, -2, 40, 10, INK, { r: 3 }); d.line([[-14, -2], [-18, -24]], 2, INK); d.line([[14, -2], [18, -24]], 2, INK); d.each([[-10, 3], [-4, 3], [2, 3]], (x, y) => d.circle(x, y, 1.2, "#5cd65c", { line: 0 })); for (const r of [6, 10]) d.arc(0, -10, r, -2.4, -0.74, 1.4, "#3f7fd8"); }, { box: [-20, -26, 20, 8] }],
  ],
};

// ---- GADGETS: little devices, each on its own -------------------------------------------------------------------------
const C5g = (i) => 36 + (i % 5) * 67, R5g = (i) => 36 + Math.floor(i / 5) * 64;
const gadgets = {
  bg: (d, P) => { d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#e8e6ee", { line: 0 }); for (let i = 0; i < 15; i++) d.rect(C5g(i) - 31, R5g(i) - 29, 62, 58, P.dark ? "#34324a" : "#f6f5fa", { r: 6, line: 0 }); },
  parts: [
    ["battery", C5g(0), R5g(0), 1, (d) => { d.rect(-10, -18, 20, 38, "#2b2b33", { r: 3 }); d.rect(-10, -18, 20, 12, "#c8a030", { r: 3 }); d.rect(-4, -22, 8, 4, SILVER); d.text("+", 0, -12, 9, INK); d.text("−", 0, 12, 9, WHITE); }, { box: [-10, -22, 10, 20] }],
    ["torch", C5g(1), R5g(1), 1, (d) => { d.g.rotate(-0.4); d.poly([[-22, -5], [4, -5], [10, -9], [10, 9], [4, 5], [-22, 5]], "#e0525c"); d.rect(-6, -2, 4, 4, "#3a3a44", { line: 0 }); d.poly([[11, -9], [34, -18], [34, 18], [11, 9]], "#fff3a0", { line: 0 }); }, { box: [-22, -20, 30, 16] }],
    ["remote", C5g(2), R5g(2), 1, (d) => { d.rect(-8, -24, 16, 48, "#3a3a44", { r: 5 }); d.circle(0, -16, 3, "#e0302c"); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) d.circle(-4.5 + c * 4.5, -6 + r * 6, 1.6, "#c8c8d4", { line: 0 }); for (const r of [4, 8]) d.arc(0, -26, r, -2.4, -0.74, 1.2, "#e0302c"); }, { box: [-9, -34, 9, 24] }],
    ["drone", C5g(3), R5g(3), 1, (d) => { d.line([[-20, -8], [20, 8]], 2.6, "#5a5a64"); d.line([[-20, 8], [20, -8]], 2.6, "#5a5a64"); for (const [x, y] of [[-20, -8], [20, -8], [-20, 8], [20, 8]]) { d.line([[x, y], [x, y - 6]], 1.4, INK, { line: 0 }); d.ell(x, y - 7, 9, 1.6, "#9aa4ae"); } d.rect(-9, -6, 18, 12, WHITE, { r: 4, edge: "#8a8a98" }); d.circle(0, 8, 3, "#2b2b33"); }, { box: [-29, -16, 29, 14] }],
    ["satellite", C5g(4), R5g(4), 1, (d) => { d.g.rotate(-0.4); for (const s of [-1, 1]) { d.rect(s > 0 ? 10 : -30, -7, 20, 14, "#2a4a8a"); d.line([[s * 20, -7], [s * 20, 7]], 0.6, "#8ab0e0", { line: 0 }); d.line([[s * 4, 0], [s * 10, 0]], 1.4, "#7a808a", { line: 0 }); } d.rect(-6, -8, 12, 16, GOLD, { r: 2 }); d.line([[0, -8], [0, -14]], 1, INK, { line: 0 }); d.ell(0, -16, 5, 2, SILVER); }, { box: [-30, -18, 30, 16] }],
    ["antenna", C5g(5), R5g(5), 1, (d) => { d.line([[0, 24], [0, -20]], 2, "#7a808a"); for (const [y, w] of [[-18, 10], [-10, 14], [-2, 18], [6, 20]]) d.line([[-w, y], [w, y]], 1.6, "#7a808a"); for (const r of [6, 11]) d.arc(0, -22, r, -2.4, -0.74, 1.2, "#3f7fd8"); }, { box: [-20, -34, 20, 24] }],
    ["magnifier", C5g(6), R5g(6), 1, (d) => { d.line([[8, 8], [22, 22]], 5, "#3a3a44"); d.circle(-4, -4, 15, "#d8eef8", { edge: "#5a5a64", line: 3 }); d.arc(-6, -6, 9, 3.4, 4.4, 2, WHITE); }, { box: [-20, -20, 24, 24] }],
    ["binoculars", C5g(7), R5g(7), 1, (d) => { for (const x of [-11, 11]) { d.rect(x - 8, -16, 16, 32, "#3a3a44", { r: 4 }); d.circle(x, 18, 8, "#5a5a64"); d.circle(x, 18, 5, "#7fb7e0", { line: 0 }); } d.rect(-4, -10, 8, 16, "#2b2b33"); }, { box: [-20, -16, 20, 26] }],
    ["projector", C5g(8), R5g(8), 1, (d) => { d.poly([[8, -2], [30, -20], [30, 16]], "#fff7c0", { line: 0 }); d.rect(-24, -10, 34, 20, "#d8d8e0", { r: 4 }); d.circle(4, 0, 6, "#3a3a44"); d.circle(4, 0, 3, "#7fb7e0", { line: 0 }); d.rect(-20, 10, 4, 4, "#5a5a64"); d.rect(-2, 10, 4, 4, "#5a5a64"); }, { box: [-24, -20, 30, 16] }],
    ["extinguisher", C5g(9), R5g(9), 1, (d) => { d.rect(-9, -16, 18, 40, RED, { r: 8 }); d.rect(-6, -2, 12, 12, WHITE, { line: 0 }); d.rect(-3, -24, 6, 8, INK); d.line([[0, -22], [14, -26]], 2.4, INK); d.curve([[3, -18], [14, -10], [16, 6]], 2, INK); }, { box: [-10, -28, 16, 24] }],
    ["smartwatch", C5g(10), R5g(10), 1, (d) => { d.rect(-7, -28, 14, 56, "#3a3a44", { r: 4 }); d.rect(-12, -14, 24, 28, "#2b2b33", { r: 6 }); d.rect(-9, -11, 18, 22, "#14202a", { r: 4, line: 0 }); d.text("12:30", 0, -2, 6, "#5cd65c"); d.line([[-6, 6], [6, 6]], 1.6, "#e0525c", { line: 0 }); }, { box: [-12, -28, 12, 28] }],
    ["chip", C5g(11), R5g(11), 1, (d) => { for (let i = 0; i < 5; i++) { const t = -12 + i * 6; for (const s of [-1, 1]) { d.line([[t, s * 14], [t, s * 20]], 1.6, SILVER, { line: 0 }); d.line([[s * 14, t], [s * 20, t]], 1.6, SILVER, { line: 0 }); } } d.rect(-15, -15, 30, 30, "#2b2b33", { r: 2 }); d.rect(-8, -8, 16, 16, "#4a4a58", { line: 0 }); d.circle(-10, -10, 1.6, "#6a6a78", { line: 0 }); }, { box: [-20, -20, 20, 20] }],
    ["button", C5g(12), R5g(12), 1, (d) => { d.rect(-20, 4, 40, 12, "#3a3a44", { r: 3 }); d.ell(0, 4, 14, 4, "#a81c1c"); d.rect(-14, -6, 28, 10, "#d42a2a", { line: 0 }); d.ell(0, -6, 14, 4.5, "#e84a4a"); }, { go: [0, 3], box: [-20, -11, 20, 16] }],
    ["microphone", C5g(13), R5g(13), 1, (d) => { d.line([[0, 6], [0, 20]], 2, "#5a5a64"); d.ell(0, 22, 12, 3, "#3a3a44"); d.arc(0, -4, 11, 0.2, Math.PI - 0.2, 2, "#5a5a64"); d.rect(-7, -24, 14, 28, "#5a5a64", { r: 7 }); for (let y = -20; y < -2; y += 4) d.line([[-6, y], [6, y]], 0.8, "#8a8a98", { line: 0 }); }, { box: [-12, -24, 12, 25] }],
    ["harddisk", C5g(14), R5g(14), 1, (d) => { d.rect(-18, -22, 36, 44, "#9aa4ae", { r: 3 }); d.circle(-2, -4, 14, "#d8dce4", { edge: "#7a808a" }); d.circle(-2, -4, 3, "#7a808a"); d.line([[12, 14], [0, -2]], 2.4, "#3a3a44"); d.circle(12, 14, 3, "#3a3a44"); }, { box: [-18, -22, 18, 22] }],
  ],
};

// ---- AN APP SCREEN: the icons of the phone and the web ------------------------------------------------------------
const tile = (d, c) => d.rect(-16, -16, 32, 32, c, { r: 8 });
const C6a = (i) => 64 + (i % 6) * 43;
const appscreen = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#2a2838" : "#e8e6ee", { line: 0 }); d.rect(26, 4, 288, 192, "#2b2b33", { r: 14 }); d.rect(32, 10, 276, 180, P.dark ? "#1e2a3e" : "#eef4fb", { r: 10, line: 0 });
    d.text("9:41", 50, 18, 8, P.dark ? "#e8e8f0" : INK);
  },
  parts: [
    ["wifi", 262, 20, 1, (d) => { for (const r of [3, 6, 9]) d.arc(0, 2, r, -2.4, -0.74, 1.6, INK); d.circle(0, 2, 1.2, INK, { line: 0 }); }, { go: [0, 0], box: [-8, -8, 8, 4] }],
    ["bluetooth", 278, 18, 1, (d) => d.line([[-3, -3], [3, 3], [0, 6], [0, -6], [3, -3], [-3, 3]], 1.3, "#3f7fd8", { line: 0 }), { go: [0, 0], box: [-4, -7, 4, 7] }],
    ["batteryicon", 294, 18, 1, (d) => { d.rect(-8, -4, 15, 8, null, { edge: INK, line: 1, r: 1.5 }); d.rect(-6.5, -2.5, 9, 5, "#5cb85c", { line: 0 }); d.rect(7.5, -1.5, 1.5, 3, INK, { line: 0 }); }, { go: [0, 0], box: [-8, -4, 9, 4] }],
    ["search", 170, 42, 1, (d) => { d.rect(-120, -10, 240, 20, WHITE, { r: 10, edge: "#b8c0cc" }); d.circle(-106, -1, 4, null, { edge: "#5a5a64", line: 1.4 }); d.line([[-103, 2], [-100, 5]], 1.4, "#5a5a64", { line: 0 }); d.rect(-92, -2, 60, 3, "#c8d0dc", { line: 0 }); }, { go: [0, 0], box: [-120, -10, 120, 10] }],
    ["folder", C6a(0), 84, 1, (d) => { d.poly([[-16, -12], [-6, -12], [-2, -8], [16, -8], [16, 12], [-16, 12]], "#f4c430"); d.rect(-16, -4, 32, 16, "#f8d860", { r: 1 }); }, { box: [-16, -12, 16, 12] }],
    ["file", C6a(1), 84, 1, (d) => { d.poly([[-11, -15], [5, -15], [12, -8], [12, 15], [-11, 15]], WHITE, { edge: "#8a8a98" }); d.poly([[5, -15], [5, -8], [12, -8]], "#d8d8e0"); for (const y of [-4, 1, 6, 11]) d.line([[-7, y], [8, y]], 1, "#9a9aa8", { line: 0 }); }, { box: [-12, -15, 12, 15] }],
    ["photo", C6a(2), 84, 1, (d) => { tile(d, "#bfe3f7"); d.inside([[-16, -16], [16, -16], [16, 16], [-16, 16]], () => { d.poly([[-16, 16], [-4, -2], [6, 10], [10, 4], [16, 12], [16, 16]], "#5cb85c"); d.circle(8, -7, 4, "#f4c430"); }, { poly: true }); }, { box: [-16, -16, 16, 16] }],
    ["video", C6a(3), 84, 1, (d) => { tile(d, "#e0302c"); d.poly([[-5, -8], [9, 0], [-5, 8]], WHITE, { line: 0 }); }, { box: [-16, -16, 16, 16] }],
    ["emoji", C6a(4), 84, 1, (d) => { d.circle(0, 0, 15, "#f8d040", { edge: "#d8a020" }); d.ell(-5, -4, 2, 3, INK, { line: 0 }); d.ell(5, -4, 2, 3, INK, { line: 0 }); d.arc(0, 1, 8, 0.3, Math.PI - 0.3, 2, "#8a4a1a"); }, { box: [-15, -15, 15, 15] }],
    ["link", C6a(5), 84, 1, (d) => { d.g.rotate(-0.6); d.rect(-16, -5, 18, 10, null, { edge: "#3f7fd8", line: 3, r: 5 }); d.rect(-2, -5, 18, 10, null, { edge: "#3f7fd8", line: 3, r: 5 }); }, { box: [-15, -12, 15, 12] }],
    ["download", C6a(0), 132, 1, (d) => { d.line([[0, -14], [0, 4]], 3.4, "#3f9f5f", { line: 0 }); d.poly([[-8, 0], [8, 0], [0, 9]], "#3f9f5f", { line: 0 }); d.line([[-13, 6], [-13, 13], [13, 13], [13, 6]], 2.4, "#5a5a64", { line: 0 }); }, { box: [-14, -14, 14, 14] }],
    ["upload", C6a(1), 132, 1, (d) => { d.line([[0, 8], [0, -8]], 3.4, "#3f7fd8", { line: 0 }); d.poly([[-8, -4], [8, -4], [0, -13]], "#3f7fd8", { line: 0 }); d.line([[-13, 6], [-13, 13], [13, 13], [13, 6]], 2.4, "#5a5a64", { line: 0 }); }, { box: [-14, -14, 14, 14] }],
    ["password", C6a(2) + 22, 132, 1, (d) => { d.rect(-36, -9, 72, 18, WHITE, { r: 4, edge: "#8a8a98" }); d.rect(-32, -4, 9, 9, "#c8a030", { r: 1.5 }); d.arc(-27.5, -4, 3.4, Math.PI, TAU, 1.4, "#5a5a64"); for (let i = 0; i < 5; i++) d.circle(-14 + i * 9, 0, 2.6, INK, { line: 0 }); }, { box: [-36, -10, 36, 10] }],
    ["gps", C6a(4), 132, 1, (d) => { d.blob([[0, 16], [-10, 0], [-11, -8], [-6, -14], [0, -16], [6, -14], [11, -8], [10, 0]], "#e0302c"); d.circle(0, -6, 4, WHITE, { line: 0 }); }, { box: [-11, -16, 11, 16] }],
    ["zoomin", C6a(5), 120, 1, (d) => { d.circle(-2, -2, 9, WHITE, { edge: "#5a5a64", line: 2 }); d.line([[5, 5], [12, 12]], 3, "#5a5a64", { line: 0 }); d.line([[-6, -2], [2, -2]], 2, "#3f9f5f", { line: 0 }); d.line([[-2, -6], [-2, 2]], 2, "#3f9f5f", { line: 0 }); }, { box: [-12, -12, 13, 13] }],
    ["zoomout", C6a(5), 150, 1, (d) => { d.circle(-2, -2, 9, WHITE, { edge: "#5a5a64", line: 2 }); d.line([[5, 5], [12, 12]], 3, "#5a5a64", { line: 0 }); d.line([[-6, -2], [2, -2]], 2, "#e0302c", { line: 0 }); }, { box: [-12, -12, 13, 13] }],
    ["apps", 0, 0, 1, (d) => d.each([[80, 174], [116, 174], [152, 174], [188, 174]], (x, y, i) => { d.rect(x - 13, y - 13, 26, 26, ["#5cb85c", "#3f7fd8", "#f08a1a", "#8e5bc4"][i], { r: 7 }); d.poly(star(5, 3, 7, x, y), WHITE, { line: 0 }); }), { box: [66, 160, 202, 188] }],
    ["cursor", 220, 172, 1, (d) => d.poly([[0, -12], [0, 8], [5, 3], [9, 11], [12, 9.5], [8, 2], [14, 2]], WHITE, { edge: INK, line: 1.4 }), { box: [0, -12, 14, 12] }],
    ["click", 254, 182, 1, (d) => { for (const a of [-2.6, -2.0, -1.4, -0.8]) d.line([[-2 + Math.cos(a) * 8, -16 + Math.sin(a) * 8], [-2 + Math.cos(a) * 12, -16 + Math.sin(a) * 12]], 1.4, "#3f7fd8", { line: 0 }); d.rect(-5, -16, 6, 16, SKIN, { r: 3, edge: SKE }); d.blob([[-6, -4], [8, -6], [12, 4], [8, 10], [-4, 10], [-8, 4]], SKIN, { edge: SKE }); }, { box: [-14, -30, 12, 10] }],
  ],
};

export const WORK = { trades, jobs, carers, pros, clinic, firstaid, ills, hurts, hairdo, eyemouth, organs, bones, hands, limbs, worksite, bench, hardware, industry, desktop, gadgets, appscreen };
