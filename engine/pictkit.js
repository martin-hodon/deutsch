// ---- the little 3-D: vectors, the camera, the painter -------------------------------------------------------------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
const mean = (ps) => mul(ps.reduce(add, [0, 0, 0]), 1 / ps.length);
const mix = (a, b, t) => typeof a === "number" ? a + (b - a) * t : a.map((v, i) => v + (b[i] - v) * t);
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], TAU = 2 * Math.PI;
import { coatAt } from "./coatpat.js";   // (the game's animals' coats: pictbeasts.js)
const LIGHT = unit([-0.45, 0.85, 0.55]);                       // (from the upper left, in front)

// the camera: on a sphere round `at`, `yaw` to the right (+x), `pitch` up; `span` metres across the picture
function camera(W, H, { at = [0, 0.3, 0], span = 2.4, yaw = 0.42, pitch = 0.36, dist = 9 } = {}) {
  const f = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
  const r = [Math.cos(yaw), 0, -Math.sin(yaw)], u = cross(f, r), k = W / span;
  return {
    eye: add(at, mul(f, dist)), f, r, u, at, dist, k,          // (its frame too: what a coat's pixels are cast back along -- coat() below)
    to(p) { const q = sub(p, at), z = dist - dot(q, f), s = k * dist / z; return [W / 2 + dot(q, r) * s, H / 2 - dot(q, u) * s, z, s]; },
  };
}

// the colours: the page's own (its accent, ink, lines) and the things' (a cardboard box, a red ball, a blue figure)
const css = (v) => getComputedStyle(document.body).getPropertyValue(v).trim();
function palette() {
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  return {
    dark, hi: css("--accent") || "#0d9488", ink: css("--ink") || "#1d1d2b", mute: css("--mute") || "#6f6f85", card: css("--card") || "#ffffff",
    floor: dark ? "#2c2a3b" : "#e6e3f1", tile: dark ? "#3a3750" : "#f4f2fb", weekend: dark ? "#4a3f5c" : "#e9def5",
    box: "#c98a4b", wood: "#a9784b", glass: "#7fb3d5", wall: dark ? "#8b88a3" : "#cfcbe0", ball: "#e0525c", body: "#5d86cf", skin: "#f4cfae",
    grass: dark ? "#3d5a3a" : "#a8cf8e", sun: "#ffc23d", moon: "#f1ecd2", window: "#ffd66b",
    dim: dark ? "#6c6984" : "#b9b6c8", water: "#4f9bd9",                      // (dim: the things not meant -- grey)
    red: "#e0525c", blue: "#3f7fd8", green: "#4caf50", yellow: "#f4c430", orange: "#f08a2c", purple: "#8e5bc4", pink: "#f08cb4",
    brown: "#8b5a2b", black: "#2a2a30", white: "#f7f7f7", grey: "#9a9aa4", gold: "#d4a62a", silver: "#c4c8cf",
  };
}
const rgbOf = new Map();
function tone(hex, k = 1, a = 1) {
  if (!rgbOf.has(hex)) { const n = parseInt(hex.slice(1), 16); rgbOf.set(hex, [n >> 16 & 255, n >> 8 & 255, n & 255]); }
  const [r, g, b] = rgbOf.get(hex);
  return `rgba(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0},${a})`;
}

// (`over` on anything: drawn as if nearer by that much -- a window on its wall, a body on its bed)
// THE PAINTER: the ground first (in order), then everything else far to near -- a face (back faces left out, a glass
// one both ways; `lit`: not shaded), a ball, a text, a limb (a stroke with round ends), a flat mark (a shadow, a highlight on a surface)
function paint(g, cam, items, P) {
  const col = (c) => P[c] ?? c, out = [];
  items.flat(Infinity).forEach((it, order) => {
    if (!it) return;
    if (it.k === "ground") return out.push({ z: 1e9 - order, it, P: it.p.map(cam.to) });
    if (it.k === "face") {
      const c = mean(it.p), facing = dot(it.n, sub(cam.eye, c));
      if (facing <= 0 && !it.two) return;
      const n = facing < 0 ? mul(it.n, -1) : it.n, Q = it.p.map(cam.to);
      return out.push({ z: Q.reduce((s, q) => s + q[2], 0) / Q.length - (it.over ?? 0), it, P: Q, light: it.lit ? 1 : it.soft ? 0.82 + 0.18 * Math.abs(dot(n, LIGHT)) : 0.6 + 0.4 * Math.max(0, dot(n, LIGHT)) });   // (soft: a thin sheet -- an ear, a fin -- lit through, never a dark slab)
    }
    if (it.k === "flat") {                                     // (a mark on the floor itself -- a shadow there -- under everything but the floor: a long slope's face sorted behind it no more)
      const Q = it.p.map(cam.to), low = it.p.every((q) => q[1] < 0.01);
      return out.push({ z: low ? 1e8 - order : Q.reduce((s, q) => s + q[2], 0) / Q.length - 0.02, it, P: Q });
    }
    if (it.k === "ball" || it.k === "text") { const q = cam.to(it.c); return out.push({ z: q[2] - (it.over ?? 0), it, P: [q] }); }
    if (it.k === "limb") { const a = cam.to(it.a), b = cam.to(it.b); return out.push({ z: (a[2] + b[2]) / 2 - (it.over ?? 0), it, P: [a, b] }); }
    if (it.k === "ell") { const q = cam.to(it.c); return out.push({ z: q[2] - (it.over ?? 0), it, P: [q, ...it.ax.map((a) => cam.to(add(it.c, a)))] }); }
    if (it.k === "pill") { const a = cam.to(it.a), b = cam.to(it.b); return out.push({ z: (a[2] + b[2]) / 2 - (it.over ?? 0), it, P: [a, b] }); }
  });
  out.sort((a, b) => b.z - a.z);
  const edge = P.dark ? "rgba(0,0,0,.45)" : "rgba(40,30,60,.28)";
  g.lineJoin = "round"; g.lineCap = "round";
  for (const { it, P: Q, light } of out) {
    if (it.k === "ground" || it.k === "flat" || it.k === "face") {
      if (it.tex && texture(g, it.tex, Q, light)) continue;    // (a picture on it -- a flag on its cloth -- instead of its colour, shaded as the face)
      if (it.col === "water") { waterFace(g, cam, it, Q, it.k === "face" ? light : 1, P); continue; }   // (WATER: never one flat colour)
      g.beginPath(); Q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
      const k = it.k === "face" ? light : 1, a = it.a ?? 1;
      g.fillStyle = tone(col(it.col), k, a); g.fill();
      if (it.k === "face") { g.strokeStyle = it.smooth ? g.fillStyle : it.two && a < 1 ? tone(col(it.col), 0.7, 0.8) : edge; g.lineWidth = 0.8; g.stroke(); }   // (smooth: a round thing's facets, no seams)
    } else if (it.k === "ball") {
      const [x, y, , s] = Q[0], R = it.r * s, c = col(it.col);
      g.globalAlpha = it.a ?? 1;
      const gr = g.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R);
      gr.addColorStop(0, tone(c, 1.35)); gr.addColorStop(0.55, tone(c, 1)); gr.addColorStop(1, tone(c, 0.7));
      g.beginPath(); g.arc(x, y, R, 0, TAU); g.fillStyle = gr; g.fill();
      if (it.glow) { g.strokeStyle = tone(c, 1, 0.35); g.lineWidth = R * 0.5; g.stroke(); }
      g.globalAlpha = 1;
    } else if (it.k === "text") {                                // (a label lying on a surface: upright on the screen, as big as it is near)
      const [x, y, , s] = Q[0];
      g.font = `600 ${Math.max(6, it.size * s).toFixed(1)}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = col(it.col); g.fillText(it.text, x, y);
    } else if (it.k === "ell") {                                 // (an ELLIPSOID, seen: the ellipse its three projected semi-axes span -- exact
      const [c, ...E] = Q, d = E.map((e) => [e[0] - c[0], e[1] - c[1]]);   //  as near orthographic as these cameras are -- lit like a ball)
      const a = d.reduce((t, v) => t + v[0] * v[0], 0), b = d.reduce((t, v) => t + v[0] * v[1], 0), e = d.reduce((t, v) => t + v[1] * v[1], 0);
      const m = (a + e) / 2, k = Math.sqrt(Math.max(0, ((a - e) / 2) ** 2 + b * b)), rx = Math.sqrt(m + k), ry = Math.sqrt(Math.max(0, m - k)), th = 0.5 * Math.atan2(2 * b, a - e);
      if (rx > 0.25) {
        const base = col(it.col), dk = it.dim ? (it.even ? 0.82 : 0.84) : 1;   // (even: an animal's part -- one flat colour, as its pills are: the body's shapes merge, no seams)
        g.save(); g.translate(c[0], c[1]); g.rotate(th); g.scale(rx, Math.max(ry, 0.3));
        const gr = g.createRadialGradient(-0.3, -0.35, 0.05, 0, 0, 1);   // (lit from the upper left, as everything is)
        gr.addColorStop(0, tone(base, 1.08 * dk)); gr.addColorStop(0.7, tone(base, dk)); gr.addColorStop(1, tone(base, 0.94 * dk));   // (soft: the shapes of one body overlap, and a strong rim on each shows every seam)
        g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fillStyle = it.paint || it.flat || it.even ? tone(base, dk) : gr; g.fill(); g.restore();
        if (it.pat) coat(g, cam, it, base, [c[0] - rx - 1, c[1] - rx - 1, c[0] + rx + 1, c[1] + rx + 1], c[3], () => { g.ellipse(c[0], c[1], rx + GROW, Math.max(ry, 0.3) + GROW, th, 0, TAU); });
      }
    } else if (it.k === "pill") {                                // (a TAPERED limb: the hull of its two end circles -- a multiverse creature's part, pictbeasts.js)
      const [a, b] = Q, r1 = it.r1 * a[3], r2 = it.r2 * b[3], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
      g.beginPath();
      if (d <= Math.abs(r1 - r2) + 1e-6) { const [c, r] = r1 > r2 ? [a, r1] : [b, r2]; g.arc(c[0], c[1], r, 0, TAU); }
      else {   // (the tangents touch where the normal leans toward the smaller end by asin((r1 - r2) / d))
        const f = Math.atan2(dy, dx), q = Math.PI / 2 - Math.asin((r1 - r2) / d);
        g.arc(a[0], a[1], r1, f + q, f + TAU - q); g.arc(b[0], b[1], r2, f - q, f + q);
      }
      g.closePath(); g.fillStyle = tone(col(it.col), it.dim ? 0.82 : 1); g.fill();
      if (it.pat) { const R = Math.max(r1, r2) + 1, g1 = r1 + GROW, g2 = r2 + GROW, path = () => {   // (the same hull again, a little grown, for the clip)
          if (d <= Math.abs(g1 - g2) + 1e-6) { const [c, r] = g1 > g2 ? [a, g1] : [b, g2]; g.arc(c[0], c[1], r, 0, TAU); }
          else { const f = Math.atan2(dy, dx), q = Math.PI / 2 - Math.asin((g1 - g2) / d); g.arc(a[0], a[1], g1, f + q, f + TAU - q); g.arc(b[0], b[1], g2, f - q, f + q); g.closePath(); } };
        coat(g, cam, it, col(it.col), [Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R], (a[3] + b[3]) / 2, path); }
    } else if (it.k === "limb") {
      const [a, b] = Q;
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
      if (it.edge) { g.strokeStyle = edge; g.lineWidth = it.r * (a[3] + b[3]) + 1.6; g.stroke(); }   // (a finger: outlined, apart from the next)
      g.strokeStyle = tone(col(it.col), it.dim ? 0.8 : 1, it.alpha ?? 1); g.lineWidth = it.r * (a[3] + b[3]); g.stroke();   // (its alpha `alpha`: its `a` is where it starts)
    }
  }
}

// WATER (any face, flat or ground coloured "water": a sea, a pool, a puddle, a glass's top): never one flat colour -- a
// gradient, lighter far off (the sky in it) and deeper near; on a surface lying flat and big enough, RIPPLES laid on the
// water's own plane (short waves along x, so the camera foreshortens them as it does the floor: smaller and denser far
// off), each a light crest over a darker trough, and a few long thin highlight streaks. Seeded by the face's corners:
// the same face, the same ripples (a moving scene's water does not flicker).
function waterFace(g, cam, it, Q, light, P) {
  const base = P.water, a = it.a ?? 1;
  let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
  for (const [x, y] of Q) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  const path = () => { g.beginPath(); Q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  path();
  const gr = g.createLinearGradient(0, y0, 0, Math.max(y1, y0 + 1));
  gr.addColorStop(0, tone(base, light * 1.2, a)); gr.addColorStop(0.55, tone(base, light, a)); gr.addColorStop(1, tone(base, light * 0.78, a));
  g.fillStyle = gr; g.fill();
  if (it.k === "face" && !it.lit && !it.smooth) { g.strokeStyle = tone(base, 0.7, 0.8 * a); g.lineWidth = 0.8; g.stroke(); }
  const n = it.n ?? [0, 1, 0], area = (x1 - x0) * (y1 - y0);
  if (Math.abs(n[1]) < 0.8 || area < 500 || !cam.to) return;    // (a glass's side, a drop: the gradient alone)
  const lo = [1e9, 1e9], hi = [-1e9, -1e9], y = mean(it.p)[1];
  for (const q of it.p) { lo[0] = Math.min(lo[0], q[0]); lo[1] = Math.min(lo[1], q[2]); hi[0] = Math.max(hi[0], q[0]); hi[1] = Math.max(hi[1], q[2]); }
  let seed = Math.abs(Math.round((it.p[0][0] * 131 + it.p[0][2] * 71 + it.p.length * 17) * 1000)) % 2147483646 + 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const W = hi[0] - lo[0], D = hi[1] - lo[1], L = Math.max(W, D) * 0.07, A = L * 0.12, count = Math.min(40, Math.round(area / 650));
  const wave = (cx, cz, len, amp) => Array.from({ length: 9 }, (_, i) => { const u = i / 8 - 0.5; return cam.to([cx + u * len, y + 0.001, cz + amp * Math.sin((u + 0.5) * TAU * 1.5)]); });
  const stroke = (pts, w, col) => { g.beginPath(); pts.forEach(([x, yy], i) => i ? g.lineTo(x, yy) : g.moveTo(x, yy)); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  g.save(); path(); g.clip(); g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < count; i++) {
    const cx = lo[0] + rnd() * W, cz = lo[1] + rnd() * D, len = L * (0.6 + rnd() * 0.9), s = cam.to([cx, y, cz])[3], w = Math.max(0.6, L * 0.06 * s);
    stroke(wave(cx, cz + A * 0.9, len, A), w, tone(base, 0.62 * light, 0.25 * a));        // (the trough, nearer: darker)
    stroke(wave(cx, cz, len, A), w, `rgba(255,255,255,${(0.4 * a).toFixed(3)})`);          // (the crest: light)
  }
  for (let i = 0; i < 4; i++) {                                 // (a few long streaks of light across it)
    const cz = lo[1] + (0.15 + 0.7 * rnd()) * D, cx = lo[0] + rnd() * W * 0.6, len = W * (0.25 + 0.2 * rnd());
    const pts = [cam.to([cx, y + 0.001, cz]), cam.to([cx + len, y + 0.001, cz + D * 0.01])];
    stroke(pts, Math.max(0.5, L * 0.035 * pts[0][3]), `rgba(255,255,255,${(0.35 * a).toFixed(3)})`);
  }
  g.restore();
}
// UNDER WATER (a scene's `bg` made by deep(top, bottom): the fish's, the whale's): its gradient, then soft shafts of
// light slanting down from the surface and the surface itself a wavy brighter band at the top
const deep = (top, bottom) => Object.assign([top, bottom], { water: true });
function underwater(g, w, h) {
  g.save();
  for (const [x, wd, al] of [[0.12, 0.07, 0.16], [0.3, 0.04, 0.12], [0.52, 0.09, 0.14], [0.74, 0.05, 0.12], [0.9, 0.06, 0.1]]) {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, `rgba(255,255,255,${al})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x * w, 0); g.lineTo((x + wd) * w, 0); g.lineTo((x + wd + 0.12) * w, h); g.lineTo((x + 0.1) * w, h); g.closePath(); g.fill();
  }
  g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 1.2; g.lineCap = "round";
  for (let r = 0; r < 3; r++) {
    g.beginPath();
    for (let i = 0; i <= 48; i++) { const x = i / 48 * w, yy = 6 + r * 7 + Math.sin(i * 0.9 + r * 2) * 2.2; i ? g.lineTo(x, yy) : g.moveTo(x, yy); }
    g.globalAlpha = 1 - r * 0.3; g.stroke();
  }
  g.restore();
}

// a COAT on an ellipsoid or a pill (a tiger's stripes, a giraffe's patches -- engine/coatpat.js, the game's own): every
// pixel of its silhouette cast back along the camera's axis onto the shape's surface (the ellipsoid's exactly, the
// pill's as near as its taper allows), that point taken into the shape's pattern frame (it.pat: id, origin, axes,
// radius, scale -- tools/syncbeasts.mjs) and coloured there; drawn into a small canvas and laid on, clipped to the
// silhouette. A few milliseconds a shape -- the animals' pictures are still: done once.
// The coat is laid over the shape GROWN by GROW pixels (its surface cast a little past its silhouette): the shape's own
// fill, antialiased at its edge, would otherwise show round every patterned piece as a dark hairline -- an orca's
// white belly, made of sixty short pills, ruled with their seams
const GROW = 0.9;
function coat(g, cam, it, base, [x0, y0, x1, y1], s, path) {
  if (typeof document === "undefined" || !cam.f) return;
  // (a big shape -- an orca's trunk across the whole picture -- painted at a coarser grid, never left bare: 250 000 cells at most)
  const T = g.getTransform(), d0 = Math.min(1.5, Math.hypot(T.a, T.b) || 1), dpr = d0 * Math.min(1, Math.sqrt(250000 / Math.max(1, (x1 - x0) * (y1 - y0) * d0 * d0)));
  const bw = Math.ceil((x1 - x0) * dpr), bh = Math.ceil((y1 - y0) * dpr);
  if (bw < 1 || bh < 1) return;
  const [id, ...F] = it.pat, o = F.slice(0, 3), U = F.slice(3, 6), V = F.slice(6, 9), Wv = F.slice(9, 12), pr = F[12], S = F[13];
  const { f, r: R, u: Up } = cam, [Xc, Yc] = [(x0 + x1) / 2, (y0 + y1) / 2], ref = it.k === "ell" ? it.c : mul(add(it.a, it.b), 0.5);
  const q0 = cam.to(ref), C0 = add(ref, add(mul(R, (Xc - q0[0]) / s), mul(Up, -(Yc - q0[1]) / s)));   // (the bbox's centre, on the plane through the shape)
  const rgb = (base.length === 7 ? [1, 3, 5].map((i) => parseInt(base.slice(i, i + 2), 16) / 255) : [0.5, 0.5, 0.5]);
  const px = 1 / (s * dpr) / S, dk = it.dim ? 0.84 : 1;
  let hit;
  if (it.k === "ell") {
    const ax = it.ax.map((a) => { const l = Math.hypot(...a) || 1; return mul(a, 1 + GROW / s / l); }), n2 = ax.map((a) => dot(a, a)), lf = ax.map((a, i) => dot(f, a) / n2[i]), A = dot(lf, lf);
    hit = (P0) => { const d = sub(P0, it.c), l0 = ax.map((a, i) => dot(d, a) / n2[i]), B = 2 * dot(l0, lf), Cc = dot(l0, l0) - 1, D = B * B - 4 * A * Cc;
      return D < 0 ? null : add(P0, mul(f, (-B + Math.sqrt(D)) / (2 * A))); };
  } else {
    const A0 = it.a, AB = sub(it.b, it.a), L2 = dot(AB, AB) || 1e-12, fa = dot(f, AB);
    hit = (P0) => {                                            // (the ray's nearest approach to the axis: where it meets the surface, near enough)
      const w0 = sub(P0, A0), den = L2 - fa * fa;
      let t = den > 1e-12 ? (dot(w0, AB) - fa * dot(w0, f)) / den : 0; t = Math.max(0, Math.min(1, t));
      const X = add(A0, mul(AB, t)), tr = dot(sub(X, P0), f), Rp = add(P0, mul(f, tr)), d = Math.hypot(...sub(Rp, X)), rr = it.r1 + (it.r2 - it.r1) * t + GROW / s;
      return d > rr ? null : add(Rp, mul(f, Math.sqrt(rr * rr - d * d)));
    };
  }
  const cv = document.createElement("canvas"); cv.width = bw; cv.height = bh;
  const cx = cv.getContext("2d"), img = cx.createImageData(bw, bh), D = img.data;
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
    const sx = (i + 0.5) / dpr - (x1 - x0) / 2, sy = (j + 0.5) / dpr - (y1 - y0) / 2;
    const H = hit(add(C0, add(mul(R, sx / s), mul(Up, -sy / s)))); if (!H) continue;
    const q = sub(H, o), c = coatAt(id, [dot(q, U) / S, dot(q, V) / S, dot(q, Wv) / S], pr, px, rgb);
    if (!c || c[3] <= 0.004) continue;
    const k = 4 * (j * bw + i); D[k] = c[0] * 255 * dk; D[k + 1] = c[1] * 255 * dk; D[k + 2] = c[2] * 255 * dk; D[k + 3] = c[3] * 255;
  }
  cx.putImageData(img, 0, 0);
  g.save(); g.beginPath(); path(); g.clip(); g.drawImage(cv, x0, y0, bw / dpr, bh / dpr); g.restore();
}

// a TEXTURE on a face: `tex: { img: () => canvas | null, uv: [[u, v] per corner, 0..1 of the image] }`, the corners in order
// round it -- the image put on by the one affine map that takes three of its corners where they are seen (a cloth's strip
// is a parallelogram: the wave bends it across, never along), clipped to the face grown by most of a pixel along it (so
// the next strip overlaps it: no hairline between them; its top and bottom stay the flag's edges), darkened as the face's own light would; false while the image
// is not there yet (its colour stands in)
function texture(g, tex, Q, light) {
  const img = tex.img(); if (!img || !img.width) return false;
  const uv = tex.uv.map(([u, v]) => [u * img.width, v * img.height]);
  const [u0, v0] = uv[0], du1 = uv[1][0] - u0, dv1 = uv[1][1] - v0, du2 = uv[3][0] - u0, dv2 = uv[3][1] - v0, det = du1 * dv2 - du2 * dv1;
  if (Math.abs(det) < 1e-9) return true;
  const [x0, y0] = Q[0], dx1 = Q[1][0] - x0, dy1 = Q[1][1] - y0, dx2 = Q[3][0] - x0, dy2 = Q[3][1] - y0;
  const A = (dx1 * dv2 - dx2 * dv1) / det, B = (dy1 * dv2 - dy2 * dv1) / det, C = (dx2 * du1 - dx1 * du2) / det, D = (dy2 * du1 - dy1 * du2) / det;
  const l = Math.hypot(dx1, dy1) || 1, eu = [dx1 / l * 0.8, dy1 / l * 0.8];
  g.save(); g.beginPath();
  [-1, 1, 1, -1].forEach((a, k) => { const x = Q[k][0] + a * eu[0], y = Q[k][1] + a * eu[1]; k ? g.lineTo(x, y) : g.moveTo(x, y); });
  g.closePath(); g.clip();
  g.transform(A, B, C, D, x0 - A * u0 - C * v0, y0 - B * u0 - D * v0); g.drawImage(img, 0, 0);
  if (light < 1) { g.fillStyle = `rgba(0,0,0,${((1 - light) * 0.75).toFixed(3)})`; g.fillRect(0, 0, img.width, img.height); }
  g.restore();
  return true;
}

// ---- the things (each a list of items; reused by every scene) -------------------------------------------------------
// a BOX: centre, half sizes along its axes; `glass`: seen through, both sides; `open`: no lid
function box(c, h, col = "box", { axes = [X, Y, Z], glass = false, open = false } = {}) {
  const out = [];
  for (let d = 0; d < 3; d++) for (const s of [1, -1]) {
    if (open && d === 1 && s === 1) continue;
    const n = mul(axes[d], s), e1 = axes[(d + 1) % 3], e2 = axes[(d + 2) % 3], h1 = h[(d + 1) % 3], h2 = h[(d + 2) % 3], fc = add(c, mul(n, h[d]));
    out.push({ k: "face", n, col, two: glass || open, a: glass ? 0.28 : 1,
      p: [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => add(add(fc, mul(e1, a * h1)), mul(e2, b * h2))) });
  }
  return out;
}
const block = (c, [w, h, d], col, o) => box(c, [w / 2, h / 2, d / 2], col, o);
// a soft shadow on a surface (the floor, a box's lid): an ellipse, fainter the higher what casts it
const shade = ([x, , z], rx, rz = rx, y = 0, a = 0.2) =>
  ({ k: "flat", col: "#000000", a, p: Array.from({ length: 18 }, (_, i) => [x + 0.04 + Math.cos(i / 18 * TAU) * rx, y + 0.002, z - 0.03 + Math.sin(i / 18 * TAU) * rz]) });
const floor = (w = 3.2, d = 1.8, at = [0, 0, 0]) => ({ k: "ground", col: "floor", p: [[-w / 2, 0, -d / 2], [w / 2, 0, -d / 2], [w / 2, 0, d / 2], [-w / 2, 0, d / 2]].map((q) => add(q, at)) });
// a box standing on the floor (or on `y`), its shadow under it
const crate = (x, z, size = [0.4, 0.4, 0.4], col = "box", o = {}, y = 0) =>
  [shade([x, 0, z], size[0] * 0.62, size[2] * 0.62, y, o.glass ? 0.1 : 0.22), block([x, y + size[1] / 2, z], size, col, o)];
const ball = (c, r = 0.12, col = "ball", on = 0) => [shade(c, r * (1.15 - Math.min(0.5, (c[1] - r - on) * 0.4)), r, on, Math.max(0.04, 0.22 - (c[1] - r - on) * 0.18)), { k: "ball", c, r, col }];
const limb = (a, b, r, col = "body", dim = false) => ({ k: "limb", a, b, r, col, dim });
// a TABLE (what a ball is under), a WALL (what it is on, touching), a TUNNEL (what it goes through)
const table = (x = 0) => [shade([x, 0, 0], 0.5, 0.33, 0, 0.12), block([x, 0.48, 0], [0.9, 0.06, 0.6], "wood"),
  ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => block([x + a * 0.4, 0.225, b * 0.25], [0.05, 0.45, 0.05], "wood"))];
const wall = () => block([0, 0.42, -0.2], [1.2, 0.84, 0.08], "wall");
const tunnel = () => { const G = { glass: true }; return [shade([0, 0, 0], 0.45, 0.3, 0, 0.1), block([0, 0.18, -0.22], [0.8, 0.36, 0.06], "glass", G), block([0, 0.18, 0.22], [0.8, 0.36, 0.06], "glass", G), block([0, 0.39, 0], [0.8, 0.06, 0.5], "glass", G)]; };
// an arrow on the floor: which way it went
const arrow = (x0, x1, z = 0.42) => {
  const d = Math.sign(x1 - x0), y = 0.003, hx = x1 - d * 0.14;
  return { k: "flat", col: "hi", a: 0.75, p: [[x0, y, z - 0.025], [hx, y, z - 0.025], [hx, y, z - 0.07], [x1, y, z], [hx, y, z + 0.07], [hx, y, z + 0.025], [x0, y, z + 0.025]] };
};

// A HAND: a palm, four round fingers of two joints and a thumb, on its sleeve. `w` the wrist, `f` where the fingers
// point, `u` the back of the hand (the palm faces -u), `curl` 0 open .. 1 a fist, `arm` toward the elbow, `reach` its
// length. Big beside the things it handles (a palm half a box long): what it does must be seen at a glance.
// (2026-12-04: of flesh, not wood -- the palm was a box, a brick with edges; now a flattened ellipsoid, shaded round,
//  broader at the knuckles than at the heel, a short wrist joining it to the sleeve and the ball of the thumb on its side)
const HS = 2, PALM = 0.1 * HS, PT = 0.03 * HS;
const FINGERS = [0.9, 1, 0.95, 0.75];                             // (index to little finger, as long as the middle one)
function hand({ w, f = [-1, 0, 0], u = Y, curl = 0, arm, reach = 0.55, s = HS }) {
  f = unit(f); u = unit(u);
  const side = unit(cross(u, f)), PL = 0.1 * s, PW = 0.09 * s, PT = 0.03 * s, F1 = 0.05 * s, F2 = 0.045 * s, FR = 0.012 * s;
  const bend = (a) => add(mul(f, Math.cos(a)), mul(u, -Math.sin(a)));   // (turned toward the palm)
  const f1 = bend(curl * 1.5), f2 = bend(curl * 2.7), ad = unit(arm ?? mul(f, -1));
  const out = [limb(add(w, mul(ad, 0.045)), add(w, mul(ad, reach)), 0.05, "body"),
    limb(add(w, mul(ad, 0.05)), add(w, mul(f, PL * 0.2)), PT * 0.62, "skin"),                                    // (the wrist, out of the sleeve)
    { k: "ell", c: add(w, mul(f, PL * 0.52)), ax: [mul(f, PL * 0.56), mul(side, PW * 0.56), mul(u, PT * 0.62)], col: "skin" },   // (the palm)
    { k: "ell", c: add(add(w, mul(f, PL * 0.3)), add(mul(side, -PW * 0.3), mul(u, -PT * 0.1))), ax: [mul(f, PL * 0.3), mul(side, PW * 0.24), mul(u, PT * 0.55)], col: "skin" }];   // (the ball of the thumb)
  FINGERS.forEach((k, i) => {
    const o = mul(side, PW * (0.36 - i * 0.24)), b0 = add(add(w, mul(f, PL - FR)), o), b1 = add(b0, mul(f1, F1 * k)), b2 = add(b1, mul(f2, F2 * k));
    out.push({ ...limb(b0, b1, FR, "skin"), edge: true }, { ...limb(b1, b2, FR * 0.95, "skin"), edge: true });
  });
  // (the thumb: from the palm's side near the wrist, out and forward when open, across under the fingers when closed)
  const t0 = add(add(w, mul(f, 0.025 * s)), mul(side, -PW * 0.45));
  const t1 = add(t0, add(add(mul(f, 0.035 * s), mul(side, -0.02 * s * (1 - curl))), mul(u, -0.02 * s)));
  const t2 = add(t1, add(add(mul(f, 0.035 * s * (1 - 0.4 * curl)), mul(side, 0.035 * s * curl - 0.008 * s)), mul(u, -0.012 * s * curl)));
  out.push({ ...limb(t0, t1, FR * 1.15, "skin"), edge: true }, { ...limb(t1, t2, FR * 1.05, "skin"), edge: true });
  return out;
}
// (where the wrist goes for the palm to lie on a point of a surface: `n` the surface's outward normal = the back of the hand)
const palmAt = (p, f, n) => sub(add(p, mul(n, PT / 2)), mul(unit(f), PALM / 2));

// A FIGURE: a mannequin of limbs. `at` its feet, `face` the way it looks (0: +x), the angles in radians -- hips and
// shoulders from straight down (forward +), knees bending back, elbows forward; `roll` the whole of it turned (lying), `over` drawn over what it lies or sits on
const TH = 0.44, SH = 0.44, TO = 0.52, UA = 0.29, FA = 0.27;
function figure({ at = [0, 0, 0], face = 0, lean = 0, hips = [0, 0], knees = [0, 0], arms = [0, 0], elbows = [0, 0], roll = 0, shadow = true, over = 0 } = {}) {
  const F = [Math.cos(face), 0, -Math.sin(face)], SIDE = [Math.sin(face), 0, Math.cos(face)];
  const W = ([x, y], z) => { const a = x * Math.cos(roll) - y * Math.sin(roll), b = x * Math.sin(roll) + y * Math.cos(roll); return add(at, add(add(mul(F, a), [0, b, 0]), mul(SIDE, z))); };
  const dir = (a, l) => [Math.sin(a) * l, -Math.cos(a) * l], plus = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const hip = [0, TH + SH], neck = plus(hip, [Math.sin(lean) * TO, Math.cos(lean) * TO]), head = plus(neck, [Math.sin(lean) * 0.18, Math.cos(lean) * 0.18]);
  const sh = plus(neck, [-Math.sin(lean) * 0.06, -Math.cos(lean) * 0.06]), out = [];
  for (const i of [0, 1]) {                                     // (0 the near side, 1 the far one: a shade darker)
    const z = i ? -1 : 1, dim = i === 1, a = hips[i] - knees[i];
    const knee = plus(hip, dir(hips[i], TH)), ankle = plus(knee, dir(a, SH)), toe = plus(ankle, [Math.cos(a) * 0.12, Math.sin(a) * 0.12]);
    const elbow = plus(sh, dir(arms[i], UA)), wrist = plus(elbow, dir(arms[i] + elbows[i], FA));
    const side = i ? "far" : "near", tag = (it, part) => ({ ...it, part, side });   // (each piece named: a part of the body lit -- pictworld.js)
    out.push(tag(limb(W(hip, z * 0.09), W(knee, z * 0.09), 0.065, "body", dim), "thigh"), tag(limb(W(knee, z * 0.09), W(ankle, z * 0.09), 0.055, "body", dim), "shin"),
      tag(limb(W(ankle, z * 0.09), W(toe, z * 0.09), 0.045, "body", dim), "foot"),
      tag(limb(W(sh, z * 0.17), W(elbow, z * 0.19), 0.05, "body", dim), "upperarm"), tag(limb(W(elbow, z * 0.19), W(wrist, z * 0.19), 0.045, "body", dim), "forearm"),
      tag({ k: "ball", c: W(wrist, z * 0.19), r: 0.05, col: "skin" }, "hand"));
  }
  out.push({ ...limb(W(hip, 0), W(sh, 0), 0.14), part: "torso" }, { k: "ball", c: W(head, 0), r: 0.12, col: "skin", part: "head" });
  // (2026-12-04: every figure a FACE -- two eyes, a mouth -- on the side it looks to; pictworld's withHead swaps it for a
  //  person's: hair, coloured eyes, brows. `plain` marks these)
  const hc = W(head, 0), r = 0.12, FW = [F[0] * Math.cos(roll), Math.sin(roll), F[2] * Math.cos(roll)], UP = [-F[0] * Math.sin(roll), Math.cos(roll), -F[2] * Math.sin(roll)];
  const on = (u, v) => add(hc, mul(unit(add(FW, add(mul(SIDE, u), mul(UP, v)))), r * 1.01));
  for (const s of [-1, 1]) out.push({ k: "ball", c: on(s * 0.33, 0.1), r: r * 0.13, col: "#2b2530", part: "face", plain: true });
  out.push({ ...limb(on(-0.22, -0.32), on(0, -0.38), r * 0.06, "#b0504a"), part: "face", plain: true }, { ...limb(on(0, -0.38), on(0.22, -0.32), r * 0.06, "#b0504a"), part: "face", plain: true });
  if (shadow) out.unshift(shade(W([0.1, 0], 0), roll ? 0.9 : 0.35, 0.22, 0, 0.18));
  return over ? out.map((it) => ({ ...it, over })) : out;
}
// (a pose standing on the floor: lowered so that its lower foot is on it)
function grounded(p) {
  const low = Math.max(...[0, 1].map((i) => TH * Math.cos(p.hips[i]) + SH * Math.cos(p.hips[i] - p.knees[i])));
  return { ...p, at: add(p.at ?? [0, 0, 0], [0, low - TH - SH, 0]) };
}
// a step of walking or running: `ph` the phase (a whole step pair: 1)
function gait(ph, run = false) {
  const A = run ? 0.75 : 0.42, K = run ? 1.7 : 0.75, leg = (q) => [A * Math.sin(q), K * Math.max(0, Math.cos(q)) + (run ? 0.25 : 0.05)];
  const [h0, k0] = leg(ph * TAU), [h1, k1] = leg(ph * TAU + Math.PI);
  return { lean: run ? 0.28 : 0.04, hips: [h0, h1], knees: [k0, k1], arms: [-h0 * 0.9, -h1 * 0.9], elbows: run ? [1.5, 1.5] : [0.3, 0.3] };
}

// THE TIME LINE: an arrow from the past (left, -1.45) to the future (+1.45), "now" a pin at 0. On it: lit SPANS
// ([from, to] or {from, to, col}), DOTS -- moments ({at, col, label, ghost}) --, a FLAG (a moment aimed at: a teal
// pole), a GAP (a stretch cut out), a CROSS over all of it (never). `from`/`to`, `moment`: one span, one dot.
const L = 1.45;
function timeline({ from = null, to = null, moment = null, spans = [], dots = [], now = true, flag = null, gap = null, cross = false } = {}) {
  if (from != null) spans = [[from, to], ...spans];
  if (moment != null) dots = [{ at: moment }, ...dots];
  const out = [floor(3.6, 1.2)], line = (a, b) => out.push(block([(a + b) / 2, 0.03, 0], [b - a, 0.06, 0.08], "mute"));
  if (gap) { line(-L, gap[0]); line(gap[1], L); } else line(-L, L);
  out.push({ k: "face", n: Y, col: "mute", two: true, p: [[L, 0.061, -0.11], [L + 0.24, 0.061, 0], [L, 0.061, 0.11]] });
  for (let x = -1.2; x < 1.25; x += 0.4) if (!gap || x < gap[0] || x > gap[1]) out.push(block([x, 0.05, 0], [0.025, 0.06, 0.16], "mute"));
  spans.forEach((sp, i) => {                                    // (each later span a little thicker: drawn over the ones before)
    const [a, b, col = "hi"] = Array.isArray(sp) ? sp : [sp.from, sp.to, sp.col], h = 0.05 + i * 0.012;
    out.push(block([(a + b) / 2, 0.045 + h / 2, 0], [Math.max(0.03, b - a), h, 0.17 + i * 0.02], col).map((f) => ({ ...f, over: i * 0.5 })));
  });
  for (const d of dots) {
    const r = d.r ?? 0.09, y = 0.06 + r + (d.y ?? 0);
    out.push(d.ghost ? { k: "ball", c: [d.at, y, 0], r, col: "dim", a: 0.5 } : ball([d.at, y, 0], r, d.col ?? "ball", 0.06));
    if (d.label != null) out.push({ k: "text", text: String(d.label), c: [d.at, y + r + 0.13, 0], size: 0.17, col: "ink" });
  }
  if (flag != null) out.push(block([flag, 0.26, -0.12], [0.025, 0.4, 0.025], "hi"), { k: "face", n: Z, col: "hi", two: true, p: [[flag, 0.46, -0.12], [flag + 0.2, 0.41, -0.12], [flag, 0.36, -0.12]] });
  const lit = spans.some((sp) => { const [a, b] = Array.isArray(sp) ? sp : [sp.from, sp.to]; return a <= 0 && b >= 0 && b - a < 0.5; });
  if (now) out.push(block([0, 0.3, 0], [0.03, 0.5, 0.03], "ink"), { k: "ball", c: [0, 0.6, 0], r: 0.07, col: lit ? "hi" : "ink" });
  if (cross) out.push(xmark([0, 0.3, 0.1], 0.5));
  return out;
}
// A CALENDAR: a month of days as tiles, 7 to a week (the weekend's two tinted), each with its number (the first `from`);
// the lit ones raised; `today` a pin just behind its tile
function calendar({ rows = 4, from = 1, lit = () => false, today = null, tile = 0.3, gap = 0.05 } = {}) {
  const out = [], step = tile + gap, x0 = -3 * step, z0 = -((rows - 1) / 2) * step;
  for (let r = 0; r < rows; r++) for (let c = 0; c < 7; c++) {
    const on = lit(r, c), x = x0 + c * step, z = z0 + r * step;
    out.push(block([x, on ? 0.05 : 0.02, z], [tile, on ? 0.1 : 0.04, tile], on ? "hi" : c >= 5 ? "weekend" : "tile"),
      { k: "text", text: String(from + r * 7 + c), c: [x, on ? 0.101 : 0.041, z + 0.02], size: tile * 0.5, col: on ? "#ffffff" : "ink", over: 0.05 });
    if (today && today[0] === r && today[1] === c) out.push(block([x, 0.3, z - tile * 0.5 - 0.06], [0.025, 0.5, 0.025], "ink"), { k: "ball", c: [x, 0.57, z - tile * 0.5 - 0.06], r: 0.06, col: "ink" });
  }
  return [floor(3, 2.4), out];
}
// a YEAR: twelve small months, each a slab of tiny days
function year({ lit = () => true } = {}) {
  const out = [floor(3.4, 2.4)];
  for (let m = 0; m < 12; m++) {
    const x = (m % 4 - 1.5) * 0.72, z = (Math.floor(m / 4) - 1) * 0.6, on = lit(m);
    out.push(block([x, 0.02, z], [0.62, 0.04, 0.5], on ? "hi" : "tile"));
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
      const tx = x - 0.24 + c * 0.08, tz = z - 0.17 + r * 0.085;
      out.push({ k: "face", n: Y, col: on ? "card" : "weekend", a: on ? 0.75 : 1, p: [[tx - 0.03, 0.041, tz - 0.03], [tx + 0.03, 0.041, tz - 0.03], [tx + 0.03, 0.041, tz + 0.03], [tx - 0.03, 0.041, tz + 0.03]] });
    }
  }
  return out;
}
// A CLOCK: a face, its twelve marks, the hands (angles clockwise from twelve, in turns), what the long hand has swept lit
// (each layer `over` the one under it -- sorted by its own depth, a mark on the dial's far half went behind the dial)
function clock({ minute = 0, hour = 0, second = null, swept = null } = {}) {
  const C = [0, 0.78, 0], R = 0.55, ring = (r, n = 40, z = 0) => Array.from({ length: n }, (_, i) => add(C, [Math.sin(i / n * TAU) * r, Math.cos(i / n * TAU) * r, z]));
  const out = [floor(2.4, 1.2), block([0, 0.1, -0.05], [0.5, 0.2, 0.25], "wood"),
    { k: "face", n: Z, col: "ink", lit: true, p: ring(R + 0.05, 40, -0.03) }, { k: "face", n: Z, col: "card", lit: true, over: 0.01, p: ring(R, 40, -0.02) }];
  if (swept) { const [a, b] = swept, n = Math.max(2, Math.ceil((b - a) * 40)); out.push({ k: "face", n: Z, col: "hi", a: 0.45, lit: true, over: 0.5, p: [add(C, [0, 0, -0.015]), ...Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * TAU; return add(C, [Math.sin(t) * R * 0.95, Math.cos(t) * R * 0.95, -0.015]); })] }); }
  for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; out.push(block(add(C, [Math.sin(t) * R * 0.86, Math.cos(t) * R * 0.86, 0]), [0.03, i % 3 ? 0.06 : 0.1, 0.02], "ink", { axes: [[Math.cos(t), -Math.sin(t), 0], [Math.sin(t), Math.cos(t), 0], Z] }).map((f) => ({ ...f, over: 0.6 }))); }
  const hand = (turn, len, wid, col, z) => { const t = turn * TAU, d = [Math.sin(t), Math.cos(t), 0]; return block(add(C, [d[0] * len / 2, d[1] * len / 2, z]), [wid, len, 0.015], col, { axes: [[Math.cos(t), -Math.sin(t), 0], d, Z] }).map((f) => ({ ...f, over: 0.6 + z * 5 })); };
  out.push(hand(hour, R * 0.55, 0.05, "ink", 0.01), hand(minute, R * 0.82, 0.035, "ink", 0.02));
  if (second != null) out.push(hand(second, R * 0.88, 0.014, "ball", 0.03));
  out.push({ k: "ball", c: add(C, [0, 0, 0.04]), r: 0.035, col: "ink", over: 0.9 });
  return out;
}
// a HOUSE on its grass under the sky (morning, evening, night): its window lit after dark
function house(lit = false, night = false) {
  const roof = (p, n) => ({ k: "face", n: unit(n), col: "wood", two: true, p });
  return [{ ...floor(6, 5), col: night ? "#2f4433" : "grass" }, shade([0, 0, -0.2], 0.55, 0.4, 0, 0.15), block([0, 0.35, -0.2], [0.8, 0.7, 0.6], "wall"),
    roof([[-0.46, 0.7, -0.53], [0.46, 0.7, -0.53], [0.46, 1.0, -0.2], [-0.46, 1.0, -0.2]], [0, 0.74, -0.67]),
    roof([[-0.46, 0.7, 0.13], [0.46, 0.7, 0.13], [0.46, 1.0, -0.2], [-0.46, 1.0, -0.2]], [0, 0.74, 0.67]),
    { k: "face", n: X, col: "wood", p: [[0.4, 0.7, -0.5], [0.4, 0.7, 0.1], [0.4, 0.98, -0.2]] },
    { k: "face", n: Z, col: lit ? "window" : "glass", lit, over: 0.05, p: [[-0.22, 0.32, 0.101], [-0.02, 0.32, 0.101], [-0.02, 0.52, 0.101], [-0.22, 0.52, 0.101]] },
    { k: "face", n: Z, col: "wood", over: 0.05, p: [[0.12, 0, 0.101], [0.3, 0, 0.101], [0.3, 0.42, 0.101], [0.12, 0.42, 0.101]] }];
}

// ---- more things: marks, water, ramps, solids, flat shapes --------------------------------------------------------------
// a CROSS (no, not, never: two red bars) and a TICK (yes, done: teal), standing, facing the onlooker
function xmark(c, s = 0.3, col = "red") {
  const d = s / 2, w = s * 0.13, bar = (dx) => { const u = unit([dx, 1, 0]); return box(c, [w / 2, Math.hypot(d, d), 0.012], col, { axes: [[u[1], -u[0], 0], u, Z] }); };
  return [bar(1), bar(-1)].map((f) => f.map((it) => ({ ...it, lit: true, over: 1 })));
}
function tick(c, s = 0.3, col = "hi") {
  const w = s * 0.13, seg = (a, b) => { const m = mul(add(a, b), 0.5), u = unit(sub(b, a)), l = Math.hypot(...sub(b, a)) + w; return box(m, [w / 2, l / 2, 0.012], col, { axes: [[u[1], -u[0], 0], u, Z] }); };
  const p0 = add(c, [-s * 0.45, 0, 0]), p1 = add(c, [-s * 0.12, -s * 0.32, 0]), p2 = add(c, [s * 0.5, s * 0.45, 0]);
  return [seg(p0, p1), seg(p1, p2)].map((f) => f.map((it) => ({ ...it, lit: true, over: 1 })));
}
const text = (t, c, size = 0.2, col = "ink", over = 0.5) => ({ k: "text", text: String(t), c, size, col, over });
// WATER in a glass box (x, z centre; w, d, h its size; `level` 0..1): the glass, the water a lighter block inside
function tank(x, z, [w, h, d], level, { col = "water" } = {}) {
  const out = [shade([x, 0, z], w * 0.6, d * 0.6, 0, 0.1)];
  if (level > 0.005) out.push(block([x, h * level / 2, z], [w * 0.96, h * level, d * 0.96], col, { glass: true }).map((f) => ({ ...f, a: 0.7 })));
  out.push(block([x, h / 2, z], [w, h, d], "glass", { glass: true, open: true }));
  return out;
}
// a RAMP: a wedge rising to the right, `h` high over `w`
function ramp(x0, w, h, d = 0.5, col = "wood") {
  const A = [x0, 0, -d / 2], B2 = [x0 + w, 0, -d / 2], C = [x0 + w, h, -d / 2], A2 = [x0, 0, d / 2], B3 = [x0 + w, 0, d / 2], C2 = [x0 + w, h, d / 2];
  const n = unit([-h, w, 0]);
  return [shade([x0 + w * 0.6, 0, 0], w * 0.55, d * 0.6, 0, 0.15), { k: "face", n, col, p: [A, C, C2, A2] }, { k: "face", n: X, col, p: [B2, C, C2, B3] },
    { k: "face", n: Z, col, p: [A2, B3, C2] }, { k: "face", n: mul(Z, -1), col, p: [A, C, B2] }];
}
// SOLIDS standing on the floor: a CYLINDER (`n` sides), a CONE, a PYRAMID
function cylinder(c, r, h, col = "hi", n = 24, y0 = 0) {
  const out = [shade(c, r * 1.1, r * 1.1, y0, 0.2)], ring = (y) => Array.from({ length: n }, (_, i) => [c[0] + Math.cos(i / n * TAU) * r, y, c[2] + Math.sin(i / n * TAU) * r]);
  const lo = ring(y0), hi = ring(y0 + h);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, m = (i + 0.5) / n * TAU; out.push({ k: "face", n: [Math.cos(m), 0, Math.sin(m)], col, smooth: true, p: [lo[i], lo[j], hi[j], hi[i]] }); }
  out.push({ k: "face", n: Y, col, p: [...hi].reverse() });
  return out;
}
function cone(c, r, h, col = "hi", n = 24) {
  const out = [shade(c, r * 1.1, r * 1.1, 0, 0.2)], top = [c[0], h, c[2]];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2;
    out.push({ k: "face", n: unit([Math.cos(m) * h, r, Math.sin(m) * h]), col, smooth: true, p: [[c[0] + Math.cos(a) * r, 0, c[2] + Math.sin(a) * r], [c[0] + Math.cos(b) * r, 0, c[2] + Math.sin(b) * r], top] }); }
  return out;
}
function pyramid(c, s, h, col = "hi") {
  const top = [c[0], h, c[2]], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + a * s / 2, 0, c[2] + b * s / 2]), out = [shade(c, s * 0.7, s * 0.7, 0, 0.2)];
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], m = mul(add(a, b), 0.5); out.push({ k: "face", n: unit(add(mul(sub(m, [c[0], 0, c[2]]), h), [0, s / 2 * 0.5, 0])), col, p: [a, b, top] }); }
  return out;
}
// a FLAT shape lying on the floor (points [x, z]), a little above it; a STROKE on the floor (points [x, z]: round ends)
const flat = (pts, col = "hi", y = 0.012, a = 1) => ({ k: "face", n: Y, col, two: true, lit: true, a, p: pts.map(([x, z]) => [x, y, z]) });
const stroke = (pts, r = 0.035, col = "hi", y = 0.02) => pts.slice(1).map((q, i) => limb([pts[i][0], y, pts[i][1]], [q[0], y, q[1]], r, col));
const circlePts = (cx, cz, r, n = 40, a0 = 0, a1 = TAU) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
// a PIE of `n` slices, `k` lit (a fraction), on the floor
function pie(cx, cz, r, k, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(flat([[cx, cz], ...circlePts(cx, cz, r * 0.97, Math.max(4, Math.ceil(40 / n)), -Math.PI / 2 + i / n * TAU + 0.02, -Math.PI / 2 + (i + 1) / n * TAU - 0.02)], i < k ? "hi" : "tile"));
  return out;
}

// ---- motion: keys over the scene's time (0..1), eased between -------------------------------------------------------
const SMOOTH = (t) => t * t * (3 - 2 * t), IN = (t) => t * t, OUT = (t) => 1 - (1 - t) * (1 - t), LIN = (t) => t;
// keys(t, [[t0, v0], [t1, v1, ease], ...]): the value at t (a number or a vector); a key's ease is how it is reached
function keys(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const [a, va] = ks[i - 1], [b, vb, e = SMOOTH] = ks[i]; return mix(va, vb, e((t - a) / (b - a || 1))); }
  return ks.at(-1)[1];
}
// a hop: from a to b in an arc `h` high over u (0..1)
const hop = (a, b, u, h) => add(mix(a, b, u), [0, h * Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0]);
const bounce = (t, t0, y0, y1) => {   // (falling from y0 at t0 to the floor at y1, two bounces after)
  const d = 0.22;
  return keys(t, [[t0, y0], [t0 + d, y1, IN], [t0 + d + 0.07, y1 + (y0 - y1) * 0.22, OUT], [t0 + d + 0.14, y1, IN], [t0 + d + 0.18, y1 + (y0 - y1) * 0.06, OUT], [t0 + d + 0.22, y1, IN]]);
};

export { add, sub, mul, dot, cross, unit, mean, mix, X, Y, Z, TAU, camera, palette, tone, paint, deep, underwater, box, block, shade, floor, crate, ball, limb, table, wall,
  tunnel, arrow, hand, HS, PALM, PT, palmAt, figure, grounded, gait, TH, SH, timeline, calendar, year, clock, house, xmark, tick, text, tank, ramp,
  cylinder, cone, pyramid, flat, stroke, circlePts, pie, SMOOTH, IN, OUT, LIN, keys, hop, bounce };
