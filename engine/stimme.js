// THE NATURAL VOICE ("Stimme"): German said with a real speaker's sounds, not a model of a throat. Every DIPHONE --
// from the middle of one sound to the middle of the next, the glide between them as he said it -- was cut once from a
// corpus of his reading (Thorsten-Voice, CC0; tools/stimme_list.py, stimme_align.js, stimme_build.py), each with its
// pitch marks, one a glottal cycle. Speaking: the same timing and tune as the formant voice (speak.js parse, timing,
// its prosody), and the units laid end to end on it by TD-PSOLA -- each glottal cycle cut out as a grain (two periods,
// windowed) and added where the new pitch wants its next cycle; a hiss in grains of 5 ms. A woman's and a child's
// voice: the grains also shortened (their resonances raised as a shorter throat's, VOICES.scale) and the pitch theirs.
// No sound is made up -- what is heard is a person's voice, only re-timed and re-tuned.
//
//   const S = await loadStimme("de/voice/stimme")        (stimme.json + stimme.ogg: about 1 MB, decoded once)
//   stimmeRender(ipa, S, { kind, prosody, question, tempo }) -> Float32Array at S.rate (16000)
//   speak.js createVoice uses it by itself where a language's speech.txt names one (`natural = de/voice/stimme`)
import { parse, timing, SOUNDS, VOICES, PROSODY, TONE, level } from "./speak.js";

// The samples: Opus at 16 kHz (tools/stimme_pack.py; codec "opus", the marks in the json), decoded once by the
// browser at the voice's own rate -- on the 16-bit scale the units were measured on; or the build's raw form
// (stimme.bin: 16-bit samples, then the marks). `decode(arrayBuffer, rate)` -> Float32Array: another decoder (node)
const browserDecode = async (buf, rate) => (await new OfflineAudioContext(1, 1, rate).decodeAudioData(buf)).getChannelData(0);
export async function loadStimme(url, { decode = browserDecode } = {}) {
  const meta = await fetch(url + ".json").then((r) => r.json());
  let samples, marks;
  if (meta.codec === "opus") {
    const f = await decode(await fetch(url + ".ogg").then((r) => r.arrayBuffer()), meta.rate);
    samples = new Float32Array(meta.samples);
    for (let i = 0, n = Math.min(f.length, meta.samples); i < n; i++) samples[i] = f[i] * 32768;
    marks = Uint16Array.from(meta.marks);
  } else {
    const bin = await fetch(url + ".bin").then((r) => r.arrayBuffer());
    samples = new Int16Array(bin, 0, meta.samples); marks = new Uint16Array(bin, meta.samples * 2, meta.marks);
  }
  // (for each sound the units it ends ("head": its onset there) or begins ("tail"), a voiceless stop or a pause next to
  // it first -- a closure is nearly a silence)
  const byHalf = { head: {}, tail: {} }, quietish = (s) => ["p", "t", "k", "_"].includes(s);
  // (a word's first sound from where it began a word ("|w") before all others)
  for (const k of Object.keys(meta.units)) { const [a, b] = k.split("|")[0].split(" ");
    (byHalf.head[b] ??= []).push(k); (byHalf.tail[a] ??= []).push(k); }
  const rank = (k, at) => quietish(k.split("|")[0].split(" ")[at]) + (at === 0 && k.endsWith("|w") ? 2 : 0);
  for (const [half, at] of [["head", 0], ["tail", 1]]) for (const L of Object.values(byHalf[half])) L.sort((x, y) => rank(y, at) - rank(x, at));
  return { ...meta, samples, marks, near: nearest(meta.units), byHalf };   // (marks: the typed array, over the json's list)
}

// stand-ins for a sound the corpus has no unit with: the nearest of the same kind -- a vowel by its formants, a
// consonant of the same type, place and voicing first
function nearest(units) {
  const have = new Set(Object.keys(units).flatMap((k) => k.split("|")[0].split(" ")));
  const near = {};
  for (const s of Object.keys(SOUNDS)) {
    const A = SOUNDS[s], d = (t) => { const B = SOUNDS[t];
      if (A.type === "vowel" && B.type === "vowel") return Math.hypot((A.f[0] - B.f[0]) / 300, (A.f[1] - B.f[1]) / 1000);
      return (A.type !== B.type) * 4 + (A.place !== B.place) * 2 + (!!A.voiced !== !!B.voiced) + (A.type === "vowel" || B.type === "vowel") * 9; };
    near[s] = [...have].filter((t) => t !== "_" && SOUNDS[t]).sort((a, b) => d(a) - d(b)).slice(0, 4);
  }
  return near;
}

// the unit for a pair of sounds: { at, len, a0, split, a1, marks } -- its samples (15 ms beyond each end where there
// were any), where it begins, the boundary between its two sounds, where it ends. At a silence the corpus has no unit
// for (its recordings are cut close): the sound's own half of another unit with it -- its onset from the boundary on
// ("head": nothing before it), its ending up to the boundary ("tail"); else the nearest pair there is
function unit(S, a, b, { initial = false, stressed = false } = {}) {
  const U = S.units, plain = (s) => s.replace("ʲ", ""),   // (a soft consonant -- Russian tʲ -- the hard one where the corpus has no unit with it)
    alt = (s) => (s === "_" ? ["_"] : [...new Set([s, plain(s), ...(S.near[plain(s)] ?? [])])]);
  const make = (u, half) => { const [at, len, a0, split, a1, m0, nm] = u;
    return { at, len, a0: half === "head" ? split : a0, split, a1: half === "tail" ? split : a1, marks: S.marks.subarray(m0, m0 + nm), head: half === "head", tail: half === "tail" }; };
  // (in context first: the pair where its second sound began a word, or with a stressed vowel)
  for (const c of [initial && "|w", stressed && "|s", ""]) if (c !== false && U[`${a} ${b}${c}`]) return make(U[`${a} ${b}${c}`]);
  if (a === "_" || b === "_") {
    const half = a === "_" ? "head" : "tail", s = a === "_" ? b : a;
    for (const x of alt(s)) { const k = (S.byHalf[half][x] ?? [])[0]; if (k) return make(U[k], half); }
  }
  for (const x of alt(a)) for (const y of alt(b)) if (U[`${x} ${y}`]) return make(U[`${x} ${y}`]);
  return null;
}

export function stimmeRender(ipa, S, { kind = "man", prosody = PROSODY, question = false, tempo = 1 } = {}) {
  const P = prosody, SR = S.rate, said = parse(ipa, P), segs = timing(ipa, P, tempo);
  if (!said.length) return new Float32Array(0);
  // each sound's length (the formant voice's timing), its symbol; a gap a pause ("_") -- a glottal stop between
  // words only before a vowel (else the words run on)
  const dur = new Float64Array(said.length);
  for (const s of segs) if (s.at >= 0) dur[s.at] += s.d;
  const seq = [{ s: "_", d: .06 }];
  let initial = true;
  said.forEach((x, k) => {
    const S0 = SOUNDS[x.s];
    if (x.gap || S0?.type === "gap") {
      initial = true;
      const vowelNext = SOUNDS[said[k + 1]?.s]?.type === "vowel";
      if (x.gap || vowelNext || k === 0) { if (seq.at(-1).s === "_") seq.at(-1).d += dur[k]; else seq.push({ s: "_", d: Math.max(.03, dur[k]) }); }
      else if (seq.length > 1) seq.at(-1).d += dur[k];
      return;
    }
    seq.push({ s: x.s + (x.pal ? "ʲ" : ""), d: dur[k], stress: x.stress, vowel: S0?.type === "vowel", initial, tone: x.tone, rime: x.rime });
    initial = false;
  });
  if (seq.at(-1).s === "_") seq.at(-1).d = Math.max(seq.at(-1).d, .06); else seq.push({ s: "_", d: .06 });
  let t = 0;
  for (const x of seq) { x.t0 = t; x.mid = t + x.d / 2; t += x.d; }
  const total = t, n = Math.ceil(total * SR) + 2048, out = new Float32Array(n);
  // the pieces: unit k from sound k's middle to sound k+1's, its source times mapped linearly in each half (beyond
  // its ends -- the crossfades -- at the source's own pace)
  const pieces = [];
  for (let k = 0; k + 1 < seq.length; k++) {
    const A = seq[k], B = seq[k + 1], u = unit(S, A.s, B.s, { initial: B.initial, stressed: (A.vowel && A.stress > 0) || (B.vowel && B.stress > 0) });
    if (u) pieces.push({ ...u, a: A.s === "_" ? A.t0 : A.mid, b: B.t0, c: B.s === "_" ? B.t0 + B.d : B.mid });
  }
  const src = (p, time) => {   // (the source sample in the unit at that output time)
    const v = time < p.a ? p.a0 + (time - p.a) * SR : time < p.b ? p.a0 + (p.split - p.a0) * (time - p.a) / Math.max(1e-4, p.b - p.a)
      : time < p.c ? p.split + (p.a1 - p.split) * (time - p.b) / Math.max(1e-4, p.c - p.b) : p.a1 + (time - p.c) * SR;
    return Math.min(p.len - 2, Math.max(0, v));
  };
  const silent = (p, time) => (p.head && time < p.b) || (p.tail && time >= p.b);   // (a borrowed half's other side)
  // THE PITCH, as the formant voice's: a falling baseline, a gentle hump on each stressed vowel, a question rising;
  // the speaker's own small movements kept a little (micro-prosody: what makes a voice sound alive)
  const voice = VOICES[kind] ?? VOICES.man, f0 = S.f0 * voice.f0 / VOICES.man.f0, alpha = voice.scale;
  const accents = seq.filter((x) => x.stress && x.vowel).map((x) => ({ t0: x.t0, t1: x.t0 + x.d, a: 1 + (P.accent - 1) * x.stress }));
  if (!accents.length) { const v = seq.find((x) => x.vowel); if (v) accents.push({ t0: v.t0, t1: v.t0 + v.d, a: P.accent }); }
  const lead = seq[0].d, end = total - seq.at(-1).d;
  // THE TONES (Mandarin, speak.js TONE): each rime's contour over its vowels and coda; between rimes eased from one's
  // end to the next one's start
  const rimes = [];
  for (const x of seq) if (x.rime != null && x.tone) { const r = rimes.at(-1); if (r && r.id === x.rime) r.t1 = x.t0 + x.d; else rimes.push({ id: x.rime, tone: x.tone, t0: x.t0, t1: x.t0 + x.d }); }
  const contour = (r, u) => { const c = TONE[r.tone] ?? [1], v = Math.min(1, Math.max(0, u)) * (c.length - 1), k = Math.min(c.length - 2, Math.floor(v)); return c[k] + (c[k + 1] - c[k]) * (v - k); };
  const toneAt = (time) => {
    if (!rimes.length) return 1;
    let k = rimes.findIndex((r) => time < r.t1);
    if (k < 0) return contour(rimes.at(-1), 1);
    const r = rimes[k];
    if (time >= r.t0) return contour(r, (time - r.t0) / Math.max(.01, r.t1 - r.t0));
    if (k === 0) return contour(r, 0);
    const p = rimes[k - 1], u = (time - p.t1) / Math.max(.01, r.t0 - p.t1);
    return contour(p, 1) + (contour(r, 0) - contour(p, 1)) * u;
  };
  const tune = (time) => {
    const u = Math.min(1, Math.max(0, (time - lead) / Math.max(.05, end - lead)));
    let b = 1 + P.range * (.5 - u);
    if (question) { const r = Math.max(0, (time - (end - .3)) / .3); b += P.range * 1.2 * r * r; }
    let a = 1;
    for (const x of accents) {
      const mid = (x.t0 + x.t1) / 2, up = time < x.t0 - .06 ? 0 : time < mid ? (time - (x.t0 - .06)) / (mid - x.t0 + .06) : Math.max(0, 1 - (time - mid) / .15);
      a = Math.max(a, 1 + (x.a - 1) * (.5 - .5 * Math.cos(Math.PI * Math.min(1, Math.max(0, up)))));
    }
    return f0 * b * a * toneAt(time);
  };
  // grains: a glottal cycle where the source is voiced (a mark near, its neighbours a period apart), else 5 ms of hiss
  const H = Math.round(SR * .005), samples = S.samples;
  const add = (p, centre, half, at, gain) => {   // (source centre, its half width; output centre; shortened by alpha)
    const oh = half / alpha;
    for (let i = Math.ceil(-oh); i <= oh; i++) {
      const o = Math.round(at) + i; if (o < 0 || o >= n) continue;
      const sp = centre + i * alpha, s0 = Math.floor(sp); if (s0 < 0 || s0 + 1 >= p.len) continue;
      const fr = sp - s0, v = samples[p.at + s0] * (1 - fr) + samples[p.at + s0 + 1] * fr;
      out[o] += v * gain * (.5 + .5 * Math.cos(Math.PI * i / oh));
    }
  };
  // a piece's cycle at an output time: the mark nearest its source there, the period there (0: no voice)
  const cycle = (p, time) => {
    const s = src(p, time), M = p.marks;
    let lo = 0, hi = M.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (M[m] < s) lo = m + 1; else hi = m; }
    const j = lo >= M.length ? M.length - 1 : lo > 0 && s - M[lo - 1] < M[lo] - s ? lo - 1 : lo;
    const per = j >= 0 && M.length > 1 ? (j > 0 ? M[j] - M[j - 1] : M[j + 1] - M[j]) : 0;
    const per2 = j > 0 && j + 1 < M.length ? M[j + 1] - M[j] : per;
    const ok = per > SR / 400 && per < SR / 55 && Math.abs(per2 - per) < .3 * per && Math.abs(s - M[j]) < per;
    return { s, mark: ok ? M[j] : -1, per: ok ? per : 0 };
  };
  // THE JOINS: around each (a sound's middle) both units sound, the one fading out as the next fades in -- over up to
  // 15 ms each side, as far as both halves reach
  const fade = (p, q) => (p && q && !p.tail && !q.head ? Math.min(.015, (p.c - p.b) / 2, (q.b - q.a) / 2) : 0);
  let pi = 0, time = 0, seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  while (time < total) {
    while (pi < pieces.length - 1 && time >= pieces[pi].c) pi++;
    const p = pieces[pi]; if (!p) break;
    if (silent(p, time)) { time += H / SR; continue; }
    const mix = [[p, 1]], prev = pieces[pi - 1], next = pieces[pi + 1];
    let W = fade(prev, p);
    if (W && time < p.a + W) { const w = .5 - (time - p.a) / (2 * W); mix[0][1] = 1 - w; mix.push([prev, w]); }
    W = fade(p, next);
    if (W && time > p.c - W) { const w = .5 - (p.c - time) / (2 * W); mix[0][1] = 1 - w; mix.push([next, w]); }
    const c = cycle(p, time);
    if (c.per) {
      const own = SR / c.per, target = tune(time) * Math.pow(own / S.f0, rimes.length ? .1 : .3), step = SR / target;
      for (const [q, w] of mix) { const d = q === p ? c : cycle(q, time);
        if (d.per) add(q, d.mark, d.per, time * SR, w * Math.min(1.6, step / d.per * alpha));
        else add(q, d.s, c.per, time * SR, w * Math.min(1.6, step / c.per * alpha)); }
      time += step / SR;
    } else {
      const jit = (rnd() - .5) * H;   // (a little jitter: stretched hiss never repeats itself)
      for (const [q, w] of mix) add(q, (q === p ? c.s : src(q, time)) + jit, H, time * SR, w);
      time += H / SR;
    }
  }
  return level(out.subarray(0, Math.ceil(total * SR)), .8);
}
