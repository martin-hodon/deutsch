// pictflags.js -- the COUNTRIES and their people for the dictionary's pictures (engine/pictscenes.js takes them into its
// registry): a country is its FLAG waving on a pole (`flag DE`), its man or woman a figure holding that flag up (`nation
// DE`, `nation DE f`). The flags are the MAP's (../map: flags.js and its language, data/flags/*.txt) -- copied here by
// tools/syncflags.py as engine/flaglib.js and concepts/flags.txt, only those the pictures wave -- drawn once onto a canvas
// and laid on a wavy cloth: a strip of faces across, bent by a travelling wave, the flag's image on each (pictkit's `tex`).
// The codes are the map's: ISO 3166 (DE, GB-SCT), EU.
//
//   useFlags(text)          the definitions (concepts/flags.txt; pictures.js loads them, the checks read the file)
//   FLAGS                   family name -> builder (`flag DE`, `nation FR f`)
//   FLAG_SPECS              family name -> its arguments' words (filled by useFlags)
import { add, sub, cross, unit, TAU, floor, limb } from "./pictkit.js";
import { moving, man, woman, TOWARD } from "./pictworld.js";
import Flags from "./flaglib.js";

let LIB = null;
const CODES = [], PEOPLE = [], IMG = new Map();
export function useFlags(text) {
  LIB = Flags.library(text); IMG.clear();
  CODES.length = PEOPLE.length = 0;                            // (filled in place: pictscenes' SPECS holds these very lists)
  for (const c of LIB.codes) if (/^([A-Z]{2}(-[A-Z]{3})?|EU)$/.test(c)) { CODES.push(c); PEOPLE.push(c, `${c} f`); }
}
// the flag's image, drawn the first time it is seen (240 px high: sharp in a picture's largest flag at twice the pixels)
const imageOf = (code) => () => {
  if (typeof document === "undefined") return null;
  if (!IMG.has(code)) IMG.set(code, LIB.image(code, 240, { dpr: 1 }));
  return IMG.get(code);
};
const NU = 16;
// (the cloth: its corner at `o`, `w` wide, `h` high; at time t a wave runs from the pole outwards, growing with u)
const cloth = (o, w, h, t) => (u, v) => [o[0] + u * w, o[1] - v * h, o[2] + w * 0.09 * u * Math.sin(u * 5.5 - t * TAU)];
function flagAt(code, o, w, t) {   // (`w` its width as a 2:3 flag would be: a squarer one narrower, as high)
  w = Math.min(w, w * 0.667 / LIB.ratio(code));
  const P = cloth(o, w, w * LIB.ratio(code), t), img = imageOf(code), out = [];
  for (let i = 0; i < NU; i++) {
    const a = i / NU, b = (i + 1) / NU, p = [P(a, 0), P(b, 0), P(b, 1), P(a, 1)];
    out.push({ k: "face", n: unit(cross(sub(p[1], p[0]), sub(p[3], p[0]))), col: "#c8c8c8", two: true, smooth: true, p,
      tex: { img, uv: [[a, 0], [b, 0], [b, 1], [a, 1]] } });
  }
  return out;
}

function country(code) {
  if (!LIB?.has(code)) return null;
  return moving(3, (t) => [floor(), limb([-0.5, 0, 0], [-0.5, 1.3, 0], 0.02, "silver"), { k: "ball", c: [-0.5, 1.32, 0], r: 0.035, col: "gold" }, flagAt(code, [-0.48, 1.25, 0], 1.0, t)],
    { at: [0, 0.98, 0], span: 1.9, yaw: 0.2, pitch: 0.06 });
}
function nation(code, f) {
  if (!LIB?.has(code)) return null;
  const body = (f === "f" ? woman : man)(-0.15, 0, { face: TOWARD + 0.25, arms: [0.15, 2.5], elbows: [0.2, 0.25] });
  return moving(3, (t) => {   // (the pole in the raised hand, the flag waving off its top)
    const hand = body.flat(Infinity).filter((it) => it && it.part === "hand").sort((a, b) => b.c[1] - a.c[1])[0].c;
    const top = add(hand, [0.02, 0.45, 0]);
    return [floor(3, 2), body, limb(add(hand, [-0.01, -0.25, 0]), top, 0.014, "wood"), flagAt(code, add(top, [0.01, -0.03, 0]), 0.6, t)];
  }, { at: [0.15, 1.3, 0], span: 4.1, yaw: 0.2, pitch: 0.1 });
}

export const FLAGS = { flag: country, nation };
export const FLAG_SPECS = { flag: CODES, nation: PEOPLE };
