// pictflat.js -- FLAT PICTURES: the things that read best drawn flat, as an illustration (a knife, a carrot, a river, a
// coat), drawn in 2-D, and drawn together: a BOARD is one picture of a whole corner of the vocabulary -- the table laid
// (plate, knife, fork, spoon, cup), the land (mountains, a river, a lake, the sea), a room and its furniture -- each thing
// on it a named PART. A concept's picture is its board with its part MEANT: in its own colours (no glow: the colour
// against the grey is enough), still -- moving only where the move is the word (driven, flying, falling: the part's own `go`); everything else faded to grey. So a
// dozen words share one picture, each seeing itself in it among its neighbours. The boards: engine/pictboards.js.
//
//   board(BOARDS, name)(part ...more)     the scene (`table knife`, `table cutlery`: a group, `room all`: the whole board,
//                                         `body head pain`: a mark -- the board's `marks`); null for a part it has not
//   a scene: { flat(g, W, H, t, P), dur, draw(t) }   (pictures.js paints it through flat(); draw(t) runs it blind, for
//                                         the checks in node)
//
// A board: { bg(d) -- under everything; parts: [[id, x, y, scale, draw(d), opts]...] in drawing order, on a 340 x 200
//   sheet (y down), each drawn in its own frame (x, y its origin; scale); groups: { name: [ids] }; marks: { name(d, part) } }.
// A part's opts: go [dx, dy] (how far it moves, there and back, where the move is the word -- a car driven [6, 0], a
//   parachute falling [0, 5]; none, or a plain lift [0, -k], still: the part meant is only lit, never bobbed), on (the id of the part it belongs to -- a heel on its shoe: they move together), rot (turned, radians), front (drawn last when meant: a thing others overlap), box [x0, y0, x1, y1] (in its frame:
//   where a mark goes -- else round its origin).
// The drawer d (in the part's frame): ell, circle, rect, poly, blob (a smooth closed shape through points), line (a
// stroke through points), curve (a smooth one), arc, text; colours "#rrggbb" (faded when not meant), outlines a darker
// shade of the fill, kept a pixel wide whatever the scale. WATER is never one flat colour: a fill or a stroke with
// `{ water: true }` (the sea, a lake, a river, a pond, a bath) gets water's gradient, ripples and streaks (waterFill).

const TAU = 2 * Math.PI;
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgbHex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export const darker = (h, k = 0.68) => rgbHex(hexRgb(h).map((v) => v * k));
export const lighter = (h, k = 0.35) => rgbHex(hexRgb(h).map((v) => v + (255 - v) * k));
// (a person's DRESS, flat: a fitted bodice from the shoulders (`top`) to a narrow waist, the skirt curving out over the
//  hips and flaring to a hem that waves in soft folds (`hem` its height, `w` half its width) -- not a trapezoid; the folds
//  a shade darker, from the hips down to the hem's troughs. Drawn from the feet, 0 0, as the boards' people are)
export function frock(d, col, { top = -66, hem = -10, w = 22 } = {}) {
  const waist = top + (hem - top) * 0.42, hip = waist + (hem - waist) * 0.28, waves = 4, N = waves * 6, wav = [];
  for (let i = 0; i <= N; i++) { const x = w - (2 * w * i) / N; wav.push([x * (1 - 0.04 * Math.sin((i / N) * Math.PI)), hem + 1.3 * Math.cos((i / N) * waves * 2 * Math.PI)]); }
  const R = [[12, top], [10.5, top + 8], [9, waist], [12.5, hip], [w - 3.5, hem - (hem - hip) * 0.4]];
  d.blob([...R, ...wav, ...R.map(([x, y]) => [-x, y]).reverse()], col);
  for (let k = 1; k < waves * 2; k += 2) { const [x, y] = wav[k * 3]; d.curve([[x * 0.5, hip + 4], [x * 0.85, (hip + y) / 2 + 3], [x, y - 1.5]], 0.8, darker(col, 0.84), { line: 0 }); }
  d.line([[-9, waist], [9, waist]], 1.6, darker(col, 0.82), { line: 0 });
}
// (a thing not meant: its colour greyed and sunk toward the card -- its shape still there, its light and dark)
function fader(P) {
  const card = hexRgb(P.dark ? "#22202e" : "#f6f5fb"), memo = new Map();
  return (h) => {
    if (!h || h[0] !== "#" || h.length !== 7) return h;
    if (!memo.has(h)) {
      const c = hexRgb(h), l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
      memo.set(h, rgbHex(c.map((v, i) => { const gr = v + (l - v) * 0.88; return gr + (card[i] - gr) * (P.dark ? 0.55 : 0.5); })));
    }
    return memo.get(h);
  };
}

// a smooth closed path through points (Catmull-Rom as cubic Béziers); open: the ends as they are
function smooth(g, pts, closed) {
  const n = pts.length, P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  g.moveTo(...pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) g.closePath();
}

function drawer(g, C, k) {
  // (fill, then the outline: a darker shade of the fill, `line` pixels wide whatever the frame's scale; line 0: none;
  //  `water: true` -- a sea, a lake, a pond -- water's own fill instead of the flat colour: waterFill below)
  const fs = (col, o = {}, path, box) => {
    if (col && o.water && path && box) waterFill(g, C, col, o, path, box);
    else if (col) { g.fillStyle = C(col); g.fill(o.rule ?? "nonzero"); }
    const lw = o.line ?? 1;
    if (lw && (o.edge || col)) { g.strokeStyle = C(o.edge ?? darker(col)); g.lineWidth = lw / k; g.lineJoin = "round"; g.stroke(); }
  };
  const d = {
    g, C, k,
    ell(x, y, rx, ry, col, o = {}) {
      const path = () => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), o.rot ?? 0, o.a0 ?? 0, o.a1 ?? TAU); if (o.a1 != null && o.close) g.closePath(); };
      path(); fs(col, o, path, [x - rx, y - ry, x + rx, y + ry]);
    },
    circle(x, y, r, col, o) { d.ell(x, y, r, r, col, o); },
    rect(x, y, w, h, col, o = {}) { const path = () => { g.beginPath(); g.roundRect(x, y, w, h, o.r ?? 0); }; path(); fs(col, o, path, [x, y, x + w, y + h]); },
    poly(pts, col, o = {}) { const path = () => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); }; path(); fs(col, o, path, boxOf(pts)); },
    blob(pts, col, o = {}) { const path = () => { g.beginPath(); smooth(g, pts, true); }; path(); fs(col, o, path, boxOf(pts)); },
    // (a stroke: the outline a darker one under it, a little wider -- `line: 0` for none; `water`: a stream -- a lighter
    //  broken line down its middle and a thin sparkle, never one flat band)
    line(pts, w, col, o = {}) {
      g.lineCap = o.cap ?? "round"; g.lineJoin = "round";
      const path = () => { g.beginPath(); if (o.smooth) smooth(g, pts, false); else pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); };
      if ((o.line ?? 1) && !o.flat) { path(); g.strokeStyle = C(o.edge ?? darker(col)); g.lineWidth = w + 2 * (o.line ?? 1) / k; g.stroke(); }
      path(); g.strokeStyle = C(col); g.lineWidth = w; if (o.dash) g.setLineDash(o.dash); g.stroke(); g.setLineDash([]);
      if (o.water) {
        path(); g.strokeStyle = C(darker(col, 0.86)); g.lineWidth = w * 0.55; g.stroke();
        path(); g.strokeStyle = C(lighter(col, 0.4)); g.lineWidth = w * 0.3; g.setLineDash([w * 1.4, w * 1.1]); g.stroke();
        path(); g.strokeStyle = C(lighter(col, 0.8)); g.lineWidth = w * 0.12; g.setLineDash([w * 0.5, w * 2.6]); g.lineDashOffset = w; g.stroke();
        g.setLineDash([]); g.lineDashOffset = 0;
      }
    },
    curve(pts, w, col, o = {}) { d.line(pts, w, col, { ...o, smooth: true }); },
    arc(x, y, r, a0, a1, w, col, o = {}) { g.lineCap = "round"; g.beginPath(); g.arc(x, y, r, a0, a1); g.strokeStyle = C(col); g.lineWidth = w; g.stroke(); },
    text(s, x, y, size, col, o = {}) { g.font = `${o.weight ?? 700} ${size}px system-ui, sans-serif`; g.textAlign = o.align ?? "center"; g.textBaseline = "middle"; g.fillStyle = C(col); g.fillText(s, x, y); },
    // (a WHEEL seen from the side, at x, y, radius r: a car's -- a black tyre with its tread's edge, a silver rim, five
    //  spokes round the hub (the game's modern wheel) -- or `{ wood: true }` an old cart's: an iron tyre on a wooden felloe,
    //  turned spokes from a round hub (the game's cart wheel); `rim` the rim's colour; a small one only tyre and hub)
    wheel(x, y, r, o = {}) {
      if (o.wood) {
        const n = r < 6 ? 6 : r < 12 ? 8 : 12;
        for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; d.line([[x + Math.cos(a) * r * 0.18, y + Math.sin(a) * r * 0.18], [x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7]], Math.max(0.7, r * 0.09), "#846040", { line: 0.4 }); }
        d.arc(x, y, r * 0.8, 0, TAU, r * 0.22, "#6e5034"); d.arc(x, y, r * 0.69, 0, TAU, Math.max(0.4, r * 0.03), "#4e3a24");   // (the felloe, between the spokes and the tyre)
        d.arc(x, y, r * 0.95, 0, TAU, r * 0.1, "#55555c");                                                                      // (the iron tyre)
        d.circle(x, y, r * 0.2, "#4e3a24"); d.circle(x, y, r * 0.08, "#8a8a92", { line: 0 });
        return;
      }
      const rim = o.rim ?? "#c9cdd4";
      d.circle(x, y, r, "#2b2b33"); if (r >= 5) d.circle(x, y, r * 0.84, null, { edge: "#45454f", line: 0.6 });
      d.circle(x, y, r * 0.55, rim);
      if (r >= 5) {
        d.circle(x, y, r * 0.45, darker(rim, 0.62), { line: 0 });
        for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * TAU; d.line([[x + Math.cos(a) * r * 0.1, y + Math.sin(a) * r * 0.1], [x + Math.cos(a) * r * 0.47, y + Math.sin(a) * r * 0.47]], r * 0.11, rim, { line: 0 }); }
      }
      d.circle(x, y, r * (r >= 5 ? 0.14 : 0.2), lighter(rim, 0.4), { line: r >= 5 ? 0.5 : 0 });
    },
    // (drawn only inside a shape: `inside(pts, () => ...)` -- smooth, or `{ poly: true }` straight)
    inside(pts, f, o = {}) { g.save(); g.beginPath(); if (o.poly) pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); else smooth(g, pts, true); g.clip(); f(); g.restore(); },
    // (the same shape at several places: `each([[x, y]...], (x, y, i) => ...)`)
    each(at, f) { at.forEach((p, i) => f(p[0], p[1], i)); },
  };
  return d;
}

const boxOf = (pts) => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
// WATER (a part's or a background's fill `{ water: true }`): a gradient, lighter at the top (far off: the sky in it) and
// deeper at the bottom, then -- inside the shape -- rows of small RIPPLES (a light crest over a darker trough), smaller
// and denser toward the top as water seen at a slant is, and a few long light streaks; then the outline as any fill's.
// Seeded by the shape's place: the same water every frame. Faded with the rest when not meant (its colours through C).
function waterFill(g, C, col, o, path, [x0, y0, x1, y1]) {
  const gr = g.createLinearGradient(0, y0, 0, Math.max(y1, y0 + 1));
  if (!gr) { g.fillStyle = C(col); g.fill(o.rule ?? "nonzero"); return path(); }   // (the checks' canvas that does nothing)
  gr.addColorStop(0, C(lighter(col, 0.3))); gr.addColorStop(0.5, C(col)); gr.addColorStop(1, C(darker(col, 0.8)));
  g.fillStyle = gr; g.fill(o.rule ?? "nonzero");
  const W = x1 - x0, H = y1 - y0; if (W < 4 || H < 3) return path();
  let seed = (Math.round(x0 * 7 + y0 * 13 + W * 3) % 2147483646 + 2147483646) % 2147483646 + 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const light = C(lighter(col, 0.62)), dark = C(darker(col, 0.72)), crest = (x, y, s, c, w) => {
    g.beginPath(); g.moveTo(x - s, y); g.quadraticCurveTo(x - s / 2, y - s * 0.32, x, y); g.quadraticCurveTo(x + s / 2, y - s * 0.32, x + s, y);
    g.strokeStyle = c; g.lineWidth = w; g.stroke();
  };
  g.save(); path(); g.clip(); g.lineCap = "round";
  const top = Math.min(1, H / 40);                              // (a thin strip of water: no slant to speak of)
  for (let y = y0 + 3, row = 0; y < y1; row++) {
    const u = (y - y0) / H, s = 2 + 3.2 * (1 - top + top * u), step = s * 2.1;   // (nearer, lower: bigger, further apart)
    for (let x = x0 + (row % 2 ? step * 1.3 : 0) + rnd() * step; x < x1; x += step * (1.6 + rnd() * 1.6)) {
      if (rnd() < 0.35) continue;
      g.globalAlpha = 0.55; crest(x, y + s * 0.28, s, dark, 0.7);
      g.globalAlpha = 0.85; crest(x, y, s, light, 0.75);
    }
    y += s * 1.15;
  }
  g.globalAlpha = 0.6;
  for (let i = 0; i < Math.min(5, Math.ceil(W / 60)); i++) {   // (long streaks of light)
    const y = y0 + H * (0.1 + 0.8 * rnd()), x = x0 + W * rnd() * 0.7, l = W * (0.12 + 0.18 * rnd());
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.strokeStyle = C(lighter(col, 0.75)); g.lineWidth = 0.6; g.stroke();
  }
  g.restore(); path();
}

// where a board's meant parts are, and how near to come: drawn alone once on a small canvas, their pixels' box. Small
// (under ~9 % of the board): the view closes in (at most 2.6 x), the part about a third of it, its neighbours still round
// it, grey -- a word among 30 shelf things was a speck. Big enough, or no canvas (node checks): the whole board.
function zoomOn(B, meant, paint) {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas"); cv.width = 340; cv.height = 200;
  const g = cv.getContext("2d", { willReadFrequently: true });
  try { paint(g, 1, 0.5, (h) => h, true); } catch { return null; }
  const d = g.getImageData(0, 0, 340, 200).data;
  let x0 = 340, y0 = 200, x1 = -1, y1 = -1;
  for (let y = 0; y < 200; y++) for (let x = 0; x < 340; x++) if (d[(y * 340 + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, frac = (bw * bh) / (340 * 200);
  if (frac > 0.09) return null;
  const k = Math.min(2.6, Math.sqrt(0.11 / frac), 300 / bw, 170 / bh);
  if (k < 1.25) return null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  return { k, cx: clamp((x0 + x1) / 2, 170 / k, 340 - 170 / k), cy: clamp((y0 + y1) / 2, 100 / k, 200 - 100 / k) };
}

// a canvas that does nothing (the checks draw the boards in node, to see they run)
const NULL = new Proxy({}, { get: (o, key) => (key in o ? o[key] : () => {}), set: (o, key, v) => ((o[key] = v), true) });
const PAL0 = { dark: false, hi: "#0d9488", card: "#ffffff" };

export function board(BOARDS, name) {
  return (want = "all", ...more) => {
    const B = BOARDS[name]; if (!B) return null;
    const ids = B.parts.map((p) => p[0]);
    const meant = new Set(want === "all" ? ids : B.groups?.[want] ?? (ids.includes(want) ? [want] : []));
    if (!meant.size) return null;
    const mark = more.length ? B.marks?.[more[0]] : null; if (more.length && !mark) return null;
    const all = want === "all";
    const plain = (h) => h;
    // (a part ON another -- a shoe's heel -- moves with it: its host meant, it moves too, in its colours; it meant, its
    //  host moves with it, grey -- the two never come apart)
    // (2026-11-22: a part meant is STILL, only lit -- a lift up and down distracts and tells nothing; it moves only where
    //  the move is the word: driven, flying, falling -- a `go` with a sideways part, or down. A plain lift, [0, -k], is still)
    const goOf = (pid) => { const g = B.parts.find((q) => q[0] === pid)?.[5]?.go; return g && (g[0] || g[1] > 0) ? g : null; };
    const paint = (g, s, u, fade, meantOnly, P = PAL0) => {
      if (B.bg && !meantOnly) { g.save(); B.bg(drawer(g, all || B.bgLit ? plain : fade, s), P); g.restore(); }
      const late = [];
      const one = ([id, x, y, k = 1, draw, o = {}]) => {
        const on = meant.has(id), withHost = !!o.on && meant.has(o.on), carries = B.parts.some((q) => q[5]?.on === id && meant.has(q[0]));
        if (meantOnly && !on && !withHost) return;
        const go = all ? null : on || withHost ? goOf(o.on ?? id) : carries ? goOf(id) : null;
        g.save(); g.translate(x + (go ? go[0] * u : 0), y + (go ? go[1] * u : 0)); if (o.rot) g.rotate(o.rot); g.scale(k, k);
        draw(drawer(g, on || withHost ? plain : fade, k * s));
        if (on && mark) { mark(drawer(g, plain, k * s), o.box ?? [-10, -10, 10, 10], u); }
        g.restore();
      };
      for (const p of B.parts) { if (meant.has(p[0]) && !all && p[5]?.front) late.push(p); else one(p); }
      late.forEach((p) => one(p));
    };
    const scene = {
      dur: 2.4,
      still: 0.5,                                              // (a still picture: the part at the top of its move)
      flat(g, W, H, t, P) {
        const s0 = Math.min(W / 340, H / 200), u = 0.5 - 0.5 * Math.cos(TAU * t);
        const Z = all || P.whole ? null : (scene.zoom ??= zoomOn(B, meant, paint) ?? false) || null;   // (a small part meant: the view closes in on it -- not where the words of a board are compared: P.whole)
        const s = s0 * (Z?.k ?? 1);
        g.save(); g.translate((W - 340 * s0) / 2, (H - 200 * s0) / 2); g.scale(s0, s0);
        if (Z) { g.beginPath(); g.rect(0, 0, 340, 200); g.clip(); g.translate(170, 100); g.scale(Z.k, Z.k); g.translate(-Z.cx, -Z.cy); }
        paint(g, s, u, fader(P), false, P);
        g.restore();
      },
      draw(t) { scene.flat(NULL, 340, 200, t, PAL0); return []; },
    };
    return scene;
  };
}
