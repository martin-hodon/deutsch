// coatpat.js -- the COATS of the game's animals (../multiverse/coatpat.js: WGSL its shaders paint per pixel), ported to
// plain JS for the pictures' painter (pictkit.js paints them into a patterned ellipsoid or pill, pixel by pixel, once:
// the animals' pictures are still). Only the coats that make an animal what it is:
//   3 STRIPES (a tiger's)  4 BANDS (a zebra's)  24 TABBY (a house cat's: the stripes darkened from the coat)
//   5 PATCHES (a giraffe's)  18 ROSETTES (a leopard's)  21 SPOTS (a cheetah's)
//   and the SOLID ones, in the rest pose's space (2026-11-22): 38 ANTEATER 39 SKUNK 41 ORCA 44 BADGER 45 WEASEL
//   60/61 SEAL 62 WALRUS 63 LYNX 64/65 PANDA
// Given p, the point in its shape's pattern frame and r that shape's radius (both over the body's pattern scale, as the
// game lays them: tools/syncbeasts.mjs bakes the frames), and px the pixel's size in those units; returns the colour
// over `col` ([r, g, b] 0..1, sRGB) and how much of it covers the pixel. The arithmetic is the game's, line for line.
//
//   coatAt(id, p, r, px, col) -> [r, g, b, a] | null      (null: a coat not ported -- the shape keeps its own colour)

const fract = (x) => x - Math.floor(x);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const f32 = Math.fround;
// (the shaders' hash: fract(sin(dot) * big) -- in f32 on the GPU; float64 here gives other numbers, which is fine:
//  the same kind of noise, not the same stripes)
const hash33 = (x, y, z) => [fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.55), fract(Math.sin(x * 269.5 + y * 183.3 + z * 246.1) * 43758.55), fract(Math.sin(x * 113.5 + y * 271.9 + z * 124.6) * 43758.55)];
const h11 = (x) => fract(Math.sin(x * 91.37 + 1.73) * 43758.5453);
function vn3(x, y, z) {
  const gx = Math.floor(x), gy = Math.floor(y), gz = Math.floor(z);
  let fx = x - gx, fy = y - gy, fz = z - gz; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const h = (i, j, k) => hash33(gx + i, gy + j, gz + k)[0];
  return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), fx), mix(h(0, 1, 0), h(1, 1, 0), fx), fy), mix(mix(h(0, 0, 1), h(1, 0, 1), fx), mix(h(0, 1, 1), h(1, 1, 1), fx), fy), fz);
}
// the nearest point of a jittered grid, and (w) the second nearest's distance less the nearest's
function vor3(x, y, z) {
  const gx = Math.floor(x), gy = Math.floor(y), gz = Math.floor(z);
  let s1 = 9, s2 = 9, fp = [0, 0, 0];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
    const c = [gx + i, gy + j, gz + k], h = hash33(...c), f = [c[0] + 0.1 + h[0] * 0.8, c[1] + 0.1 + h[1] * 0.8, c[2] + 0.1 + h[2] * 0.8];
    const d = Math.hypot(f[0] - x, f[1] - y, f[2] - z);
    if (d < s1) { s2 = s1; s1 = d; fp = f; } else if (d < s2) s2 = d;
  }
  return [...fp, s2 - s1];
}

// a tiger's (zebra 0) or a zebra's (zebra 1) stripes: how much of the pixel is stripe
function stripesOf([px_, py, pz], r, px, zebra) {
  const rr = Math.max(r, 0.015), th = Math.atan2(pz, py), a = th * rr;
  let sp = clamp(0.05 + 0.12 * rr, 0.05, 0.095);
  if (zebra) sp = clamp(0.09 + 0.16 * rr, 0.08, 0.15);
  const wob = zebra ? 0.45 : 1;
  const n1 = vn3(px_ / sp * 0.45, a / sp * 0.32, 3.7) - 0.5, n2 = vn3(px_ / sp * 1.3 + 7.1, a / sp * 1.05, 9.2) - 0.5;
  const X = px_ / sp + wob * (0.95 * n1 + 0.3 * n2 + 0.16 * Math.sin(a / sp * 0.8));
  const id = Math.floor(X), fx = X - id - 0.5;
  const h1 = h11(id * 1.37 + 0.11), h2 = h11(id * 2.71 + 3.3), h3 = h11(id * 5.13 + 1.9), h4 = h11(id * 9.7 + 4.4);
  const thin = 1 - smoothstep(0.05, 0.13, rr);
  let reach = mix(mix(1.3, 2.45, h1), mix(2.4, 3.6, h1), thin), hw0 = mix(0.12, 0.25, h2), hw, tt = Math.abs(th) / reach;
  if (zebra) {
    reach = mix(2.7, 3.6, h1); tt = Math.abs(th) / reach; hw0 = mix(0.24, 0.34, h2);
    hw = hw0 * Math.pow(Math.max(0, 1 - Math.pow(Math.min(tt, 1), 6)), 0.5);
  } else hw = hw0 * Math.pow(Math.max(0, 1 - Math.min(tt, 1) ** 2), 0.8) * (0.85 + 0.3 * vn3(id, a / sp * 1.7, 1.3));
  let d = tt >= 1 ? 1 : Math.abs(fx) - hw;
  if (h3 > 0.62 && !zebra) {                                    // (forked: split in two below a point down the flank)
    const fs = mix(0.3, 0.55, h4), k = clamp((tt - fs) / (1 - fs), 0, 1);
    if (k > 0 && tt < 1) { const off = hw0 * 1.25 * Math.sqrt(k), hwF = hw * mix(1, 0.6, k); d = Math.min(Math.abs(fx - off) - hwF, Math.abs(fx + off) - hwF); }
  }
  if (h3 < 0.22) {                                              // (doubled: a thin companion beside it, shorter)
    const reach2 = reach * mix(0.35, 0.7, h4), t2 = Math.abs(th) / reach2, hw2 = hw0 * 0.42 * Math.pow(Math.max(0, 1 - Math.min(t2, 1) ** 2), 0.7), off2 = h4 > 0.5 ? -0.34 : 0.34;
    if (t2 < 1) d = Math.min(d, Math.abs(fx - off2) - hw2);
  }
  if (h4 > 0.82 && !zebra) { const g = mix(0.35, 0.65, h1); d = Math.max(d, 0.06 - Math.abs(tt - g) * 1.6); }   // (broken)
  const aa = px / sp * 1.1 + 0.012, m = 1 - smoothstep(-aa, aa, d);
  return mix(m, zebra ? 0.45 : 0.28, smoothstep(0.3, 0.6, px / sp));
}
// a leopard's: [the dark (rosette rings, spots), the rosettes' darker centres]
function rosettesOf(p, r, px) {
  const small = 1 - smoothstep(0.075, 0.14, r), cs = 0.115, q = p.map((v) => v / cs), v = vor3(...q);
  const d1 = Math.hypot(v[0] - q[0], v[1] - q[1], v[2] - q[2]), h = hash33(Math.floor(v[0]) + 31.7, Math.floor(v[1]) + 31.7, Math.floor(v[2]) + 31.7);
  const R0 = mix(0.3, 0.42, h[0]), dv = [0, 1, 2].map((k) => (q[k] - v[k]) / Math.max(d1, 1e-3));
  const br = vn3(dv[0] * 3.6 + h[0] * 19, dv[1] * 3.6 + h[1] * 19, dv[2] * 3.6 + h[2] * 19), aa = px / cs * 1.2 + 0.02;
  const ring = Math.abs(d1 - R0) - mix(0.055, 0.095, h[1]) * (0.75 + 0.5 * br);
  let dark = (1 - smoothstep(-aa, aa, ring)) * smoothstep(0.27, 0.35, br), centre = 1 - smoothstep(R0 - 0.08 - aa, R0 - 0.08 + aa, d1);
  if (h[2] < 0.16) { dark = 1 - smoothstep(-aa, aa, d1 * (1 + 0.4 * (br - 0.5)) - mix(0.1, 0.17, h[1])); centre = 0; }
  const cs2 = 0.05, q2 = p.map((x) => x / cs2), v2 = vor3(...q2), d2 = Math.hypot(v2[0] - q2[0], v2[1] - q2[1], v2[2] - q2[2]);
  const h2 = hash33(Math.floor(v2[0]) + 7.3, Math.floor(v2[1]) + 7.3, Math.floor(v2[2]) + 7.3), aa2 = px / cs2 * 1.2 + 0.02;
  const sp = 1 - smoothstep(-aa2, aa2, d2 * (1 + 0.35 * (vn3(q2[0] * 2.7, q2[1] * 2.7, q2[2] * 2.7) - 0.5)) - mix(0.17, 0.3, h2[0]));
  const fade = smoothstep(0.25, 0.55, px / cs);
  return [mix(mix(dark, sp, small), 0.22, fade), mix(centre * (1 - small), 0.15, fade)];
}
// a giraffe's: [the patch (1) against the pale network (0), the patch's own tone]
function giraffeOf(p, px) {
  const cs = 0.19, w = [vn3(p[0] / cs * 1.6, p[1] / cs * 1.6, p[2] / cs * 1.6), vn3(p[0] / cs * 1.6 + 5.2, p[1] / cs * 1.6 + 5.2, p[2] / cs * 1.6 + 5.2), vn3(p[0] / cs * 1.6 + 9.4, p[1] / cs * 1.6 + 9.4, p[2] / cs * 1.6 + 9.4)];
  const v = vor3(...p.map((x, k) => x / cs + 0.32 * (w[k] - 0.5))), jag = 0.025 * (vn3(p[0] / cs * 9, p[1] / cs * 9, p[2] / cs * 9) - 0.5);
  const aa = px / cs * 1.3 + 0.015, m = smoothstep(0.075 - aa, 0.075 + aa, v[3] + jag);
  return [mix(m, 0.8, smoothstep(0.3, 0.6, px / cs)), hash33(Math.floor(v[0]) + 3.1, Math.floor(v[1]) + 3.1, Math.floor(v[2]) + 3.1)[0]];
}

// ---- THE SOLID COATS (2026-11-22): the markings the game lays in the REST POSE's own space (metres: x forward, y up,
// z left), each an animal's own -- an orca's white, a skunk's stripes, a badger's face, a panda's patches, a lynx's
// spots. Ported for their MARKINGS: the fur and skin fine work (hairOf's strands, a walrus's creases, the grizzle's
// single hairs) is finer than a picture's pixel, drawn as the mean the game fades it to. Each returns linear RGB.
const len2 = (x, y) => Math.hypot(x, y);
const D2R = Math.PI / 180;
const vn = (p, s, o = 0) => vn3(p[0] / s + o, p[1] / s + o, p[2] / s + o);
const lerpK = (K, x) => {                                       // (knots along x, falling: the row at x, mixed; past the ends the end's)
  if (x > K[0][0]) return K[0];
  for (let i = 0; i + 1 < K.length; i++) if (x <= K[i][0] && x >= K[i + 1][0]) { const t = (K[i][0] - x) / (K[i][0] - K[i + 1][0]); return K[i].map((v, k) => mix(v, K[i + 1][k], t)); }
  return K[K.length - 1];
};
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const sc3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
function polyDist(V, qx, qy) {                                  // (signed distance to a polygon: negative inside)
  let d = (qx - V[0][0]) ** 2 + (qy - V[0][1]) ** 2, s = 1;
  for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
    const ex = V[j][0] - V[i][0], ey = V[j][1] - V[i][1], wx = qx - V[i][0], wy = qy - V[i][1];
    const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), bx = wx - ex * t, by = wy - ey * t;
    d = Math.min(d, bx * bx + by * by);
    const c1 = qy >= V[i][1], c2 = qy < V[j][1], c3 = ex * wy > ey * wx;
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * Math.sqrt(d);
}
// 41 ORCA: the white jaw, throat, belly and flank lobes, the eye patch, the flukes' underside; the grey saddle
const ORCA_BELLY = [[2.095, 0.8393], [2.025, 0.8161], [1.95, 0.672], [1.8, 0.528], [1.62, 0.396], [1.45, 0.312], [1.3, 0.27], [1, 0.252], [0.7, 0.27], [0.35, 0.3], [0, 0.336], [-0.35, 0.372], [-0.62, 0.42], [-0.8, 0.492], [-0.92, 0.63], [-1.02, 0.828], [-1.12, 0.984], [-1.26, 1.08], [-1.45, 1.128], [-1.7, 1.158], [-1.95, 1.182], [-2.08, 1.188], [-1.98, 1.104], [-1.84, 0.912], [-1.7, 0.672], [-1.6, 0.468], [-1.54, 0.336], [-1.68, 0.24], [-1.9, 0.162], [-2.1, 0.09], [-2.35, 0], [-2.35, -0.3], [2.095, -0.3]];
const ORCA_SADDLE = [[-0.82, 2.16], [-0.85, 1.596], [-0.98, 1.482], [-1.25, 1.428], [-1.55, 1.464], [-1.82, 1.584], [-1.95, 1.77], [-1.98, 2.16]];
const ORCA_FLUKE = [[-3.8806, 0.07], [-3.9089, 0.25], [-3.9954, 0.45], [-4.1431, 0.65], [-4.2956, 0.8], [-4.4431, 0.88], [-4.3506, 0.8], [-4.263, 0.6], [-4.2083, 0.4], [-4.1802, 0.2], [-4.1607, 0.07]];
const ORCA_AX = [[2.8, -0.12, 0.045, 0.05], [2.716, -0.1075, 0.1075, 0.12], [2.59, -0.095, 0.195, 0.2], [2.38, -0.0775, 0.3025, 0.3], [2.1, -0.065, 0.415, 0.41], [1.75, -0.0575, 0.5275, 0.51], [1.33, -0.045, 0.62, 0.585], [0.84, -0.0325, 0.6825, 0.63], [0.28, -0.015, 0.71, 0.645], [-0.35, 0, 0.69, 0.625], [-1.05, 0.015, 0.615, 0.555], [-1.68, 0.0325, 0.5075, 0.44], [-2.24, 0.045, 0.395, 0.3], [-2.8, 0.0525, 0.2875, 0.18], [-3.29, 0.0525, 0.1925, 0.11], [-3.64, 0.0475, 0.1225, 0.085], [-3.885, 0.04, 0.075, 0.075], [-4.025, 0.035, 0.055, 0.07]];
const ORCA_LP = [[2.795, -0.147], [2.66, -0.152], [2.485, -0.157], [2.31, -0.157], [2.17, -0.152], [2.065, -0.137]];
function orcaOf(col, p, px) {
  const a = lerpK(ORCA_AX, p[0]), ph = Math.atan2(Math.abs(p[2]) / a[3], -(p[1] - a[1]) / a[2]), qx = p[0], qy = ph * 0.6;
  const aa = Math.max(px, 0.002), wn = vn(p, 0.05) - 0.5;
  const ly = p[0] < ORCA_LP[5][0] ? ORCA_LP[5][1] : lerpK(ORCA_LP, p[0])[1];
  const jaw = (1 - smoothstep(-aa, aa, p[1] - ly)) * smoothstep(-aa, aa, p[0] - ORCA_LP[5][0]);
  let white = Math.max(jaw, 1 - smoothstep(-aa, aa, polyDist(ORCA_BELLY, qx, qy)));
  const ex = p[0] - 1.614, ey = p[1] - 0.09, u = ex * 0.9848 - ey * 0.1736, v = ex * 0.1736 + ey * 0.9848;
  const bb = 0.092 * (1 - 0.32 * clamp(u / 0.32, -1, 1)), de = (len2(u / 0.32, v / bb) - 1) * bb;
  white = Math.max(white, (1 - smoothstep(-aa, aa, de)) * (Math.abs(p[2]) >= 0.12 ? 1 : 0));
  const fl = p[0] <= -3.904 ? 1 : 0, under = 1 - smoothstep(-aa, aa, p[1] - (0.035 - 0.02 * p[2] * p[2]));
  const fw = under * (1 - smoothstep(-aa, aa, polyDist(ORCA_FLUKE, p[0], Math.abs(p[2]))));
  white = mix(white, fw, fl);
  const grey = (1 - smoothstep(-aa - 0.012, aa + 0.012, polyDist(ORCA_SADDLE, qx, qy) + wn * 0.02)) * (1 - fl);
  const o = mix3(col, [0.25, 0.26, 0.28], grey);
  return mix3(o, [0.8, 0.81, 0.82], white);
}
// 38 ANTEATER: the black band from the throat over the shoulder, white-edged
const ANT_K = [[0.43, -78, 0.04], [0.4, -40, 0.045], [0.36, -26, 0.052], [0.33, -20, 0.055], [0.27, 2, 0.055], [0.2, 22, 0.05], [0.12, 40, 0.044], [0.04, 55, 0.036], [-0.04, 66, 0.027], [-0.11, 74, 0.017], [-0.16, 79, 0.006]];
function anteaterOf(col, p, px) {
  const R = 0.17, qx = p[0], qy = R * Math.atan2(p[1] - 0.47, Math.max(Math.abs(p[2]), 1e-4));
  let best = 1e9, w = 0;
  for (let i = 0; i < 10; i++) {
    const ax = ANT_K[i][0], ay = R * ANT_K[i][1] * D2R, bx = ANT_K[i + 1][0], by = R * ANT_K[i + 1][1] * D2R, abx = bx - ax, aby = by - ay;
    const t = clamp(((qx - ax) * abx + (qy - ay) * aby) / (abx * abx + aby * aby), 0, 1), d = len2(qx - ax - abx * t, qy - ay - aby * t);
    if (d < best) { best = d; w = mix(ANT_K[i][2], ANT_K[i + 1][2], t); }
  }
  const aa = Math.max(px, 0.0015), wn = vn(p, 0.012) - 0.5, d = best + wn * 0.006;
  const black = 1 - smoothstep(w - aa, w + aa, d), e = w + 0.032 * (0.4 + w / 0.055 * 0.6);
  const edge = (1 - smoothstep(e - aa, e + aa, d)) * (w >= 0.004 ? 1 : 0);
  return mix3(mix3(col, sc3([0.74, 0.7, 0.61], 0.92 + 0.16 * wn), edge), [0.007, 0.006, 0.005], black);
}
// 39 SKUNK: the blaze, the cap, the two bands down the back; the tail's white along its outer side to the tip
const SKUNK_K = [[0.262, 0.118, 0, 0], [0.25, 0.121, 0, 4], [0.236, 0.128, 0, 5], [0.222, 0.134, 0, 5], [0.21, 0.138, 0, 30], [0.198, 0.142, 0, 56], [0.17, 0.145, 0, 56], [0.145, 0.148, 0, 48], [0.11, 0.15, 14, 26], [0.06, 0.155, 24, 18], [0, 0.16, 30, 15], [-0.06, 0.168, 32, 13], [-0.12, 0.178, 30, 12], [-0.175, 0.19, 24, 12], [-0.25, 0.2, 26, 16]];
function skunkOf(col, p, px) {
  const k = p[0] < SKUNK_K[14][0] ? SKUNK_K[14] : lerpK(SKUNK_K, p[0]);
  const qx = Math.abs(p[2]), qy = p[1] - k[1], rl = len2(qx, qy);
  const tvx = p[0] + 0.0884, tvy = p[1] - 0.3282;
  let da = -2.3951 - Math.atan2(tvy, tvx); da -= 6.2831853 * Math.floor((da + 1.955) / 6.2831853);
  const ta = da / 2.3727, dd = 0.152 - len2(tvx, tvy);
  const tail = smoothstep(0.02, 0.11, ta) * (1 - smoothstep(0.11, 0.14, Math.abs(dd)));
  const phi = Math.atan2(qx, qy) / D2R, wn = vn(p, 0.006) - 0.5;
  const d = (Math.abs(phi - k[2]) - k[3]) * D2R * rl + wn * 0.0016, aa = Math.max(px, 0.0006);
  const inX = p[0] <= SKUNK_K[0][0] && p[0] >= SKUNK_K[14][0] ? 1 : 0;
  const white = (1 - smoothstep(-aa, aa, d)) * (k[3] >= 0.5 ? 1 : 0) * inX * (1 - tail);
  const wc = sc3([0.8, 0.8, 0.76], 0.94 + 0.12 * wn), o = mix3(col, wc, white);
  const tn = vn3((ta * 0.361) / 0.03 + 3, dd / 0.003 + 7, p[2] / 0.003 + 1) - 0.5;
  const th = Math.atan2(Math.abs(p[2]), -dd), mig = smoothstep(0.02, 0.3, ta), thc = mix(1, 0, mig), tw0 = mix(1, 0.78, mig);
  const tw = Math.max(1 - smoothstep(tw0 - 0.1, tw0 + 0.05, Math.abs(th - thc) + tn * 0.25), smoothstep(0.84, 0.9, ta + tn * 0.07));
  return mix3(o, mix3(col, wc, tw), tail);
}
// 44 BADGER: the face's white blaze, black stripes and white cheeks, the black legs and belly, the grizzled grey back
const BADGER_K = [[0.44, 0.131, 18, 18], [0.416, 0.134, 20, 40], [0.39, 0.141, 25, 64], [0.355, 0.152, 31, 84], [0.325, 0.162, 35, 93], [0.292, 0.169, 37, 98], [0.262, 0.172, 37, 100], [0.232, 0.176, 35, 99], [0.2, 0.182, 29, 96], [0.165, 0.188, 23, 92], [0.13, 0.193, 18, 88]];
const BADGER_Q = [[125, 1], [128, 1], [132, 1], [136, 1], [140, 1], [145, 1], [150, 1], [134, 1], [106, 0.6], [93, 0.2], [88, 0]];
const BADGER_KB = [[0.26, 0.122], [0.2, 0.15], [0.13, 0.158], [0.05, 0.138], [-0.1, 0.13], [-0.2, 0.14], [-0.3, 0.15], [-0.4, 0.17]];
function badgerOf(col, p, px) {
  const xq = p[0] + (vn(p, 0.02) - 0.5) * 0.02 * (1 - smoothstep(0.2, 0.25, p[0]));
  let k = BADGER_K[10], q = [BADGER_Q[10][0], 0];
  if (xq > BADGER_K[0][0]) { k = BADGER_K[0]; q = BADGER_Q[0]; }
  for (let i = 0; i < 10; i++) if (xq <= BADGER_K[i][0] && xq >= BADGER_K[i + 1][0]) {
    const t = (BADGER_K[i][0] - xq) / (BADGER_K[i][0] - BADGER_K[i + 1][0]);
    k = BADGER_K[i].map((v, j) => mix(v, BADGER_K[i + 1][j], t)); q = BADGER_Q[i].map((v, j) => mix(v, BADGER_Q[i + 1][j], t));
  }
  const yb = p[0] < BADGER_KB[7][0] ? BADGER_KB[7][1] : lerpK(BADGER_KB, p[0])[1];
  const wn = vn(p, 0.005) - 0.5, aa = Math.max(px, 0.0008), hx = Math.abs(p[2]), hy = p[1] - k[1], rl = len2(hx, hy), phi = Math.atan2(hx, hy) / D2R;
  const d1 = (phi - k[2]) * D2R * rl + wn * 0.0012, d2 = (phi - k[3]) * D2R * rl + wn * 0.0012, d3 = (phi - q[0]) * D2R * rl + wn * 0.0012;
  let black = Math.max(smoothstep(-aa, aa, d1) * (1 - smoothstep(-aa, aa, d2)), smoothstep(-aa, aa, d3));
  const ear = Math.abs(p[2]) >= 0.04 && p[1] >= 0.196 && p[0] >= 0.245 && p[0] <= 0.29 ? 1 : 0;
  black = mix(black, 1 - smoothstep(0.2232 - aa, 0.2232 + aa, p[1] + wn * 0.001), ear);
  const face = q[1], low = (1 - smoothstep(yb - 0.012, yb + 0.012, p[1] + wn * 0.01)) * (1 - face * smoothstep(0.17, 0.21, p[0]));
  const blk = [0.011, 0.01, 0.009], wc = sc3([0.78, 0.77, 0.73], 0.95 + 0.1 * wn);
  const o = mix3(mix3(col, mix3(wc, blk, black), face), blk, low);
  const gz = (1 - Math.max(low, face * black)) * (1 - face), sp = smoothstep(yb + 0.08, yb + 0.17, p[1]);
  return mix3(o, sc3([0.5, 0.49, 0.46], 0.92 + 0.16 * wn), gz * mix(0.45, 0.25, sp));   // (the grizzle: its silver tips' mean)
}
// 45 WEASEL: russet above, white below the line along the flank
const WEASEL_K = [[0.106, 0.0435, 100], [0.096, 0.046, 104], [0.086, 0.049, 100], [0.074, 0.049, 96], [0.06, 0.046, 98], [0.04, 0.042, 104], [0.015, 0.04, 116], [-0.02, 0.041, 126], [-0.06, 0.042, 140], [-0.09, 0.044, 185]];
function weaselOf(col, p, px) {
  const k = lerpK(WEASEL_K, p[0]), wn = vn(p, 0.0015) - 0.5, wave = vn3(p[0] / 0.009, 3.1, 7.3) - 0.5, aa = Math.max(px, 0.00025);
  const hx = Math.abs(p[2]), hy = p[1] - k[1], rl = len2(hx, hy), phi = Math.atan2(hx, hy) / D2R;
  const d = (k[2] + wave * 14 - phi) * D2R * rl + wn * 0.00035, legs = 1 - smoothstep(0.016, 0.024, p[1]);
  const white = (1 - smoothstep(-aa, aa, d)) * (1 - legs), wc = sc3([0.8, 0.77, 0.69], 0.96 + 0.08 * wn);
  const tk = smoothstep(15, k[2], phi), tone = sc3([mix(0.8, 1.1, tk), mix(0.78, 1.06, tk), mix(0.76, 1, tk)], 0.95 + 0.1 * (vn(p, 0.008) - 0.5));
  return mix3([col[0] * tone[0], col[1] * tone[1], col[2] * tone[2]], wc, white);
}
// 60 SEAL / 61 GREYSEAL: countershaded, a harbour seal's small dark spots, a grey seal's blotches
function sealSpots(q, px, dens) {
  const c = vor3(...q), h = hash33(Math.floor(c[0] * 5.71), Math.floor(c[1] * 5.71), Math.floor(c[2] * 5.71));
  const rr = 0.2 + 0.2 * h[1], d = Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]), aa = 0.06 + px, on = h[0] <= dens ? 1 : 0;
  const spot = (1 - smoothstep(rr - aa, rr + aa, d)) * on;
  return [spot, (1 - smoothstep(rr * 1.75 - aa, rr * 1.75 + aa, d)) * (1 - spot) * on * (h[2] >= 0.62 ? 1 : 0)];
}
function sealOf(col, p, px, grey) {
  const n1 = vn(p, 0.11) - 0.5, n2 = vn3(p[0] / 0.03 + 4.1, p[1] / 0.03 + 4.1, p[2] / 0.03 + 4.1) - 0.5, head = smoothstep(0.42, 0.6, p[0]);
  const lv = mix(-0.085, -0.035, head) + n1 * 0.05 + n2 * 0.012, aa = Math.max(px, 0.004), up = smoothstep(lv - aa - 0.025, lv + aa + 0.025, p[1]);
  const pale = col.map((c, k) => Math.min(c * 1.8 + [0.1, 0.1, 0.095][k], [0.62, 0.61, 0.58][k]));
  const dors = smoothstep(0.05, 0.17, p[1] + n1 * 0.05) * (1 - head * 0.5);
  let base = sc3(mix3(pale, sc3(col, 1 - 0.24 * dors), up), 1 + n2 * 0.18);
  const wp = [vn(p, 0.05), vn3(p[0] / 0.05 + 7.3, p[1] / 0.05 + 7.3, p[2] / 0.05 + 7.3), vn3(p[0] / 0.05 + 2.9, p[1] / 0.05 + 2.9, p[2] / 0.05 + 2.9)].map((v, k) => p[k] + v * 0.03);
  if (!grey) {
    const a = sealSpots(wp.map((v) => v / 0.036), px / 0.036, mix(0.45, 0.82, up)), b = sealSpots(wp.map((v) => v / 0.022 + 11), px / 0.022, 0.75);
    const s = [mix(a[0], b[0], head), mix(a[1], b[1], head)], fade = 1 - smoothstep(0.004, 0.012, px);   // (a picture's pixel: the game's near fade, a little later)
    const dark = mix3(sc3(base, 0.62), sc3(col, 0.36), up);
    base = mix3(base, base.map((c) => Math.min(c * 1.28 + 0.015, 0.8)), s[1] * 0.55 * fade);
    return mix3(base, dark, s[0] * fade * mix(0.7, 0.95, up));
  }
  const m = vn(wp, 0.08) * 0.6 + vn3(wp[0] / 0.028 + 3.3, wp[1] / 0.028 + 3.3, wp[2] / 0.028 + 3.3) * 0.28 + vn3(wp[0] / 0.011 + 9.1, wp[1] / 0.011 + 9.1, wp[2] / 0.011 + 9.1) * 0.12;
  const k = smoothstep(0.55, 0.6, m) * (1 - smoothstep(0.01, 0.03, px)), lum = col[0] * 0.3 + col[1] * 0.5 + col[2] * 0.2;
  const mark = lum < 0.12 ? col.map((c) => Math.min(c * 2.1 + 0.05, 0.7)) : sc3(col, 0.34);
  return mix3(base, mix3(mark, mark.map((c, j) => c * 0.8 + pale[j] * 0.2), 1 - up), k * 0.9);
}
// 62 WALRUS: cinnamon, darker along the back, pinker low and over the neck; the soles greyer (the creases: too fine)
function walrusOf(col, p) {
  const n1 = vn(p, 0.3) - 0.5, n2 = vn3(p[0] / 0.07 + 5.3, p[1] / 0.07 + 5.3, p[2] / 0.07 + 5.3) - 0.5;
  const low = 1 - smoothstep(-0.25, 0.25, p[1] + n1 * 0.2), neck = smoothstep(0.55, 0.72, p[0]) * (1 - smoothstep(1.06, 1.14, p[0]));
  const pink = [col[0] * 1.25 + 0.035, col[1] * 0.95 + 0.008, col[2] * 0.95 + 0.01];
  let c = mix3(sc3(col, 0.82 + 0.25 * n1), pink, clamp(low * 0.45 + neck * 0.3 + n1 * 0.25, 0, 1));
  const sole = smoothstep(0.44, 0.5, Math.abs(p[2])) * (1 - smoothstep(-0.47, -0.4, p[1])) + 1 - smoothstep(-1.36, -1.3, p[0]);
  c = mix3(c, [col[0] * 0.6, col[1] * 0.62, col[2] * 0.66], clamp(sole, 0, 1) * 0.75);
  return sc3(c, 1 + n2 * 0.1);
}
// 63 LYNX: dark spots in three sizes, whole or absent, decided at each spot's centre
function lynxSpots(p, S, R, px, seed) {
  const sv = [seed, seed * 1.7, seed * 2.3], q = p.map((v, k) => v / S[k] + sv[k]), c = vor3(...q);
  const h = hash33(Math.floor(c[0] * 7.31) + seed, Math.floor(c[1] * 7.31) + 1, Math.floor(c[2] * 7.31) + 2);
  const rr = R * (0.75 + 0.5 * h[1]), d = Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]), m = Math.min(...S);
  const aa = px / m + 0.02, fade = 1 - smoothstep(0.35, 0.8, px / (m * R));
  return [(1 - smoothstep(rr - aa, rr + aa, d)) * fade, h[0], (c[0] - sv[0]) * S[0], (c[1] - sv[1]) * S[1]];
}
function lynxOf(col, p, px) {
  const q = [p[0] + (vn(p, 0.03) - 0.5) * 0.006, p[1] + (vn3(p[0] / 0.03 + 4.1, p[1] / 0.03 + 4.1, p[2] / 0.03 + 4.1) - 0.5) * 0.006, p[2]];
  const a = lynxSpots(q, [0.016, 0.016, 0.016], 0.26, px, 4), b = lynxSpots(q, [0.027, 0.025, 0.027], 0.28, px, 9), c = lynxSpots(q, [0.04, 0.036, 0.04], 0.3, px, 13);
  const lowA = 1 - smoothstep(0.5, 0.6, a[3]), bodyB = 1 - smoothstep(0.38, 0.46, b[2]), lowC = (1 - smoothstep(0.54, 0.64, c[3])) * (1 - smoothstep(0.38, 0.46, c[2]));
  const m = Math.max(a[0] * (a[1] <= 0.5 + 0.38 * lowA ? 1 : 0), b[0] * (b[1] <= 0.7 * bodyB ? 1 : 0), c[0] * (c[1] <= 0.62 * lowC ? 1 : 0));
  return mix3(col, [col[0] * 0.24, col[1] * 0.19, col[2] * 0.15], m * 0.92);
}
// 64 PANDA / 65 QINLING: the eye patches and the shoulder band
function pandaEll(p, c, r0, r1, r2, soft, px) {
  const q = p.map((v, k) => v - c[k]), dt = (a) => a[0] * q[0] + a[1] * q[1] + a[2] * q[2], u = [dt(r0), dt(r1), dt(r2)];
  const l = Math.max(Math.hypot(...u), 1e-4), g = Math.max(Math.hypot(...[0, 1, 2].map((k) => r0[k] * u[0] / l + r1[k] * u[1] / l + r2[k] * u[2] / l)), 1e-3);
  const w = soft + px; return 1 - smoothstep(-w, w, (l - 1) / g);
}
function pandaOf(col, p, px, brown) {
  const eye = pandaEll([p[0], p[1], Math.abs(p[2])], [0.8432, 0.6417, 0.0657], [17.044, -3.097, -4.591], [0, 11.939, -8.053], [8.307, 14.296, 21.195], 0.003, px);
  const band = pandaEll(p, [0.31, 0.5084, 0], [7.986, -1.122, 0], [0.374, 2.662, 0], [0, 0, 2.688], 0.008, px);
  return mix3(col, brown ? [0.069, 0.034, 0.02] : [0.0083, 0.0066, 0.005], Math.max(eye, band));
}
const SOLIDS = { 38: anteaterOf, 39: skunkOf, 41: orcaOf, 44: badgerOf, 45: weaselOf, 60: (c, p, px) => sealOf(c, p, px, 0), 61: (c, p, px) => sealOf(c, p, px, 1),
                 62: walrusOf, 63: lynxOf, 64: (c, p, px) => pandaOf(c, p, px, 0), 65: (c, p, px) => pandaOf(c, p, px, 1) };

// (the shaders mix in LINEAR colour; the page is sRGB)
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const srgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const out = (rgb, a) => [srgb(rgb[0]), srgb(rgb[1]), srgb(rgb[2]), a];
const DARK = [0.018, 0.014, 0.012], BLACK = [0.02, 0.02, 0.022], SPOT = [0.03, 0.022, 0.016];
export function coatAt(id, p, r, px, col) {
  if (id === 3 || id === 4) return out(id === 4 ? BLACK : DARK, stripesOf(p, r, px, id === 4) * 0.97);
  if (id === 24) { const c = col.map(lin); return out([c[0] * 0.34, c[1] * 0.24, c[2] * 0.17], stripesOf(p, r, px, 0) * 0.92); }
  if (id === 18 || id === 21) {                                 // (the centres: the coat darkened, under the dark)
    const [d, ce] = rosettesOf(p, id === 21 ? 0 : r, px), c = col.map(lin);
    if (d < 0.02 && (id === 21 || ce < 0.02)) return out(DARK, 0);
    const inner = id === 21 ? c : [mix(c[0], c[0] * 0.78, ce * 0.9), mix(c[1], c[1] * 0.6, ce * 0.9), mix(c[2], c[2] * 0.42, ce * 0.9)];
    return out([0, 1, 2].map((k) => mix(inner[k], SPOT[k], d * 0.95)), 1);
  }
  if (SOLIDS[id]) return out(SOLIDS[id](col.map(lin), p, px), 1);
  if (id === 5) { const [m, tone] = giraffeOf(p, px), k = 0.75 + 0.5 * tone; return out([0.3 * k, 0.12 * k, 0.035 * k], m * 0.95); }
  return null;
}
export const COATS = new Set([3, 4, 5, 18, 21, 24, ...Object.keys(SOLIDS).map(Number)]);
