// pictplain.js -- PLAIN PICTURES (2026-12-04): what is drawn as well flat as in depth -- how many (count 7), which in
// a row (nth 3), a share, piles, a sum, a fraction, times, a percent, a chart, the colours and the spectrum -- drawn
// in 2-D on a 340 x 200 sheet, like a page of a picture book: glossy balls, squares, pies, big numerals. No camera,
// no floor in perspective: the number and the things counted, nothing else.
//
//   PLAIN            family name -> builder (the arguments as pictscenes.js had them: `count 7`, `share 3 10 ghost`,
//                    `piles 3 9 b`, `sum 2 + 3`, `frac 1 3`, `times 2`, `percent 50`, `bars avg`, `nth 2`)
//   COLOURS, SPECTRUM  the colours: `colour pink` -- every colour a ball on one sheet, the one meant big and ringed
//                    (`colour all`, `colour many`: all alike); `spectrum red` -- white light through a prism fanned
//                    into the rainbow, its band in colour, the rest grey (`spectrum all`: all of it)
// a scene: { flat(g, W, H, t, P), draw(t), dur?, still } -- draw(t) runs flat() on a blind context (the checks in node)

const TAU = 2 * Math.PI;
export const COLOURS = ["red", "orange", "yellow", "green", "blue", "purple", "pink", "brown", "black", "white", "grey", "gold", "silver"];
export const SPECTRUM = ["red", "orange", "yellow", "green", "blue", "purple"];
const num = (v) => { const n = Number(v); return Number.isFinite(n) ? n : null; };
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const shadeOf = (h, k) => { const c = hexRgb(h); return `rgb(${c.map((v) => Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)).join(",")})`; };

// (a blind context: every call taken, nothing drawn -- the checks run a scene's drawing through it)
const BLIND = new Proxy({}, { get: (o, k) => k === "createLinearGradient" || k === "createRadialGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? () => ({ width: 10 }) : () => {}, set: () => true });
function plain(draw, { dur = 0 } = {}) {
  const S = {
    still: 0.999, ...(dur && { dur, still: 0.6 }),
    flat(g, W, H, t, P) {
      const s = Math.min(W / 340, H / 200);
      g.save(); g.translate((W - 340 * s) / 2, (H - 200 * s) / 2); g.scale(s, s);
      g.fillStyle = P.dark ? "#24222f" : "#f6f5fb"; g.fillRect(0, 0, 340, 200);
      draw(kit(g, P), t);
      g.restore();
    },
    draw(t) { S.flat(BLIND, 340, 200, t, { dark: false, ink: "#1d1d2b", mute: "#6f6f85", hi: "#0d9488", dim: "#b9b6c8", red: "#e0525c" }); return []; },
  };
  return S;
}
// THE DRAWER: colours by name (the palette: red, hi, dim ...) or "#rrggbb"
function kit(g, P) {
  const col = (c) => (c && c[0] === "#" ? c : P[c] ?? c ?? "#888888"), dim = P.dark ? "#55536a" : "#c9c7d6";
  const K = {
    col,
    // a glossy ball: lit from the upper left, a soft shadow under it; ghost: only its outline, faint
    ball(x, y, r, c = "red", { ghost = false, ring = null } = {}) {
      if (ghost) { g.strokeStyle = dim; g.lineWidth = 1.4; g.setLineDash([3, 3]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.setLineDash([]); return; }
      const h = col(c);
      g.fillStyle = "rgba(40,30,60,0.13)"; g.beginPath(); g.ellipse(x + r * 0.15, y + r * 1.02, r * 0.85, r * 0.22, 0, 0, TAU); g.fill();
      const gr = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
      gr.addColorStop(0, shadeOf(h, 1.55)); gr.addColorStop(0.45, h); gr.addColorStop(1, shadeOf(h, 0.72));
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      if (ring) { g.strokeStyle = col(ring); g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + 5, 0, TAU); g.stroke(); }
    },
    sq(x, y, w, h, c, { line = true, r = 1.5 } = {}) {
      const f = col(c); g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
      if (line) { g.strokeStyle = shadeOf(f[0] === "#" ? f : "#888888", 0.78); g.lineWidth = 0.8; g.stroke(); }
    },
    text(t, x, y, size = 30, c = "ink", { weight = 700, align = "center" } = {}) {
      g.fillStyle = col(c); g.font = `${weight} ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = "middle"; g.fillText(String(t), x, y);
    },
    line(pts, w = 2, c = "mute", { head = false } = {}) {
      g.strokeStyle = col(c); g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      if (head) { const [a, b] = pts.slice(-2), an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 4 + w * 2.5; g.fillStyle = col(c); g.beginPath(); g.moveTo(b[0] + Math.cos(an) * 2, b[1] + Math.sin(an) * 2);
        g.lineTo(b[0] - Math.cos(an - 0.45) * L, b[1] - Math.sin(an - 0.45) * L); g.lineTo(b[0] - Math.cos(an + 0.45) * L, b[1] - Math.sin(an + 0.45) * L); g.fill(); }
    },
    poly(pts, c, { stroke = null, a = 1 } = {}) {
      g.globalAlpha = a; g.fillStyle = col(c); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.globalAlpha = 1;
      if (stroke) { g.strokeStyle = col(stroke); g.lineWidth = 1.2; g.stroke(); }
    },
    // a pie of n slices, k of them lit, from twelve o'clock clockwise
    pie(x, y, r, k, n, c = "hi") {
      for (let i = 0; i < n; i++) {
        const a0 = -Math.PI / 2 + i / n * TAU, a1 = a0 + TAU / n;
        g.fillStyle = i < k ? col(c) : P.dark ? "#3a3850" : "#ffffff"; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a0, a1); g.closePath(); g.fill();
        g.strokeStyle = P.dark ? "#8b88a3" : "#9b98ae"; g.lineWidth = 1.2; g.stroke();
      }
    },
    // n balls in rows of `per`, in fives (a gap after each five), centred at (cx, cy)
    balls(n, cx, cy, { r = 11, per = 5, gap = 2.6 * r, colOf = () => "red", ghost = () => false, label = null } = {}) {
      const cols = Math.min(per, n), rows = Math.ceil(n / per);
      for (let i = 0; i < n; i++) {
        const c = i % per, w = Math.floor(i / per), x = cx + (c - (cols - 1) / 2) * gap + (per > 5 ? (Math.floor(c / 5) - (Math.ceil(cols / 5) - 1) / 2) * r : 0), y = cy + (w - (rows - 1) / 2) * gap;
        K.ball(x, y, r, colOf(i), { ghost: ghost(i) });
        if (label) K.text(label(i), x, y + 0.5, r * 1.1, "#ffffff");
      }
    },
    // a HEAP: n balls packed in a sunflower spiral round (cx, cy)
    heap(n, cx, cy, { r = 8, colOf = () => "red" } = {}) {
      const ga = Math.PI * (3 - Math.sqrt(5)), at = [];
      for (let i = 0; i < n; i++) { const rr = Math.sqrt(i + 0.5) * r * 1.2; at.push([cx + Math.cos(i * ga) * rr, cy + Math.sin(i * ga) * rr * 0.85, i]); }
      at.sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => K.ball(x, y, r, colOf(i)));
    },
    // a group to count at a glance: up to 10 in rows, more a heap
    group(n, cx, cy, o = {}) { return n > 10 ? K.heap(n, cx, cy, o) : K.balls(n, cx, cy, { r: 9, per: n > 4 ? (n > 6 ? 4 : 3) : 2, gap: 22, ...o }); },
    // a hundred: ten by ten small squares (k of them lit)
    grid(x, y, cell, k = 100, c = "hi", { per = 10 } = {}) { for (let i = 0; i < 100; i++) K.sq(x + (i % per) * cell, y + Math.floor(i / per) * cell, cell - 1.2, cell - 1.2, i < k ? c : P.dark ? "#3a3850" : "#ebe9f4", { line: false, r: 0.8 }); },
  };
  return K;
}

// ---- NUMBERS ----------------------------------------------------------------------------------------------------------
// HOW MANY: the numeral over the things -- balls to twenty (in fives), tens as rods of ten and balls, hundreds as
// squares of a hundred, a thousand as ten of them; more: the thousand, and the numeral says how many
function count(v) {
  const n = num(v); if (n == null || n < 0) return null;
  const label = n >= 1000 ? n.toLocaleString("en").replace(/,/g, " ") : String(n);
  return plain((d) => {
    d.text(label, 170, 36, n >= 1e5 ? 34 : 40);
    if (n === 0) { d.poly([[110, 95], [230, 95], [230, 165], [110, 165]], "#00000000", { stroke: "mute" }); return; }
    if (n <= 20) { const per = n <= 5 ? n : n <= 10 ? 5 : 10, r = n <= 10 ? 14 : 11; d.balls(n, 170, 125, { r, per, gap: r * 2.5 }); return; }
    if (n < 100) {
      const tens = Math.floor(n / 10), ones = n % 10, w = tens * 16 + (ones ? 50 : 0), x0 = 170 - w / 2;
      for (let t = 0; t < tens; t++) for (let i = 0; i < 10; i++) d.sq(x0 + t * 16, 75 + i * 11.5, 12, 10.5, "hi");
      if (ones) d.balls(ones, x0 + tens * 16 + 28, 133, { r: 7, per: 2, gap: 16 });
      return;
    }
    if (n < 1000) {
      const h = Math.min(9, Math.floor(n / 100)), rest = n % 100, cell = h > 5 ? 5.4 : 7.6, side = cell * 10, gap = 8, all = h + (rest ? 1 : 0), x0 = 170 - (all * side + (all - 1) * gap) / 2;
      for (let k = 0; k < h; k++) d.grid(x0 + k * (side + gap), 75, cell);
      if (rest) d.grid(x0 + h * (side + gap), 75, cell, rest);
      return;
    }
    for (let k = 0; k < 10; k++) d.grid(28 + (k % 5) * 58, 68 + Math.floor(k / 5) * 64, 5.4);
  });
}
// WHICH IN A ROW: five (or up to twelve) going right, the k-th red with its "k." -- or the last, the middle, the next
// (after the one marked), the one before
function nth(which, of = 5) {
  const k0 = num(which), n = Math.max(num(of) ?? 5, k0 > 5 && k0 <= 12 ? k0 : 0);
  const k = which === "last" ? n : which === "middle" ? Math.ceil(n / 2) : which === "next" ? 3 : which === "prev" ? 1 : k0;
  if (!k || k > n) return null;
  const step = Math.min(56, 280 / n), x = (i) => 170 + (i - (n - 1) / 2) * step, r = Math.min(16, step * 0.36);
  return plain((d) => {
    d.line([[x(0) - 26, 150], [x(n - 1) + 30, 150]], 2.5, "hi", { head: true });
    for (let i = 0; i < n; i++) d.ball(x(i), 115, r, i === k - 1 ? "red" : "dim");
    if (which === "next" || which === "prev") { d.poly([[x(1) - 8, 72], [x(1) + 8, 72], [x(1), 86]], "ink"); d.text("●", x(1), 62, 12, "ink"); }
    if (k0) d.text(`${k}.`, x(k - 1), 72, 28);
  });
}
// A SHARE: k of n red, the rest grey (`ghost`: the rest only outlines; `each`: every one numbered)
function share(k, n, mode) {
  k = num(k); n = num(n); if (k == null || !n || k > n) return null;
  const per = n <= 5 ? n : n <= 10 ? 5 : 6, r = n <= 10 ? 15 : 12;
  return plain((d) => d.balls(n, 170, 100, { r, per, gap: r * 2.6, colOf: (i) => i < k ? "red" : "dim", ghost: (i) => mode === "ghost" && i >= k, label: mode === "each" ? (i) => i + 1 : null }));
}
// PILES: two (or three) heaps side by side, the meant one red (a, b, c, both, all, none)
function piles(a, b, lit, c) {
  const ns = [num(a), num(b), num(c)].filter((v) => v != null); if (ns.length < 2) return null;
  const xs = ns.length === 2 ? [100, 240] : [70, 170, 270], on = (i) => lit === "all" || lit === "both" || lit === "abc"[i];
  return plain((d) => ns.forEach((m, i) => { d.heap(m, xs[i], 105, { r: 9, colOf: () => (on(i) ? "red" : "dim") }); d.text(m, xs[i], 178, 18, on(i) ? "ink" : "mute"); }));
}
// A SUM: a op b = c, the balls and the signs, the numerals under them
function sum(a, op, b) {
  a = num(a); b = num(b); if (a == null || b == null) return null;
  const c = { "+": a + b, "-": a - b, "x": a * b, ":": a / b }[op]; if (c == null || c < 0 || c > 12 || c % 1) return null;
  const sign = { "+": "+", "-": "−", "x": "×", ":": "÷" }[op];
  return plain((d) => {
    d.group(a, 55, 95); d.text(sign, 115, 95, 34); d.group(b, 170, 95, { colOf: () => (op === "-" ? "dim" : "red") }); d.text("=", 228, 95, 34); d.group(c, 288, 95);
    d.text(`${a} ${sign} ${b} = ${c}`, 170, 172, 22, "mute", { weight: 600 });
  });
}
// A FRACTION: a pie of n slices, k lit, "k/n"; more than a whole (3 2: 1,5): pies side by side
function part(k, n) {
  k = num(k); n = num(n); if (k == null || !n) return null;
  const whole = Math.floor(k / n), rest = k % n, pies = whole + (rest ? 1 : 0), label = k > n ? String(k / n).replace(".", ",") : `${k}/${n}`;
  return plain((d) => {
    d.text(label, 170, 32, 32);
    for (let i = 0; i < pies; i++) d.pie(170 + (i - (pies - 1) / 2) * 120, 118, 52, i < whole ? n : rest, n);
  });
}
// TIMES: one box, then n of it ("×n")
function times(v) {
  const n = num(v); if (!n) return null;
  return plain((d) => {
    d.sq(30, 95, 34, 34, "box"); d.line([[76, 112], [108, 112]], 2.5, "mute", { head: true }); d.text(`×${n}`, 92, 80, 22);
    const step = Math.min(44, 200 / n); for (let i = 0; i < n; i++) d.sq(124 + i * step, 95, Math.min(34, step - 6), Math.min(34, step - 6), "box");
  });
}
// A PERCENT: a hundred cells, k lit, "k %"
function percent(v) {
  const k = num(v); if (k == null) return null;
  return plain((d) => { d.text(`${k} %`, 90, 100, 40); d.grid(180, 38, 12.4, k); });
}
// A CHART of six bars: up, down, same, max, min, avg (a line at the mean), wave; grow / shrink: moving
function bars(kind) {
  const H = { up: [0.2, 0.32, 0.45, 0.58, 0.72, 0.86], down: [0.86, 0.72, 0.58, 0.45, 0.32, 0.2], same: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    max: [0.35, 0.55, 0.4, 0.9, 0.5, 0.3], min: [0.6, 0.45, 0.75, 0.12, 0.5, 0.65], avg: [0.35, 0.7, 0.45, 0.8, 0.3, 0.6], wave: [0.3, 0.75, 0.25, 0.8, 0.35, 0.7] };
  const hs = H[kind] ?? (kind === "grow" || kind === "shrink" ? H.up : null); if (!hs) return null;
  const mx = Math.max(...hs), mn = Math.min(...hs), col = (h) => kind === "max" ? (h === mx ? "hi" : "dim") : kind === "min" ? (h === mn ? "hi" : "dim") : kind === "avg" ? "dim" : "hi";
  const ease = (t) => t * t * (3 - 2 * t), k = (t) => kind === "grow" ? 0.05 + 0.95 * ease(Math.min(1, Math.max(0, (t - 0.1) / 0.7))) : kind === "shrink" ? 1 - 0.95 * ease(Math.min(1, Math.max(0, (t - 0.1) / 0.7))) : 1;
  return plain((d, t) => {
    d.line([[60, 25], [60, 175], [290, 175]], 2, "mute");
    hs.forEach((h, i) => { const bh = Math.max(2, h * 140 * k(t)); d.sq(72 + i * 36, 175 - bh, 26, bh, col(h), { r: 2 }); });
    if (kind === "avg") { const y = 175 - hs.reduce((a, b) => a + b) / 6 * 140; d.line([[64, y], [290, y]], 3, "red"); }
  }, { dur: kind === "grow" || kind === "shrink" ? 3 : 0 });
}

// ---- COLOURS ----------------------------------------------------------------------------------------------------------
// every colour a ball, on one sheet in two rows; the one meant big, ringed, its neighbours as they are
function colour(name) {
  if (name !== "all" && name !== "many" && !COLOURS.includes(name)) return null;
  const at = (i) => (i < 7 ? [38 + i * 44, 70] : [60 + (i - 7) * 44, 140]);
  return plain((d) => COLOURS.forEach((c, i) => { const [x, y] = at(i), me = c === name; d.ball(x, y, me ? 21 : 15, c, { ring: me ? "hi" : null }); }));
}
// THE SPECTRUM: white light from the left through a glass prism, fanned out into the rainbow's six bands; the band
// meant in colour, the others grey (all: every band)
function spectrum(name = "all") {
  if (name !== "all" && !SPECTRUM.includes(name)) return null;
  return plain((d) => {
    const A = [120, 150], B = [200, 150], C = [160, 70], inn = [143, 112], out = [181, 108];
    d.sq(8, 104, 26, 18, "#8c8aa0", { r: 4 }); d.poly([[34, 106], [inn[0], inn[1] - 2], [inn[0], inn[1] + 2], [34, 120]], "#ffffff", { stroke: "#d6d4e2" });
    d.poly([[inn[0], inn[1] - 2], [out[0], out[1] - 3], [out[0], out[1] + 3], [inn[0], inn[1] + 2]], "#ffffff", { a: 0.9 });
    SPECTRUM.forEach((c, i) => {
      const on = name === "all" || name === c, y0 = 40 + i * 22, a = [out[0], out[1] - 3 + i * 1.2], b = [out[0], out[1] - 1.8 + i * 1.2];
      d.poly([a, [300, y0], [300, y0 + 22], b], on ? c : "dim", { a: on ? 0.95 : 0.35 });
      d.sq(300, y0, 14, 22, on ? c : "dim", { r: 0 });
    });
    d.poly([A, B, C], "#cfe6f6", { stroke: "#7fa9c8", a: 0.75 });
  });
}

export const PLAIN = { count, nth, share, piles, sum, part, frac: part, times, percent, bars, colour, spectrum };
