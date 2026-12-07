// pictboards.js -- the BOARDS (engine/pictflat.js: one flat picture of a corner of the vocabulary, its things named
// parts, the one meant lit (moving only where the move is the word), the rest grey): the table laid, the kitchen, fruit, vegetables, meals ... Each
// a background and its parts on a 340 x 200 sheet (y down), each part drawn about its own origin (where it stands: the
// middle of its foot for a thing on a shelf). Colours are the things' own; the page's dark theme only changes the
// backgrounds (bg's P.dark).
//
//   BOARDS          name -> builder (`table knife`, `fruit banana`, `kitchen all`)
//   BOARD_SPECS     name -> its parts and groups (the checks, tools/pictures.html)
import { board, darker, lighter } from "./pictflat.js";
import { HOME } from "./pictboardhome.js";   // (the rooms, the desk, the papers, the tools)
import { OUT } from "./pictboardout.js";     // (clothes and what goes with them, the street, travelling)
import { LAND } from "./pictboardland.js";   // (the country, the meadow close up, space)
import { LIFE } from "./pictboardlife.js";   // (the body, a party, music, play, the classroom, the castle, the town)
import { GROW } from "./pictboardgrow.js";   // (food beyond the table, the farm, the garden and its plants)
import { WORK } from "./pictboardwork.js";   // (the trades and jobs, the hospital, devices and machines)
import { CITY } from "./pictboardcity.js";   // (vehicles, the city's buildings, the home's appliances, more clothes)
import { SOCIETY } from "./pictboardsociety.js";   // (law, politics, the army, religion, the arts, sport, school, money, media)
import { MORE } from "./pictboardmore.js";   // (stones and metals, riding, fishing)
import { PLANTS } from "./pictboardplants.js";   // (2026-12-05: the flower inside, more trees and plants, field work)
import { STUFF } from "./pictboardstuff.js";     // (2026-12-05: fabrics, the door, the desk, the ship's sides)
import { BODYMORE } from "./pictboardbodymore.js";   // (2026-12-05: inside the head and throat, skin troubles, more food)

const SILVER = "#c9cdd4", STEEL = "#dfe2e6", WHITE = "#fbfbf8", WOOD = "#b98757", INK = "#3a3a44";
// (a soft shadow where a thing stands -- drawn in the background, so faded with everything)
const shadows = (d, P, at) => at.forEach(([x, y, r]) => d.ell(x, y, r, r * 0.16, P.dark ? "#18161f" : "#dcd8e6", { line: 0 }));
const plainBg = (P) => (P.dark ? "#2a2838" : "#f3f1f8");

// ---- THE TABLE, LAID (seen from above) ------------------------------------------------------------------------------
// (a table FORK's outline, about its middle: a long handle rounded at its end, narrowing to a slim neck, flaring in a
//  smooth shoulder into the head, four flat tines tapering to round tips with round-bottomed slots between them -- the
//  neck and the tines' root shaded where a real fork bends up, seen from above)
const FORK_TINES = [7.6, 2.55, -2.55, -7.6];
function forkOutline() {
  const R = [], arc = (cx, cy, r, a0, a1, n = 6) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; R.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  const side = [[4.4, 40], [3.7, 20], [2.9, 4], [2.3, -6], [2.5, -12], [4.2, -18], [7.2, -23], [9.1, -27], [9.55, -31]];
  const base = -31, tip = -57, hb = 1.95, ht = 1.3;
  arc(0, 55, 4.6, Math.PI / 2, 0); R.push(...side);
  FORK_TINES.forEach((cx, i) => {
    R.push([cx + hb, base], [cx + (hb + ht) / 2 + 0.05, (base + tip) / 2]); arc(cx, tip, ht, 0, -Math.PI, 7); R.push([cx - (hb + ht) / 2 - 0.05, (base + tip) / 2], [cx - hb, base]);
    const nx = FORK_TINES[i + 1]; if (nx != null) arc((cx - hb + nx + hb) / 2, base, (cx - hb - nx - hb) / 2, 0, Math.PI, 4);
  });
  R.push(...side.slice().reverse().map(([x, y]) => [-x, y])); arc(0, 55, 4.6, Math.PI, Math.PI / 2);
  return R;
}
const table = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, "#c49466", { line: 0 });
    for (let y = 22; y < 200; y += 44) d.line([[0, y], [340, y]], 1.2, "#a97a4f", { line: 0 });
    d.rect(48, 16, 270, 168, "#efe7d8", { r: 10 });
  },
  parts: [
    ["napkin", 92, 112, 1, (d) => { d.poly([[-22, -50], [22, -50], [22, 50], [-22, 50]], "#e9eef8", { r: 4 }); d.line([[-22, 0], [22, 0]], 1, "#c5cfe0", { line: 0 }); }, { go: [0, 0] }],
    ["plate", 172, 100, 1, (d) => { d.circle(0, 0, 60, WHITE, { edge: "#c8c6c0" }); d.circle(0, 0, 43, "#ffffff", { edge: "#dddbd5" }); d.ell(-14, -18, 16, 8, "#ffffff", { line: 0, rot: -0.6 }); }, { go: [0, 0] }],
    ["fork", 92, 112, 1, (d) => {
      const O = forkOutline();
      d.poly(O, SILVER, { line: 0 });
      d.inside(O, () => {
        d.rect(-12, -14, 24, 9, "#a9aeb7", { line: 0 }); d.rect(-12, -18, 24, 4, "#b7bcc4", { line: 0 });   // (the neck where it bends up: in its own shade)
        d.rect(-12, -36, 24, 4, "#b3b8c0", { line: 0 });                                                 // (the tines' root, bending up again)
        d.line([[-1.4, 52], [-1.2, 8], [-0.9, -4]], 1.6, "#eef0f3", { line: 0 });                      // (light along the handle)
        for (const x of FORK_TINES) d.line([[x - 0.5, -40], [x - 0.4, -55]], 0.9, "#f2f4f6", { line: 0 });   // (and along each tine, their tips catching it)
      }, { poly: true });
      d.poly(O, null, { edge: "#8a8f99" });
    }],
    ["knife", 250, 108, 1, (d) => {
      d.rect(-4.5, 4, 9, 54, "#4a4a52", { r: 4 }); d.rect(-5, 0, 10, 6, SILVER, { r: 1 });
      d.blob([[-4, 2], [-4, -30], [-3, -50], [1, -60], [4.5, -52], [4.5, -20], [4.5, 2]], STEEL);
    }],
    ["spoon", 282, 116, 1, (d) => { d.rect(-3, -14, 6, 64, SILVER, { r: 3 }); d.ell(0, -36, 12, 20, SILVER); d.ell(0, -35, 8.5, 15.5, STEEL, { line: 0 }); }],
    ["cup", 296, 44, 1, (d) => {
      d.rect(16, -5, 18, 10, WHITE, { r: 5 }); d.circle(0, 0, 25, WHITE, { edge: "#c8c6c0" });
      d.circle(0, 0, 17, "#ffffff", { edge: "#c8c6c0" }); d.circle(0, 0, 13.5, "#7a4524", { line: 0 }); d.ell(-4, -4, 5, 3, "#a8683e", { line: 0 });
    }],
  ],
  groups: { cutlery: ["fork", "knife", "spoon"] },
};

// ---- THE KITCHEN (a shelf and the counter) --------------------------------------------------------------------------
const kitchen = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, P.dark ? "#3b3846" : "#f2ede3", { line: 0 });
    for (let y = 96; y < 150; y += 13) for (let x = (y / 13) % 2 ? 0 : -13; x < 340; x += 26) d.rect(x + 1, y + 1, 24, 11, P.dark ? "#4a4658" : "#e3eef2", { line: 0, r: 2 });
    d.rect(14, 68, 312, 6, WOOD); d.rect(-2, 150, 344, 10, "#9a7048"); d.rect(-2, 160, 344, 42, P.dark ? "#55506a" : "#e7dfd0");
    for (const x of [0, 85, 170, 255]) { d.rect(x + 5, 166, 75, 30, null, { edge: P.dark ? "#6a6480" : "#cfc5b3", r: 3 }); d.rect(x + 34, 170, 16, 3, "#9aa0a8", { r: 1.5 }); }
  },
  parts: [
    ["honey", 45, 68, 1, (d) => { d.rect(-15, -32, 30, 32, "#e7a12a", { r: 7 }); d.rect(-16, -39, 32, 8, "#c0392b", { r: 2 }); d.poly([[-6, -20], [0, -24], [6, -20], [6, -12], [0, -8], [-6, -12]], "#fbe3a0"); d.ell(-8, -14, 2.5, 8, "#f5c45e", { line: 0 }); }],
    ["salt", 90, 68, 1, (d) => { d.rect(-10, -34, 20, 34, "#eef3f7", { r: 6, edge: "#9aa8b5" }); d.ell(0, -34, 10, 7, SILVER, { a0: Math.PI, a1: 2 * Math.PI, close: true }); for (const x of [-4, 0, 4]) d.circle(x, -37, 0.9, INK, { line: 0 }); d.rect(-7, -22, 14, 20, "#ffffff", { line: 0, r: 3 }); d.text("S", 0, -12, 11, "#5a6b7c"); }],
    ["sugar", 140, 68, 1, (d) => {
      for (const [x, y] of [[-12, -28], [-1, -30], [10, -28], [-6, -38], [5, -39]]) d.rect(x - 5, y - 5, 10, 10, "#ffffff", { edge: "#b9bfc8", r: 1.5 });
      d.poly([[-20, -24], [20, -24], [15, -6], [-15, -6]], "#5d8fd4", { r: 3 }); d.rect(-8, -6, 16, 6, "#4a78b8");
    }],
    ["milk", 190, 68, 1, (d) => { d.poly([[-13, 0], [-13, -36], [-7, -46], [7, -46], [13, -36], [13, 0]], "#ffffff", { edge: "#9aa8b5" }); d.rect(-9, -49, 9, 4, "#ffffff", { edge: "#9aa8b5" }); d.rect(-13, -28, 26, 18, "#3f7fd8", { line: 0 }); d.blob([[-6, -15], [-2, -24], [4, -22], [6, -16], [0, -13]], "#ffffff", { line: 0 }); }],
    ["butter", 240, 68, 1, (d) => { d.ell(0, -3, 24, 5, "#e9eef4", { edge: "#9aa8b5" }); d.rect(-16, -18, 32, 14, "#f7d96a", { r: 2 }); d.poly([[-16, -18], [-10, -23], [22, -23], [16, -18]], "#fbe796"); d.poly([[16, -18], [22, -23], [22, -9], [16, -4]], "#e3bf45"); }],
    ["jam", 290, 68, 1, (d) => { d.rect(-12, -28, 24, 28, "#b0213a", { r: 6 }); d.rect(-13, -34, 26, 7, "#f2f2f2", { r: 2 }); d.rect(-8, -20, 16, 11, "#fbefe0", { line: 0, r: 2 }); }, { go: [0, -5] }],
    ["pot", 46, 150, 1, (d) => {
      d.rect(-36, -30, 10, 6, "#6d757e", { r: 3 }); d.rect(26, -30, 10, 6, "#6d757e", { r: 3 });
      d.rect(-28, -38, 56, 38, "#9aa3ad", { r: 4 }); d.ell(0, -38, 30, 6, "#b6bec7"); d.rect(-5, -48, 10, 7, "#4a4a52", { r: 3 });
      d.curve([[-6, -54], [-10, -64], [-4, -74]], 2, "#c8d0d8", { line: 0 }); d.curve([[6, -56], [2, -66], [8, -76]], 2, "#c8d0d8", { line: 0 });
    }],
    ["pan", 108, 150, 1, (d) => { d.line([[24, -12], [56, -20]], 6, "#3a3a40"); d.poly([[-28, -14], [28, -14], [22, 0], [-22, 0]], "#45454d", { r: 3 }); d.ell(0, -14, 28, 4.5, "#5c5c66"); d.ell(-2, -15, 10, 2.5, "#f7d24a", { line: 0 }); d.circle(-2, -15, 3, "#f5a623", { line: 0 }); }],
    ["bread", 186, 150, 1, (d) => { d.blob([[-28, 0], [-30, -14], [-20, -28], [0, -32], [20, -28], [30, -14], [28, 0]], "#c98a4b"); for (const x of [-14, -2, 10]) d.curve([[x - 4, -24], [x + 4, -14]], 2.5, "#e9b77a", { line: 0 }); }],
    ["bottle", 236, 150, 1, (d) => { d.poly([[-11, 0], [-11, -42], [-4, -54], [-4, -70], [4, -70], [4, -54], [11, -42], [11, 0]], "#3f8f5a", { r: 4 }); d.rect(-5, -74, 10, 6, "#c0392b", { r: 1 }); d.rect(-11, -32, 22, 16, "#f4ecd6", { line: 0 }); d.rect(-7, -60, 3, 50, "#7cc39a", { line: 0, r: 1.5 }); }],
    ["glass", 270, 150, 1, (d) => { d.poly([[-12, -40], [12, -40], [9, 0], [-9, 0]], "#e8f4fb", { edge: "#8fb4cc" }); d.poly([[-11, -28], [11, -28], [9, 0], [-9, 0]], "#86c3ea", { line: 0 }); d.line([[-7, -36], [-5, -6]], 2, "#ffffff", { line: 0 }); }],
    ["juice", 304, 150, 1, (d) => { d.poly([[-12, -40], [12, -40], [9, 0], [-9, 0]], "#fff6e8", { edge: "#d1a46a" }); d.poly([[-11, -30], [11, -30], [9, 0], [-9, 0]], "#f59a23", { line: 0 }); d.ell(10, -40, 7, 7, "#f7c13c", { a0: Math.PI, a1: 2 * Math.PI, close: true }); d.line([[2, -48], [-3, -12]], 2.5, "#e0525c", { line: 0 }); }],
  ],
};

// ---- FRUIT (two rows on a shelf) ------------------------------------------------------------------------------------
const fruitBg = (d, P, row1, row2) => {
  d.rect(0, 0, 340, 200, plainBg(P), { line: 0 });
  d.rect(10, 94, 320, 5, WOOD, { line: 0, r: 2 }); d.rect(10, 184, 320, 5, WOOD, { line: 0, r: 2 });
  shadows(d, P, [...row1.map((x) => [x, 94, 24]), ...row2.map((x) => [x, 184, 24])]);
};
const fruit = {
  bg: (d, P) => fruitBg(d, P, [44, 110, 176, 240, 300], [44, 110, 176, 240, 300]),
  parts: [
    ["watermelon", 44, 94, 1, (d) => { d.ell(0, -30, 34, 30, "#3e8e3a", { a0: 0, a1: Math.PI, close: true }); d.ell(0, -30, 30, 26, "#f2f5dc", { a0: 0, a1: Math.PI, close: true, line: 0 }); d.ell(0, -30, 27, 23, "#e8434d", { a0: 0, a1: Math.PI, close: true, line: 0 }); d.each([[-14, -22], [-4, -16], [8, -20], [16, -26], [0, -26], [-20, -28]], (x, y) => d.ell(x, y, 1.6, 2.6, "#2a1a1a", { line: 0 })); }],
    ["banana", 110, 94, 1, (d) => {
      d.blob([[-34, -40], [-26, -22], [-8, -12], [12, -12], [28, -22], [34, -38], [30, -36], [18, -24], [0, -20], [-16, -24], [-28, -36]], "#f2cf3a");
      d.circle(-34, -40, 2.5, "#5a4220", { line: 0 }); d.rect(30, -44, 5, 8, "#7a6a2a", { r: 1.5 });
    }],
    ["grapes", 176, 94, 1, (d) => {
      d.curve([[0, -50], [2, -58], [6, -62]], 2.5, "#6b4a2a"); d.blob([[4, -56], [16, -64], [24, -58], [14, -50]], "#5aa64a");
      for (const [n, y] of [[4, -44], [3, -33], [2, -22], [1, -11]]) for (let i = 0; i < n; i++) d.circle((i - (n - 1) / 2) * 13, y, 7.5, "#7b3f99");
    }],
    ["apple", 240, 94, 1, (d) => {
      d.blob([[-4, -46], [-16, -48], [-26, -36], [-26, -16], [-14, -1], [0, -3], [14, -1], [26, -16], [26, -36], [16, -48], [4, -46], [0, -42]], "#d8362f");
      d.line([[0, -42], [3, -54]], 3, "#6b4a2a"); d.blob([[3, -50], [12, -58], [20, -54], [10, -48]], "#5aa64a"); d.ell(-12, -32, 4, 7, "#ef7a6e", { line: 0, rot: 0.4 });
    }],
    ["pear", 300, 94, 1, (d) => {
      d.blob([[0, -58], [-7, -54], [-9, -40], [-20, -26], [-22, -12], [-12, -1], [0, 0], [12, -1], [22, -12], [20, -26], [9, -40], [7, -54]], "#c4cf3c");
      d.line([[0, -56], [-2, -66]], 3, "#6b4a2a"); d.ell(-9, -20, 3.5, 7, "#e1e88a", { line: 0 });
    }],
    ["orange", 44, 184, 1, (d) => { d.circle(0, -24, 24, "#f38f22"); d.each([[-8, -32], [6, -36], [10, -20], [-6, -14], [0, -26]], (x, y) => d.circle(x, y, 0.9, "#cc6f10", { line: 0 })); d.blob([[0, -48], [10, -56], [16, -50], [6, -46]], "#5aa64a"); d.ell(-9, -32, 4, 6, "#f9b260", { line: 0, rot: 0.5 }); }],
    ["lemon", 110, 184, 1, (d) => { d.blob([[-32, -20], [-22, -34], [0, -38], [22, -34], [32, -20], [22, -6], [0, -2], [-22, -6]], "#f4da36"); d.ell(-8, -28, 8, 3.5, "#fbeb8a", { line: 0, rot: -0.2 }); }],
    ["cherry", 176, 184, 1, (d) => {
      d.curve([[-12, -18], [-6, -40], [4, -56]], 2, "#6b4a2a"); d.curve([[12, -14], [10, -38], [4, -56]], 2, "#6b4a2a"); d.blob([[4, -56], [16, -60], [22, -52], [10, -50]], "#5aa64a");
      d.circle(-12, -12, 12, "#b3122e"); d.circle(12, -11, 12, "#a10f28"); d.ell(-16, -16, 3, 4, "#e05468", { line: 0 }); d.ell(8, -15, 3, 4, "#e05468", { line: 0 });
    }],
    ["strawberry", 240, 184, 1, (d) => {
      d.blob([[0, 0], [-14, -12], [-21, -30], [-14, -42], [0, -44], [14, -42], [21, -30], [14, -12]], "#e0312f");
      d.each([[-8, -32], [0, -36], [8, -32], [-11, -22], [-3, -24], [5, -24], [12, -22], [-6, -12], [3, -12], [0, -6]], (x, y) => d.ell(x, y, 1, 1.6, "#f7d84a", { line: 0 }));
      d.poly([[-16, -44], [-6, -46], [0, -54], [6, -46], [16, -44], [6, -40], [0, -42], [-6, -40]], "#3f9a3a");
    }],
    ["pineapple", 300, 184, 1, (d) => {
      for (const a of [-0.5, -0.2, 0.1, 0.4]) d.blob([[0, -46], [Math.sin(a) * 26, -46 - Math.cos(a) * 26], [Math.sin(a) * 8, -48]], "#4b9a3a");
      const body = [[0, -48], [-17, -40], [-19, -18], [-12, -2], [0, 0], [12, -2], [19, -18], [17, -40]];
      d.blob(body, "#d9a332");
      d.inside(body, () => { for (let i = -4; i <= 4; i++) { d.line([[i * 8 - 12, -50], [i * 8 + 12, 2]], 1, "#a87a1e", { line: 0 }); d.line([[i * 8 + 12, -50], [i * 8 - 12, 2]], 1, "#a87a1e", { line: 0 }); } });
    }],
  ],
};

// ---- VEGETABLES -----------------------------------------------------------------------------------------------------
const veg = {
  bg: (d, P) => fruitBg(d, P, [78, 182, 280], [44, 110, 176, 240, 300]),
  parts: [
    ["carrot", 78, 94, 1, (d) => {
      for (const [a, l] of [[-0.5, 22], [-0.15, 26], [0.2, 20]]) d.blob([[-36, -18], [-36 - Math.cos(a) * l - 4, -18 + Math.sin(a) * l * 0.6 - 4], [-36 - Math.cos(a) * l, -18 + Math.sin(a) * l * 0.6 + 4]], "#4f9e3a");
      d.blob([[-36, -26], [-20, -26], [0, -23], [22, -18], [40, -12], [22, -7], [0, -4], [-20, -4], [-36, -8], [-39, -17]], "#f08a2c");
      for (const [x, y] of [[-24, -22], [-10, -9], [6, -20], [18, -10]]) d.line([[x, y], [x + 6, y + 1]], 1.4, "#c8661a", { line: 0 });
    }],
    ["cucumber", 182, 94, 1, (d) => { d.blob([[-42, -14], [-30, -24], [0, -26], [30, -22], [44, -12], [30, -4], [0, -2], [-30, -4]], "#3f8a32"); d.each([[-26, -16], [-10, -20], [6, -14], [20, -18], [32, -12], [-14, -9], [12, -8]], (x, y) => d.circle(x, y, 1.3, "#a5d48a", { line: 0 })); d.ell(-4, -20, 22, 2.5, "#6cb055", { line: 0 }); }],
    ["salad", 280, 94, 1, (d) => {
      d.blob([[-34, -4], [-38, -24], [-26, -40], [-10, -46], [6, -40], [-6, -22], [-14, -4]], "#7fbf4f"); d.blob([[34, -4], [38, -24], [26, -40], [10, -46], [-6, -40], [6, -22], [14, -4]], "#73b444");
      d.blob([[-20, 0], [-22, -22], [-8, -38], [8, -38], [22, -22], [20, 0]], "#a6d86f"); d.curve([[0, -2], [0, -20], [-4, -34]], 1.5, "#d8efb0", { line: 0 }); d.curve([[0, -16], [-12, -26]], 1.2, "#d8efb0", { line: 0 }); d.curve([[0, -12], [12, -24]], 1.2, "#d8efb0", { line: 0 });
    }],
    ["tomato", 44, 184, 1, (d) => { d.blob([[-24, -22], [-20, -38], [-6, -44], [6, -44], [20, -38], [24, -22], [16, -4], [0, 0], [-16, -4]], "#e5392f"); d.poly([[0, -50], [3, -44], [12, -46], [5, -40], [8, -34], [0, -38], [-8, -34], [-5, -40], [-12, -46], [-3, -44]], "#3f9a3a"); d.ell(-11, -32, 4, 6, "#f27a6e", { line: 0, rot: 0.5 }); }],
    ["potato", 110, 184, 1, (d) => { d.blob([[-28, -14], [-22, -30], [-4, -34], [16, -32], [28, -20], [24, -4], [4, 0], [-18, -2]], "#c9a26b"); d.each([[-14, -20], [4, -26], [14, -12], [-4, -8]], (x, y) => d.ell(x, y, 2.2, 1.4, "#8c6a3c", { line: 0 })); }],
    ["onion", 176, 184, 1, (d) => { d.blob([[0, -54], [-6, -40], [-22, -28], [-20, -8], [0, 0], [20, -8], [22, -28], [6, -40]], "#c98a3e"); for (const x of [-8, 0, 8]) d.curve([[0, -46], [x * 1.4, -24], [x * 0.6, -4]], 1.2, "#a86a24", { line: 0 }); }],
    ["pepper", 240, 184, 1, (d) => { d.blob([[-20, -36], [-22, -16], [-12, 0], [0, -6], [12, 0], [22, -16], [20, -36], [0, -40]], "#d8261f"); d.curve([[0, -38], [2, -48], [8, -52]], 4, "#3f9a3a"); d.ell(-11, -24, 3, 8, "#f06a5e", { line: 0 }); }],
    ["mushroom", 300, 184, 1, (d) => { d.rect(-7, -26, 14, 26, "#efe4cf", { r: 5 }); d.blob([[-26, -24], [-22, -40], [0, -48], [22, -40], [26, -24]], "#b5713a"); d.each([[-12, -36], [6, -40], [14, -30]], (x, y) => d.ell(x, y, 3, 2, "#e6c49a", { line: 0 })); }],
  ],
};

// ---- MEALS ----------------------------------------------------------------------------------------------------------
const meal = {
  bg: (d, P) => fruitBg(d, P, [44, 110, 176, 240, 300], [44, 110, 176, 240, 300]),
  parts: [
    ["pizza", 40, 94, 0.88, (d) => {
      d.ell(0, -22, 34, 18, "#d9a24e"); d.ell(0, -23, 28, 14, "#f4c84e", { line: 0 }); d.ell(0, -23, 28, 14, null, { edge: "#d8432f", line: 1.5 });
      d.each([[-14, -26], [2, -30], [14, -22], [-4, -18], [16, -30], [-18, -18]], (x, y) => d.ell(x, y, 5, 3, "#c0392b"));
      d.each([[-8, -30], [8, -16]], (x, y) => d.ell(x, y, 3, 1.6, "#4f9e3a", { line: 0 }));
    }],
    ["sandwich", 106, 94, 0.88, (d) => {
      d.rect(-30, -12, 60, 11, "#e2b77a", { r: 5 }); d.rect(-28, -18, 56, 7, "#f08cb4", { r: 2 }); d.rect(-29, -23, 58, 6, "#f5d04a", { r: 1 });
      d.blob([[-32, -24], [-24, -30], [-14, -24], [-4, -30], [6, -24], [16, -30], [26, -24], [32, -28], [30, -22], [-30, -22]], "#7fbf4f");
      d.blob([[-30, -30], [-28, -42], [0, -46], [28, -42], [30, -30]], "#e2b77a"); d.each([[-12, -38], [2, -40], [14, -37]], (x, y) => d.ell(x, y, 1.6, 1, "#fff1d6", { line: 0 }));
    }],
    ["soup", 172, 94, 0.88, (d) => {
      d.ell(0, -30, 32, 8, "#e88a2f"); d.ell(0, -30, 32, 30, "#e9eef4", { a0: 0, a1: Math.PI, close: true, edge: "#9aa8b5" }); d.rect(-14, -3, 28, 4, "#cfd8e2", { r: 2 });
      d.each([[-12, -32], [6, -28], [14, -32]], (x, y) => d.circle(x, y, 2.5, "#f5c84e", { line: 0 })); d.line([[18, -32], [36, -54]], 4, SILVER);
      for (const x of [-10, 4]) d.curve([[x, -42], [x - 4, -52], [x + 2, -62]], 2, "#c8d0d8", { line: 0 });
    }],
    ["rice", 236, 94, 0.88, (d) => {
      d.blob([[-26, -28], [-20, -42], [0, -48], [20, -42], [26, -28]], "#fbfbf6", { edge: "#c8c6c0" });
      d.each([[-12, -36], [-2, -42], [8, -38], [16, -32], [-18, -31], [0, -33], [-8, -40]], (x, y) => d.ell(x, y, 2.6, 1.2, "#e3e0d6", { line: 0, rot: x * 0.1 }));
      d.ell(0, -28, 30, 26, "#ffffff", { a0: 0, a1: Math.PI, close: true, edge: "#9aa8b5" }); d.rect(-30, -24, 60, 4, "#3f7fd8", { line: 0 }); d.rect(-12, -3, 24, 4, "#cfd8e2", { r: 2 });
      d.line([[14, -40], [40, -64]], 2.5, "#b5713a"); d.line([[18, -38], [44, -58]], 2.5, "#b5713a");
    }],
    ["sausage", 302, 94, 0.88, (d) => { d.ell(0, -8, 34, 6, "#e9eef4", { edge: "#9aa8b5" }); d.blob([[-30, -18], [-20, -28], [0, -30], [20, -28], [30, -18], [20, -14], [0, -16], [-20, -14]], "#b5532e"); d.blob([[-28, -30], [-20, -40], [0, -42], [20, -40], [28, -30], [20, -26], [0, -28], [-20, -26]], "#c4633a"); for (const x of [-10, 4, 16]) d.line([[x - 3, -38], [x + 3, -32]], 1.5, "#7a3418", { line: 0 }); }],
    ["cheese", 44, 184, 1, (d) => { d.poly([[-30, -4], [30, -4], [30, -30], [-30, -16]], "#f5c842"); d.poly([[-30, -16], [30, -30], [24, -36]], "#fbe07a"); d.each([[-12, -14], [8, -18], [20, -10], [-2, -8]], (x, y) => d.circle(x, y, 3.2, "#d9a520", { line: 0 })); }],
    ["egg", 110, 184, 1, (d) => { d.blob([[0, -46], [-14, -36], [-18, -18], [-12, -3], [0, 0], [12, -3], [18, -18], [14, -36]], "#f3e1c4"); d.ell(-6, -32, 3, 6, "#fbf2e2", { line: 0 }); }],
    ["icecream", 176, 184, 1, (d) => {
      d.poly([[-14, -34], [14, -34], [0, 0]], "#e2b06a"); d.line([[-8, -28], [4, -10]], 1, "#b5803a", { line: 0 }); d.line([[8, -28], [-4, -10]], 1, "#b5803a", { line: 0 });
      d.circle(0, -42, 13, "#f5a3c4"); d.circle(0, -60, 11, "#7a4524"); d.circle(3, -73, 3, "#d12a3a");
    }],
    ["chocolate", 240, 184, 1, (d) => { d.rect(-28, -42, 40, 40, "#6b3a1e", { r: 2 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) d.rect(-26 + i * 12.6, -40 + j * 12.6, 11, 11, "#7d4626", { r: 1.5, edge: "#55290f" }); d.poly([[2, -44], [30, -44], [30, -2], [2, -2], [8, -24]], "#c0392b"); d.rect(14, -32, 10, 18, "#f4d35e", { line: 0, r: 1 }); }],
    ["cake", 300, 184, 1, (d) => { d.rect(-28, -30, 56, 28, "#f2d3a8", { r: 3 }); d.rect(-28, -18, 56, 5, "#e0525c", { line: 0 }); d.blob([[-30, -30], [-28, -38], [28, -38], [30, -30], [20, -26], [10, -30], [0, -26], [-10, -30], [-20, -26]], "#fdf3f6"); d.circle(0, -42, 5, "#d12a3a"); d.ell(0, -1, 34, 4, "#e9eef4", { edge: "#9aa8b5" }); }],
  ],
};

// ---- THE FLAT SHAPES (a sheet of them, drawn flat -- not lying on a floor in 3-D): the plane figures, their kinds
//      (symmetric, convex, an outline), the patterns, the lines; four rows of eight, each about its own middle
const sp = (n, r, a0 = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [Math.cos(a0 + i / n * 2 * Math.PI) * r, Math.sin(a0 + i / n * 2 * Math.PI) * r]);
const SH = { red: "#e0525c", orange: "#f08c3a", yellow: "#f2c230", green: "#4caf6a", teal: "#1aa39a", blue: "#3f7fd9", purple: "#8a5bd1", ink: "#3a3a44", wood: "#b98757" };
const starPts = (R = 21, r = 9, dy = 2) => Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? r : R, a = -Math.PI / 2 + i / 10 * 2 * Math.PI; return [Math.cos(a) * q, Math.sin(a) * q + dy]; });
const holed = (d, col, outer, inner) => { d.g.beginPath(); outer(); inner(); d.g.fillStyle = d.C(col); d.g.fill("evenodd"); };
const SHAPES = [
  // (the round ones, then the corners)
  ["circle", (d) => d.circle(0, 0, 18, SH.red)],
  ["oval", (d) => d.ell(0, 0, 20, 12, SH.teal)],
  ["ring", (d) => { holed(d, SH.orange, () => d.g.arc(0, 0, 18, 0, 2 * Math.PI), () => { d.g.moveTo(10, 0); d.g.arc(0, 0, 10, 0, 2 * Math.PI); }); d.circle(0, 0, 18, null, { edge: "#a85f24" }); d.circle(0, 0, 10, null, { edge: "#a85f24" }); }],
  ["dot", (d) => d.circle(0, 0, 5, SH.ink)],
  ["triangle", (d) => d.poly(sp(3, 21).map(([x, y]) => [x, y + 4]), SH.yellow)],
  ["square", (d) => d.rect(-16, -16, 32, 32, SH.orange)],
  ["rectangle", (d) => d.rect(-20, -11, 40, 22, SH.green)],
  ["trapezoid", (d) => d.poly([[-20, 13], [20, 13], [10, -13], [-10, -13]], SH.purple)],
  ["rhombus", (d) => d.poly([[0, -20], [14, 0], [0, 20], [-14, 0]], SH.red)],
  ["parallelogram", (d) => d.poly([[-20, 12], [10, 12], [20, -12], [-10, -12]], SH.blue)],
  ["hexagon", (d) => d.poly(sp(6, 19), SH.teal)],
  ["star", (d) => d.poly(starPts(), SH.yellow)],
  ["cross", (d) => d.poly([[-6, -19], [6, -19], [6, -6], [19, -6], [19, 6], [6, 6], [6, 19], [-6, 19], [-6, 6], [-19, 6], [-19, -6], [-6, -6]], SH.red)],
  ["frame", (d) => { holed(d, SH.wood, () => d.g.rect(-18, -18, 36, 36), () => d.g.rect(-11, -11, 22, 22)); d.rect(-18, -18, 36, 36, null, { edge: "#7a5530" }); d.rect(-11, -11, 22, 22, null, { edge: "#7a5530" }); }],
  ["circumcircle", (d) => { d.poly(sp(3, 19), SH.yellow); d.circle(0, 0, 19, null, { edge: SH.red, line: 2.5 }); }],
  ["incircle", (d) => { d.poly(sp(3, 22).map(([x, y]) => [x, y + 2]), SH.yellow); d.circle(0, 2, 11, null, { edge: SH.red, line: 2.5 }); }],
  // (what a shape is like: its two halves alike or not, bulging out or in, only its edge)
  ["symmetric", (d) => { d.blob([[0, -16], [12, -20], [20, -8], [12, 4], [18, 14], [6, 16], [0, 8], [-6, 16], [-18, 14], [-12, 4], [-20, -8], [-12, -20]], SH.purple); d.line([[0, -22], [0, 22]], 1.5, SH.ink, { line: 0, dash: [3, 3] }); }],
  ["asymmetric", (d) => d.blob([[-4, -18], [14, -14], [20, 2], [6, 6], [10, 18], [-10, 14], [-18, 2], [-14, -10]], SH.green)],
  ["convex", (d) => d.blob([[-18, 10], [-14, -8], [0, -16], [14, -8], [18, 10], [0, 14]], SH.blue)],
  ["concave", (d) => d.poly([[-18, -16], [-6, 4], [6, 4], [18, -16], [18, 16], [-18, 16]].map(([x, y], i) => [x, y]), SH.orange)],
  ["outline", (d) => d.poly(starPts(), null, { edge: SH.ink, line: 2.5 })],
  ["stripes", (d) => [0, 1, 2, 3].forEach((i) => d.rect(-20, -17 + i * 9.5, 40, 5.5, i % 2 ? SH.blue : SH.green, { line: 0 }))],
  ["grid", (d) => [-2, -1, 0, 1, 2].forEach((i) => { d.line([[i * 9, -18], [i * 9, 18]], 1.6, SH.ink, { line: 0 }); d.line([[-18, i * 9], [18, i * 9]], 1.6, SH.ink, { line: 0 }); })],
  ["pattern", (d) => { for (let i = 0; i < 16; i++) { const x = (i % 4 - 1.5) * 10, y = (Math.floor(i / 4) - 1.5) * 10; if ((i + Math.floor(i / 4)) % 2) d.rect(x - 3, y - 3, 6, 6, SH.purple, { line: 0 }); else d.circle(x, y, 3.2, SH.teal, { line: 0 }); } }],
  // (the lines)
  ["line", (d) => d.line([[-19, 10], [19, -10]], 3, SH.ink, { line: 0 })],
  ["curve", (d) => d.curve([[-19, 8], [-8, -10], [8, -10], [19, 8]], 3, SH.blue, { line: 0 })],
  ["arc", (d) => d.arc(0, 8, 18, Math.PI, 2 * Math.PI, 3, SH.red)],
  ["wave", (d) => d.line(Array.from({ length: 33 }, (_, i) => [-20 + i * 40 / 32, -7 * Math.sin(i / 32 * 4 * Math.PI)]), 3, SH.teal, { line: 0 })],
  ["spiral", (d) => d.line(Array.from({ length: 80 }, (_, i) => { const a = i / 79 * 5 * Math.PI, r = 2 + 16 * i / 79; return [Math.cos(a) * r, Math.sin(a) * r]; }), 2.5, SH.purple, { line: 0 })],
  ["zigzag", (d) => d.line(Array.from({ length: 7 }, (_, i) => [-20 + i * 6.67, i % 2 ? 9 : -9]), 3, SH.orange, { line: 0 })],
  ["angle", (d) => { d.line([[18, -14], [-16, 12], [20, 12]], 3, SH.ink, { line: 0 }); d.arc(-16, 12, 12, -0.63, 0, 1.5, SH.red); }],
  ["loop", (d) => d.curve([[-20, 12], [-4, 6], [8, -8], [0, -18], [-8, -8], [4, 6], [20, 12]], 3, SH.green, { line: 0 })],
];
const shapes = {
  bg(d, P) {
    d.rect(0, 0, 340, 200, plainBg(P), { line: 0 });
    for (const y of [51, 100, 149]) d.line([[10, y], [330, y]], 1, P.dark ? "#3a3848" : "#e2deeb", { line: 0 });
  },
  parts: SHAPES.map(([id, draw], i) => [id, 23 + (i % 8) * 42, 26 + Math.floor(i / 8) * 49, 0.85, draw]),
  groups: { plane: ["circle", "oval", "triangle", "square", "rectangle", "trapezoid", "rhombus", "parallelogram", "hexagon", "star"], lines: ["line", "curve", "arc", "wave", "spiral", "zigzag", "angle", "loop"] },
};

const DEFS = { table, kitchen, fruit, veg, meal, shapes, ...HOME, ...OUT, ...LAND, ...LIFE, ...GROW, ...WORK, ...CITY, ...SOCIETY, ...MORE, ...PLANTS, ...STUFF, ...BODYMORE };
export const BOARDS = Object.fromEntries(Object.keys(DEFS).map((k) => [k, board(DEFS, k)]));
export const BOARD_SPECS = Object.fromEntries(Object.entries(DEFS).map(([k, B]) => [k, ["all", ...B.parts.map((p) => p[0]), ...Object.keys(B.groups ?? {})]]));
