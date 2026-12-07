// THE DICTIONARY VIEW (index.html #dictionary, #de/Haus): a language's words looked up as one types, an entry opened with everything the
// vocabulary data holds of it -- its sound (spoken on 🔊), meanings, grammar details, its MORPHOLOGY TABLE (the forms of
// engine/paradigm.js laid out by language and part of speech: LAYOUTS below), its RELATED WORDS (the synonyms of its
// concept, its word family -- the dictionary's `root` / `derived` lines --, the words sharing a component of its
// `parts`: laufen <> ver|laufen, Haus <> Haus|tür, its OPPOSITES: the `opposite` concepts of concepts/opposites.txt), its
// translations in the other languages (loaded when asked) and example sentences (engine/practice.js). Every related
// word is a link that opens its entry; the address hash keeps the language and entry, so the browser's back button works.
// A noun's CATEGORIES (world/categories.txt, engine/meaning.js): each one with its parents up to the root (Affe: mammal ‹
// beast ‹ animal ‹ living ‹ concrete ‹ entity -- a category named by a concept shows that concept's word in the language,
// Säugetier), the affordances (what one can do with it); a word that names a category lists its subcategories and its
// direct members; a category opens a CATEGORY VIEW (hash `#de/cat/mammal`). A concept declared a GENERIC concept in a
// context (tools/concepts.py `: of odjazd @ lietanie`) shows the generic's words; the generic word lists the words of its
// contexts (Abfahrt: Abflug (lietanie)). Two more views of the list: BY FREQUENCY (the words in the order of
// <lang>/order.tsv, a hundred at a time, the search narrowing them) and MY LIST -- the words the learner put aside from
// their cards (★ on the card; kept in localStorage "dictionary:list" as lang|id, across languages): what was hard, to
// come back to. SIDE BY SIDE (⇄ beside the search): any of those lists -- a category's words, a search's results, by
// frequency -- as a table, a row a concept, a column each language chosen (the chips under the search; kept in
// localStorage "dictionary:compare"): las, les, le... of one meaning together, each a link to its entry.
// CHINESE: an entry lists its CHARACTERS, each with its components and stroke count (engine/hanzi.js, zh/composition.txt);
// a component opens a COMPONENT VIEW (hash `#zh/comp/木`): what it is made of, every character it is written in, the
// words with it; `#zh/comp/` is the index of all components by stroke count (the 部件 toggle beside the search).
import { loadLanguage, shown, spoken } from "./data.js";
import { LANGS } from "./langs.js";
import { keptPair, keepLearn } from "./storage.js";
import { onLearn, chooseLearn, learning, closePops, el } from "./header.js";
import { loadParadigms } from "./paradigm.js";
import { formsIndex, fold } from "./wordforms.js";
import { LAYOUTS } from "./layouts.js";
import { loadDerivations, derivationText } from "./derive.js";
import { createVoice, loadProsody, phrase } from "./speak.js";
import { BOOK_LANGS, loadBooks, findSentences } from "./books.js";
import { loadSounds } from "./sounds.js";
import { t, tn, has } from "./text.js";
import { pictureFor, loadPictures, sceneKey, scenes, sceneSpec, hitMap, MAP as PICS } from "./pictures.js";
import { createPractice } from "./practice.js";
import * as DE from "../de/morph.js";
import { adaptVoice, loadNet, loadProfiles, lexicon, recognizeAll, record, voiceSample } from "./listen.js";
import { loadCharMeanings, loadComposition, layoutItems } from "./hanzi.js";
import { loadMeaning } from "./meaning.js";

const $ = (id) => document.getElementById(id);
// INDEXES of a dictionary's entries, each made at its first ask and kept on it (the entries were scanned whole for each
// lookup, some inside a sort's comparison): by the word folded (case, accents), by the word as spelled (`frequent`: the
// most frequent first), by id (the first entry of an id)
function groupBy(list, key) { const m = new Map(); for (const x of list) { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); } return m; }
const byFolded = (w, d = dict) => (d.byWord ??= groupBy(d.entries, (x) => fold(x.word))).get(fold(w)) ?? [];
const spelled = (w) => (dict.bySpelling ??= groupBy(dict.entries, (x) => x.word)).get(w) ?? [];
const frequent = (w) => [...spelled(w)].sort((x, y) => x.freq - y.freq || x.rank - y.rank);
const byId = (id) => (dict.byId ??= new Map(dict.entries.map((x) => [x.id, x]).reverse())).get(id);

// a block's table from the forms: rows and columns in the layout's order, unknown keys after them
function table(block, forms, e) {
  // (a second form of a cell -- the animate accusative of Russian and Polish -- only for a noun that is a person or an animal)
  if (e && e.pos === "N" && !/^(life\/animals|humans\/family-social|humans\/work-industry)$/.test(e.category)) block = { ...block, alt: false };
  const cells = forms.filter((f) => block.cells.test(f.cell));
  if (!cells.length) return null;
  const key = (f, i) => (block.whole ? f.cell : f.cell.split(".")[i]);
  const order = (labels, keys) => [...Object.keys(labels ?? {}).filter((k) => keys.has(k)), ...[...keys].filter((k) => !(labels ?? {})[k])];
  const rowKeys = order(block.rows, new Set(cells.map((f) => key(f, block.row)))), colKeys = block.col == null ? [""] : order(block.cols, new Set(cells.map((f) => key(f, block.col))));
  const at = new Map();
  for (const f of cells) { const k = key(f, block.row) + "|" + (block.col == null ? "" : key(f, block.col)); const have = at.get(k); if (!have) at.set(k, [f.form]); else if (!have.includes(f.form) && (block.alt ?? true)) have.push(f.form); }
  const tbl = el("table", "forms-table");
  if (block.col != null) { const tr = el("tr", "", el("th")); for (const c of colKeys) tr.append(el("th", "", block.cols?.[c] ?? c)); tbl.append(tr); }
  for (const r of rowKeys) { const tr = el("tr", "", el("th", "", block.rows?.[r] ?? r)); for (const c of colKeys) tr.append(el("td", "", (at.get(r + "|" + c) ?? []).join(" / "))); tbl.append(tr); }
  const wrap = el("div", "block");
  if (block.title) wrap.append(el("h4", "", block.title));
  wrap.append(tbl);
  return wrap;
}
// the German noun's cases with its articles (the paradigm lists only the cases that change the noun)
function germanNoun(e) {
  if (!/^(der|die|das)$/.test(e.article)) return null;
  const g = { der: "m", die: "f", das: "n" }[e.article], tbl = el("table", "forms-table");
  tbl.append(el("tr", "", el("th"), el("th", "", "Singular"), el("th", "", "Plural")));
  for (const k of ["nom", "acc", "dat", "gen"]) {
    const sg = `${DE.det("def", k, g)?.w ?? ""} ${DE.noun(e, k, "sg", "strong", g).w}`.trim();
    const pl = e.plural && e.plural !== "-" ? `${DE.det("def", k, "pl")?.w ?? ""} ${DE.noun(e, k, "pl", "strong", "pl").w}`.trim() : "—";
    tbl.append(el("tr", "", el("th", "", { nom: "Nom.", acc: "Akk.", dat: "Dat.", gen: "Gen." }[k]), el("td", "", sg), el("td", "", pl)));
  }
  return el("div", "block", tbl);
}

// ---- THE PAGE -------------------------------------------------------------------------------------------------------------
const dicts = {}, paradigms = {}, voice = createVoice();
const loadLang = async (l) => {
  if (dicts[l]) return dicts[l];
  const d = await loadLanguage(l);
  if (l === "de") await DE.loadMorphology("de/rules/morphology.txt");   // (the German tables: de/morph.js reads them first)
  // the components of every word's parts (ver|laufen: ver, laufen) that are words themselves -> the words sharing them
  // Chinese: the pinyin as typed -- its letters without tone marks (nihao) and its tones as digits (3 3), so that nihao,
  // ni3hao3 and nǐhǎo all find 你好
  if (l === "zh") { for (const e of d.entries) e.py = pinyinKey(e.pinyin ?? ""); d.hanzi = await loadComposition("zh/composition.txt"); d.charMeanings = await loadCharMeanings("zh/chars.txt"); }
  d.byPart = new Map(); d.byStem = new Map();
  d.bySpecific = new Map();   // pos|concept -> the entries whose concept is declared `of` it in a context (the `generic` column)
  for (const e of d.entries) if (e.generic) { const k = e.generic.split(" @ ")[0].replace(" ", "|"); (d.bySpecific.get(k) ?? d.bySpecific.set(k, []).get(k)).push(e); }
  const words = new Set(d.entries.map((e) => e.word));
  for (const e of d.entries) {
    for (const c of components(e, l)) if (words.has(c) && c !== e.word) (d.byPart.get(c) ?? d.byPart.set(c, []).get(c)).push(e);
    const st = stem(e, l, d); if (st) (d.byStem.get(st) ?? d.byStem.set(st, []).get(st)).push(e);   // (laufen, Lauf, Läufer? -- lauf: the stem shared)
  }
  return (dicts[l] = d);
};
const TONE_MARKS = { "\u0304": "1", "\u0301": "2", "\u030c": "3", "\u0300": "4" };
function pinyinKey(s) {
  let letters = "", tones = "";
  for (const ch of s.normalize("NFD")) { if (TONE_MARKS[ch]) tones += TONE_MARKS[ch]; else if (/[a-z]/i.test(ch)) letters += ch.toLowerCase(); else if (/[1-5]/.test(ch)) tones += ch; }
  return { letters, tones };
}
// a word's stem for the same-root search: the infinitive ending off a verb, the head of a word's composition (Haus|tür ->
// Tür, Un|sicher|heit -> Sicherheit -- not its last piece: heit is every -heit word's), folded (laufen -> lauf, Lauf ->
// lauf); short stems (under 3 letters) are nothing
const ENDINGS = { de: /(en|eln|ern|n)$/, en: /$/, es: /(ar|er|ir|arse|erse|irse)$/, fr: /(er|ir|re)$/, it: /(are|ere|ire|arsi|ersi|irsi)$/, ru: /(ать|ять|еть|ить|ыть|уть|ти|чь|ться|тся)$/, pl: /(ać|eć|ić|yć|uć|ąć|ść|źć|c)$/, zh: /$/ };
function stem(e, l, d = dict) {
  if (!/^(V|N|AN)$/.test(e.pos) || e.word.includes(" ") || l === "zh") return null;
  const last = compositionOf(e, d)?.head.word ?? e.word;
  const st = fold(e.pos === "V" ? last.replace(ENDINGS[l], "") : last);
  return st.length >= 3 ? st : null;
}
const components = (e, l) => [...new Set((e.parts ?? "").split(/[|·]/).map((c) => c.trim()).filter((c) => c && (l === "zh" ? c.length >= 1 : c.length >= 3)))];
const practice = createPractice({ loadLang });
let lang = "de", dict = null, query = "", open = null;

// the search: the word first (exact, then a word the typed form belongs to, then as a beginning, then inside), then the meanings
const formOf = new Map();   // (of the last lookup: entry -> the cell the typed form is, shown beside the result: dem -> der · dat.m)
// THE PATTERN: what is typed matches the word from its beginning, letter for letter; `*` stands for anything; the end is
// open (haus finds Haus, Haushalt, Hausaufgabe) unless the pattern ends in `.` (haus. finds Haus alone; *ung. the words
// ending in -ung; *lauf* the words with lauf inside). Letters are folded (case, accents). A plain pattern (no * or .)
// also tries the meanings and, in Chinese, the pinyin.
function pattern(q) {
  const raw = q.trim(), exactEnd = raw.endsWith("."), body = fold(exactEnd ? raw.slice(0, -1) : raw);
  const re = new RegExp("^" + body.split("*").map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*") + (exactEnd ? "$" : ".*"));
  return { re, body, plain: !raw.includes("*") && !exactEnd, exactEnd };
}
function lookup(q, { all = false } = {}) {   // (all: a pattern of nothing but * finds every word -- the der/die/das statistics)
  if (!q.trim()) return [];
  const { re, body, plain } = pattern(q);
  if (!body && !all) return [];
  const pq = plain && lang === "zh" && /^[a-zü1-5 ']+$/i.test(q.trim()) ? pinyinKey(q.replace(/v/g, "ü")) : null;   // (a Chinese word typed as pinyin)
  const formHits = plain && dict.index ? new Map((dict.index.get(body) ?? []).filter((h) => fold(h.e.word) !== body).map((h) => [h.e, h.cell])) : new Map();
  // (a word the dictionary has in no form: the known words it is derived from -- roughly: rough, "rough + -ly · in a rough
  //  way" beside it; engine/derive.js)
  if (plain && dict.index && dict.derive && !dict.index.has(body)) for (const x of dict.derive(q.trim(), dict).slice(0, 3)) if (!formHits.has(x.e)) formHits.set(x.e, derivationText(x));
  formOf.clear(); for (const [e, cell] of formHits) formOf.set(e, cell);
  const score = (e) => {
    const w = (e.fw ??= fold(e.word)), sk = (e.fsk ??= fold(e.sk.join(" | ")));   // (folded once per entry, not per key)
    if (pq && e.py) {
      const tonesOK = !pq.tones || e.py.tones.startsWith(pq.tones);
      if (e.py.letters === pq.letters && tonesOK) return 0;
      if (e.py.letters.startsWith(pq.letters) && tonesOK) return 1;
    }
    if (w === body) return 0;
    if (formHits.has(e)) return 0.5;   // (a form of the word typed: dem, sind, them)
    if (re.test(w)) return 1;
    if (plain && w.split(" ").some((x) => x.startsWith(body))) return 2;
    if (plain && e.plural && fold(e.plural).startsWith(body)) return 3;
    if (plain && sk.split(/[ |()]+/).some((x) => x.startsWith(body))) return 5;
    if (plain && sk.includes(body)) return 6;
    return 9;
  };
  const hits = dict.entries.map((e) => [score(e), e]).filter(([s, e]) => s < 9 && kept(e)).sort((a, b) => a[0] - b[0] || a[1].freq - b[1].freq || a[1].rank - b[1].rank || a[1].order - b[1].order);
  return hits.map(([, e]) => e);
}
// GERMAN: der / die / das over the nouns a pattern finds -- the counts and shares, then the nouns by article
let stats = false, rootsOnly = true;
const ROOTS_KEY = "dictionary:stats-roots";
// A WORD'S COMPOSITION: its parts -- the dictionary's split into its pieces (Hoch|ge|birge, Gerichts|ge|bäude, auf·
// räumen) -- read as words. Its HEAD: the longest end, from a split on, that is a word of its part of speech (a
// noun's of its article too): ge|birge = das Gebirge -> das Hochgebirge, finster|nis = die Finsternis -> die
// Mondfinsternis. Its FRONT: the pieces before, a word as they stand, without a linking -s / -es / -n / -en / -e / -er
// (Gerichts -> Gericht, Sonnen -> Sonne), with an -e (Erd -> Erde) or as a verb's stem (Wasch -> waschen), else as
// written (Un|sicherheit: un-). Of the German nouns ending in a noun 98.7 % share its article; the rest are no compounds
// (Auf|wand, Ge|sicht, Messer). A word ending only in a suffix (Frei|heit, Häus|chen) has none; a word the dictionary
// does not split is not taken apart by its spelling (Phänomen is no Omen). Shown on the entry (hoch + Gebirge; Gebirge:
// in Hochgebirge, Vorgebirge) and kept out of der / die / das (a compound's article is its head's: says nothing new).
const LINKING = ["es", "en", "er", "s", "n", "e"];
function compositionOf(e, d = dict) {
  if (e.composition !== undefined) return e.composition;
  const parts = (e.parts ?? "").split(/[|·]/).map((x) => x.trim());
  e.composition = null;
  if (parts.length < 2 || e.word.includes(" ")) return null;
  for (let i = 1; i < parts.length; i++) {
    const head = byFolded(parts.slice(i).join(""), d).find((h) => h !== e && h.pos === e.pos && (h.article ?? "") === (e.article ?? ""));
    if (!head) continue;
    const front = parts.slice(0, i).join(""), f = fold(front);
    const words = [f, ...LINKING.filter((x) => f.endsWith(x)).map((x) => f.slice(0, -x.length)), f + "e", f + "en", f + "n"].flatMap((k) => byFolded(k, d)).filter((x) => x !== e && x !== head);
    const word = words.find((x) => x.pos === "N") ?? words.find((x) => x.pos === "A") ?? words.find((x) => x.pos === "V") ?? words[0] ?? null;
    return (e.composition = { head, front: word ?? front });
  }
  return null;
}
// the words a word heads (Gebirge: Hochgebirge, Vorgebirge), of all the dictionary's words at once
const compoundsOf = (e) => ((dict.compounds ??= dict.entries.reduce((m, x) => { const c = compositionOf(x); if (c) m.set(c.head, [...(m.get(c.head) ?? []), x]); return m; }, new Map())).get(e) ?? []);
const compoundHead = (e) => (e.pos === "N" && /^(der|die|das)$/.test(e.article) ? compositionOf(e)?.head : null);
function showStats() {
  const list = $("results"); list.replaceChildren();
  const all = (query.trim() ? lookup(query, { all: true }) : topic ? dict.entries.filter(kept) : []).filter((e) => e.pos === "N" && /^(der|die|das)$/.test(e.article));   // (a category's nouns too: der/die/das of the animals)
  const nouns = rootsOnly ? all.filter((e) => !compoundHead(e)) : all, left = all.length - nouns.length;
  $("no-results").hidden = !((query.trim() || topic) && !all.length);
  if (!all.length) return;
  // (the switch: compounds left out -- on until turned off, kept)
  const sw = el("label", "stats-roots"), tick = el("input"); tick.type = "checkbox"; tick.checked = rootsOnly;
  tick.onchange = () => { rootsOnly = tick.checked; try { localStorage.setItem(ROOTS_KEY, rootsOnly ? "1" : "0"); } catch { /* (storage blocked) */ } showStats(); };
  sw.append(tick, " ", t("roots-only"), ...(left ? [el("span", "mute", ` · ${t("compounds-left", { n: left })}`)] : []));
  sw.title = t("roots-only-title");
  list.append(sw);
  if (!nouns.length) return;
  const by = { der: [], die: [], das: [] };
  for (const e of nouns) by[e.article].push(e);
  const box = el("div", "stats");
  box.append(el("div", "stats-total", t("matching-nouns", { n: nouns.length })));
  for (const a of ["der", "die", "das"]) {
    const n = by[a].length, pct = Math.round(100 * n / nouns.length);
    const bar = el("div", "stats-bar"); bar.style.width = pct + "%"; bar.classList.add(a);
    box.append(el("div", "stats-row", el("span", `stats-art ${a}`, a), el("div", "stats-track", bar), el("span", "stats-n", `${n} · ${pct} %`)));
  }
  list.append(box);
  for (const a of ["der", "die", "das"]) {
    if (!by[a].length) continue;
    const d = el("details", "stats-words"), sum = el("summary", a, `${a} (${by[a].length})`); d.append(sum);
    const w = el("div", "word-list"); for (const e of by[a].sort((x, y) => x.freq - y.freq || x.rank - y.rank).slice(0, 200)) w.append(el("span", "word-item", link(e))); d.append(w); list.append(d);
  }
}
// a result's row: the word, its part of speech, its meanings; `extra`: a rank, a typed form, a remove button
// a word said only in some region (the `region` column: the REG marks in the topic files) -- "regionálne: Rakúsko", "nárečové"
const regionText = (e) => {
  const codes = e.region ? e.region.split(" ") : [], places = codes.filter((c) => c !== "dialect").map((c) => t("region-" + c));
  return places.length ? t("region", { r: places.join(", ") }) : codes.length ? t("region-dialect") : "";
};
// a word's sound as shown: the pinyin and IPA of Chinese, the IPA else
const soundText = (e) => (e.pinyin ? `${e.pinyin} · [${e.ipa}]` : e.ipa ? `[${e.ipa}]` : "");
function resultRow(e, ...extra) {
  const row = el("button", "result", el("span", "result-word", shown(e), soundText(e) ? el("span", "result-ipa", soundText(e)) : null), el("span", "result-pos", e.pos), e.region ? el("span", "result-region", regionText(e)) : null, el("span", "result-sk", e.sk.slice(0, 3).join(", ")), ...extra);
  row.onclick = () => openEntry(e);
  return row;
}
function showResults() {
  printable = [];
  showSceneBar();
  if (stats && lang === "de") return showStats();
  if (byRank) return showByRank();
  if (listView) return showMyList();
  if (scenesView && !compare) return showScenes();
  const list = $("results"); list.replaceChildren();
  if (!query.trim() && topic) return showTopic();
  const found = lookup(query), q = query.trim();
  const comp = lang === "zh" && [...q].length === 1 && dict.hanzi?.has(q) ? q : null;   // (a character or component typed: its component view too)
  $("no-results").hidden = !(q && !found.length && !comp);
  if (comp) list.append(componentRow(comp));
  paged(list, found, (e) => resultRow(e, formOf.has(e) ? el("span", "result-form", `${q} · ${(formOf.get(e) || "form").replace(/^[A-Z]+\./, "")}`) : null));
}

// ---- THE CATEGORY FILTER: the concepts as they are organized -- a group (concepts/life/), a topic in it (animals.txt),
//      a section in that (# mammals-wild): an entry's `section` (dict.tsv: its concept's group/topic/section). Named in Slovak,
//      the concepts' language (concepts/labels.txt), for a Slovak speaker; else the path made readable. The filter
//      narrows every view; with nothing typed it lists the category's words, the commonest first.
let topic = "", labels = new Map(), native = "sk";
const TOPIC_KEY = "dictionary:topic";
const pathOf = (e) => e.section || `${e.category}/`;   // (an entry of no concept: its file's topic)
const inTopic = (e) => !topic || pathOf(e) === topic || pathOf(e).startsWith(topic + "/");
// THE FREQUENCY FILTER: the FREQ levels shown (1 the commonest words ... 3 the rarest) -- toggles beside the category;
// one stays on. Both filters narrow every view: `kept`
let freqs = new Set([1, 2, 3]);
const FREQ_KEY = "dictionary:freq";
const kept = (e) => freqs.has(e.freq) && inTopic(e);
function showFreqs() {
  for (const box of document.querySelectorAll("#freq input")) { box.checked = freqs.has(Number(box.value)); box.parentElement.classList.toggle("chosen", box.checked); }
}
function chooseFreq(box) {
  const n = Number(box.value);
  if (box.checked) freqs.add(n); else if (freqs.size > 1) freqs.delete(n);   // (the last one stays: never an empty dictionary)
  try { localStorage.setItem(FREQ_KEY, JSON.stringify([...freqs])); } catch { /* (storage blocked) */ }
  showFreqs(); showTopics();
  if (open) { history.pushState(null, "", "#" + lang); showList(); } else showResults();
}
const readable = (s) => s.replace(/[-_]/g, " ");
const nameOf = (path) => { const last = path.split("/").slice(path.split("/").length > 2 ? 2 : -1).join("/"); return (native === "sk" && (labels.get(path) ?? labels.get("*/" + last))) || readable(last); };
async function loadLabels() {
  const r = await fetch("concepts/labels.txt").catch(() => null);
  for (const s of r?.ok ? (await r.text()).split("\n") : []) { const m = s.match(/^([^#].*?) = (.+)$/); if (m) labels.set(m[1], m[2]); }
}
// the selects: the groups with their topics (each with its number of words in this language), the topic's sections
function showTopics() {
  // (every category of the language listed; its number: its words at the FREQ levels shown)
  const count = new Map();
  for (const e of dict.entries) { const p = pathOf(e).split("/"); for (let n = 1; n <= 3; n++) { const k = p.slice(0, n).join("/"); count.set(k, (count.get(k) ?? 0) + (freqs.has(e.freq) ? 1 : 0)); } }
  const keys = [...count.keys()], groups = keys.filter((k) => !k.includes("/")).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const opt = (k, label) => new Option(`${label} (${count.get(k)})`, k);
  $("topic").replaceChildren(new Option(t("all-categories"), ""), ...groups.map((g) => {
    const og = document.createElement("optgroup"); og.label = nameOf(g);
    og.append(opt(g, `${t("all-of")} ${nameOf(g)}`), ...keys.filter((k) => k.split("/").length === 2 && k.startsWith(g + "/")).sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map((k) => opt(k, nameOf(k))));
    return og;
  }));
  const top = topic.split("/").slice(0, 2).join("/");
  if (topic && !count.has(topic)) topic = "";
  $("topic").value = topic ? (top.includes("/") ? top : topic) : "";
  const secs = top.includes("/") ? keys.filter((k) => k.split("/").length === 3 && k.startsWith(top + "/") && !k.endsWith("/")) : [];
  $("section").hidden = secs.length < 2;
  $("section").replaceChildren(new Option(t("all-sections"), top), ...secs.map((k) => opt(k, nameOf(k))));
  $("section").value = topic.split("/").length === 3 ? topic : top;
}
function chooseTopic(value) {
  topic = value; try { localStorage.setItem(TOPIC_KEY, topic); } catch { /* (storage blocked) */ }
  showTopics();
  if (open) { history.pushState(null, "", "#" + lang); showList(); } else showResults();
}
// (nothing typed, a category chosen: its words, the commonest first, a hundred at a time as the list is scrolled)
function showTopic() {
  const list = $("results"); $("no-results").hidden = true;
  const all = dict.entries.filter(kept).sort((a, b) => a.freq - b.freq || a.rank - b.rank || a.order - b.order);
  list.append(el("div", "mute topic-count", `${nameOf(topic)} · ${all.length}`));
  paged(list, all, (e) => resultRow(e, rowStar(e)), { pictured: true });
}

// ---- A LONG LIST a hundred rows at a time: the next hundred come by themselves as the list is scrolled to its end (a
//      sentinel row watched by an IntersectionObserver) -- the search's results, a category's words, by frequency
const PAGE = 100;
let sentinel = null;
function paged(list, all, row, { pictured = false } = {}) {
  sentinel?.disconnect(); sentinel = null; printable = all;
  if (compare) return compared(list, all);
  if (pictured && scenes().size) return pagedScenes(list, all, row);
  let n = 0;
  const more = el("div", "more mute"); list.append(more);
  const next = () => {
    for (const e of all.slice(n, n + PAGE)) more.before(row(e));
    n = Math.min(all.length, n + PAGE); more.textContent = `… ${all.length - n}`; more.hidden = n >= all.length;
    if (more.hidden) sentinel?.disconnect();
  };
  next();
  if (!more.hidden) { sentinel = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) next(); }, { rootMargin: "400px" }); sentinel.observe(more); }
}

// ---- A CATEGORY'S WORDS WITH THEIR PICTURES: the words of one scene (pictures.js sceneKey: the fruit of the fruit
//      board ...) gathered under the first of them, one picture beside them -- the word pointed at lit in it, the scene's
//      name under it opening the scene alone (🖼); a word of no picture: its row, the picture's place empty
function pagedScenes(list, all, row) {
  const groups = [], at = new Map();
  for (const e of all) {   // (words of no picture one after another: one block, no picture beside it)
    const k = sceneKey(e.pos, e.concept), last = groups.at(-1);
    if (k && at.has(k)) groups[at.get(k)].push(e);
    else if (!k && last && !sceneKey(last[0].pos, last[0].concept)) last.push(e);
    else { if (k) at.set(k, groups.length); groups.push([e]); }
  }
  printable = groups.flat();
  const box = el("div", "pic-groups"); list.append(box);
  const group = (grp) => {
    const k = sceneKey(grp[0].pos, grp[0].concept), pic = el("div", "pic-group-pic"), rows = el("div", "pic-group-rows");
    const g = el("div", "pic-group" + (k ? "" : " bare"), pic, rows);
    let lit = null;
    const show = (e, r) => {
      if (lit === e) return; lit = e;
      pic.replaceChildren(pictureFor(e, { pair: false, whole: true }) ?? "");
      if (grp.length > 1) { const a = el("a", "scene-name", k); a.href = "#"; a.title = t("scene-help"); a.onclick = (ev) => { ev.preventDefault(); openScene(k); }; pic.append(a); }
      for (const x of rows.children) x.classList.toggle("lit", x === r);
    };
    for (const e of grp) { const r = row(e); if (k) { r.onmouseenter = () => show(e, r); r.addEventListener("focus", () => show(e, r)); } rows.append(r); }
    if (k) show(grp[0], rows.firstChild);
    return g;
  };
  let n = 0;
  const more = el("div", "more mute"); list.append(more);
  const next = () => {
    let added = 0;
    while (n < groups.length && added < PAGE) { box.append(group(groups[n])); added += groups[n++].length; }
    more.textContent = `… ${groups.slice(n).reduce((s, g) => s + g.length, 0)}`; more.hidden = n >= groups.length;
    if (more.hidden) sentinel?.disconnect();
  };
  next();
  if (!more.hidden) { sentinel = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) next(); }, { rootMargin: "400px" }); sentinel.observe(more); }
}
// (a scene's name clicked in a list: the scenes view (🖼) on that scene)
function openScene(k) {
  if (!compare && !scenesView) { scenesView = true; $("scenes").classList.add("chosen"); byRank = false; listView = false; try { localStorage.setItem(SCENES_KEY, "1"); } catch { /* (storage blocked) */ } }
  chooseScene(k);
}

// ---- SIDE BY SIDE: a list's concepts (its entries, a concept once: the first, the commonest) as rows, the languages
//      chosen as columns -- the language learned first, then the others in the header's order; a cell: the concept's
//      words in that language (its synonyms after a comma, a regional one marked), each opening its entry there
let compare = false, compareLangs = new Set(["de", "en", "es", "fr", "it"]);
const COMPARE_KEY = "dictionary:compare";
const dictLangs = () => Object.keys(LANGS).filter((l) => LANGS[l].dict);
function showCompareLangs() {
  const box = $("compare-langs"); box.hidden = !compare; box.replaceChildren();
  for (const l of dictLangs()) {
    const on = l === lang || compareLangs.has(l), chip = el("label", "chip" + (on ? " chosen" : ""));
    const input = el("input"); input.type = "checkbox"; input.checked = on; input.disabled = l === lang;   // (the language learned: always)
    input.onchange = () => {
      if (input.checked) compareLangs.add(l); else compareLangs.delete(l);
      try { localStorage.setItem(COMPARE_KEY, JSON.stringify([...compareLangs])); } catch { /* (storage blocked) */ }
      showCompareLangs(); showResults();
    };
    chip.append(input, `${LANGS[l].flag ?? ""} ${LANGS[l].name}`); box.append(chip);
  }
}
// THE SCENES, one after another: a picture shared by several words (a board's things, a scene's states --
// pictures.js scenes()), chosen in a list or stepped through with ◀ ▶ -- the side-by-side table, or the scenes view
// (🖼, an alternative to the list of words), then holds that scene's words only, whatever is typed; the list's first
// line: every word again (the scenes view: every scene, as pictures)
let scene = "", scenesView = false;
const SCENES_KEY = "dictionary:scenes";
const sceneList = () => [...scenes()].map(([k, ks]) => [k, ks.filter((c) => dict.byConcept.has(c)).length]).filter(([, n]) => n >= 2).sort((a, b) => a[0].localeCompare(b[0]));
function chooseScene(k) {
  scene = k; window.scrollTo(0, 0);
  if (open) { history.pushState(null, "", "#" + lang); showList(); } else showResults();
}
function showSceneBar() {
  const box = $("scene-bar"); box.hidden = !(compare || scenesView) || byRank || listView || (stats && lang === "de"); box.replaceChildren();
  if (box.hidden) return;
  const all = sceneList(), at = all.findIndex(([k]) => k === scene);
  const pick = el("select", "scene-pick"); pick.title = t("scene-help");
  pick.append(new Option(`${t("scene-all")} (${all.length})`, ""), ...all.map(([k, n]) => new Option(`${k} · ${n}`, k)));
  pick.value = at < 0 ? "" : scene; pick.onchange = () => chooseScene(pick.value);
  const step = (d, sign) => { const b = el("button", "tab scene-step", sign); b.disabled = !all.length; b.onclick = () => chooseScene(all[(at + d + all.length + (at < 0 && d < 0 ? 1 : 0)) % all.length][0]); return b; };
  box.append(step(-1, "◀"), pick, step(1, "▶"));
}
// (a scene's words, the commonest first: its concepts' first entries in this language)
const sceneWords = (k) => (scenes().get(k) ?? []).map((c) => dict.byConcept.get(c)?.[0]).filter(Boolean);
// THE SCENES VIEW: no scene chosen -- every scene as a picture with its words under it (the ones typed or of the
// category chosen: the scenes that hold them), a hundred at a time; one chosen -- its picture, big, beside its words,
// the word pointed at lit in it
function showScenes() {
  const list = $("results"); list.replaceChildren(); $("no-results").hidden = true;
  if (!MAP_READY()) { list.append(el("div", "mute", t("making"))); return; }
  if (scene && scenes().has(scene)) return showScene(list, scene);
  const q = query.trim(), want = q ? new Set(lookup(query).map((e) => `${e.pos}|${e.concept}`)) : null;
  const all = sceneList().filter(([k]) => { const ks = scenes().get(k); return (!want || ks.some((c) => want.has(c))) && (!topic || ks.some((c) => dict.byConcept.get(c)?.some(kept))); });
  $("no-results").hidden = all.length > 0;
  sentinel?.disconnect(); sentinel = null; printable = all.flatMap(([k]) => sceneWords(k));
  const grid = el("div", "scene-grid"); list.append(grid);
  const card = ([k, n]) => {
    const words = sceneWords(k), first = (want && words.find((e) => want.has(`${e.pos}|${e.concept}`))) ?? words[0];
    const b = el("button", "scene-card"); b.onclick = () => chooseScene(k);
    b.append(pictureFor(first, { at: 0.5, pair: false, whole: true, spec: want ? null : sceneSpec(k) }) ?? "", el("span", "scene-card-name", `${k} · ${n}`), el("span", "scene-card-words", words.slice(0, 6).map(shown).join(", ") + (words.length > 6 ? " …" : "")));
    return b;
  };
  let n = 0;
  const more = el("div", "more mute"); list.append(more);
  const next = () => { for (const x of all.slice(n, n + 60)) grid.append(card(x)); n = Math.min(all.length, n + 60); more.textContent = `… ${all.length - n}`; more.hidden = n >= all.length; if (more.hidden) sentinel?.disconnect(); };
  next();
  if (!more.hidden) { sentinel = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) next(); }, { rootMargin: "600px" }); sentinel.observe(more); }
}
function showScene(list, k) {
  const words = sceneWords(k); printable = words;
  const pic = el("div", "scene-big"), rows = el("div", "scene-rows");
  list.append(el("div", "mute topic-count", `${k} · ${words.length}`), el("div", "scene-view", pic, rows));
  let lit = null;
  const rowOf = new Map();
  const show = (e, row = rowOf.get(e)) => {
    if (lit === e) return; lit = e;
    pic.replaceChildren(e ? pictureFor(e, { pair: false, whole: true }) ?? "" : pictureFor(words[0], { pair: false, whole: true, spec: sceneSpec(k) }) ?? "");
    for (const r of rows.children) r.classList.toggle("lit", r === row);
  };
  for (const e of words) { const row = resultRow(e); rowOf.set(e, row); row.onmouseenter = () => show(e, row); row.onfocus = () => show(e, row); rows.append(row); }
  // (pointing INTO the picture: the thing there lit, and its row; the ground -- no thing of one word -- the whole
  //  scene: the word for all of it (`fruit all`: Obst), else the scene with nothing lit)
  const specIs = (e) => PICS.get(`${e.pos}|${e.concept}`) ?? "", whole = words.find((e) => specIs(e) === `${k} all`) ?? words.find((e) => specIs(e) === k), parts = words.filter((e) => e !== whole);
  let hit = null;
  pic.onmousemove = (ev) => {
    const cv = pic.querySelector("canvas"); if (!cv) return;
    hit ??= hitMap(parts);
    const r = cv.getBoundingClientRect(), i = hit((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height);
    if (i >= 0) show(parts[i]); else if (whole) show(whole); else if (sceneSpec(k)) show(null);
  };
  const first = (sceneLit && words.find((e) => `${e.pos}|${e.concept}` === sceneLit)) ?? words[0]; sceneLit = null;
  if (first) { show(first); rowOf.get(first)?.scrollIntoView?.({ block: "nearest" }); }
}
let sceneLit = null;   // (the word an entry's picture was clicked from: lit when its scene opens)
const MAP_READY = () => scenes().size > 0;

function compared(list, all) {
  const langs = [lang, ...dictLangs().filter((l) => l !== lang && compareLangs.has(l))];
  const missing = langs.filter((l) => !dicts[l]);
  if (missing.length) {   // (the other languages' dictionaries loaded first: then the list again)
    list.append(el("div", "mute", t("making")));
    Promise.all(missing.map(loadLang)).then(() => { if (compare) showResults(); });
    return;
  }
  const seen = new Set(), rows = (scene && scenes().has(scene) ? scenes().get(scene).map((c) => dict.byConcept.get(c)?.[0]).filter(Boolean) : all)
    .filter((e) => { const k = `${e.pos}|${e.concept}`; return !seen.has(k) && seen.add(k); });
  // (the rows of one scene together, under its first: one picture beside them all -- the rows after the first of each)
  const groups = [], at = new Map();
  for (const e of rows) {
    const k = sceneKey(e.pos, e.concept);
    if (k && at.has(k)) groups[at.get(k)].push(e); else { if (k) at.set(k, groups.length); groups.push([e]); }
  }
  const tbl = el("table", "compare-table"), head = el("tr", "", el("th", "compare-pic"), el("th", "compare-sk", native === "sk" ? "sk" : ""));
  for (const l of langs) head.append(el("th", "", `${LANGS[l].flag ?? ""} ${LANGS[l].name}`));
  tbl.append(head);
  if (scene) list.append(el("div", "mute topic-count", `${scene} · ${rows.length}`));
  list.append(el("div", "compare-wrap", tbl));
  const cell = (l, e) => {
    const td = el("td"), es = (dicts[l].byConcept.get(`${e.pos}|${e.concept}`) ?? []).slice(0, 3);
    es.forEach((x, i) => {
      const a = el("a", "word-link" + (x.region ? " regional" : ""), shown(x)); a.href = `#${l}/${encodeURIComponent(x.id)}`;
      a.title = [soundText(x), x.region ? regionText(x) : ""].filter(Boolean).join(" · ");
      a.onclick = (ev) => { ev.preventDefault(); useLang(l).then(() => openEntry(x)); };
      td.append(i ? ", " : "", a);
    });
    if (!es.length) td.append(el("span", "mute", "—"));
    return td;
  };
  // (a group's picture: its first word's, lit; a row pointed at: that word's -- the same scene, its thing lit; its name
  //  under it opens the scene alone)
  const pictured = (grp) => {
    const td = el("td", "compare-pic"), k = sceneKey(grp[0].pos, grp[0].concept); td.rowSpan = grp.length;
    if (!k) return { td };
    const box = el("div", "compare-pic-box"); td.append(box);
    let lit = null, trs = [];
    const show = (e, tr) => {
      if (lit === e) return; lit = e;
      box.replaceChildren(pictureFor(e, { pair: false, whole: true }) ?? "");
      if (grp.length > 1 || k !== scene) { const a = el("a", "scene-name", k); a.href = "#"; a.title = t("scene-help"); a.onclick = (ev) => { ev.preventDefault(); chooseScene(k); }; box.append(a); }
      for (const x of trs) x.classList.toggle("lit", x === tr);
    };
    return { td, show, rows: trs };
  };
  let n = 0;
  const more = el("div", "more mute"); list.append(more);
  const next = () => {
    let added = 0;
    while (n < groups.length && added < PAGE) {
      const grp = groups[n++], pic = pictured(grp);
      grp.forEach((e, i) => {
        const tr = el("tr", grp.length > 1 ? "in-scene" + (i === 0 ? " scene-first" : "") : "");
        if (i === 0) tr.append(pic.td);
        tr.append(el("td", "compare-sk", el("span", "result-pos", e.pos), " " + e.sk.slice(0, 2).join(", ")));
        for (const l of langs) tr.append(cell(l, e));
        tbl.append(tr); added++;
        if (pic.show) { pic.rows.push(tr); tr.onmouseenter = () => pic.show(e, tr); }
      });
      pic.show?.(grp[0], pic.rows[0]);
    }
    const left = groups.slice(n).reduce((s, g) => s + g.length, 0);
    more.textContent = `… ${left}`; more.hidden = n >= groups.length;
    if (more.hidden) sentinel?.disconnect();
  };
  next();
  if (!more.hidden) { sentinel = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) next(); }, { rootMargin: "400px" }); sentinel.observe(more); }
}

// ---- BY FREQUENCY: the words in the order of the language's order.tsv (the commonest first)
let byRank = false, listView = false;
function showByRank() {
  const list = $("results"); list.replaceChildren(); $("no-results").hidden = true;
  const all = (query.trim() ? lookup(query) : dict.entries).filter((e) => e.rank !== Infinity && kept(e)).sort((a, b) => a.rank - b.rank || a.order - b.order);
  paged(list, all, (e) => resultRow(e, el("span", "result-rank", "#" + e.rank), rowStar(e)));
  if (!all.length) list.append(el("p", "mute", t("no-results")));
}

// (a ★ in a row of the list: the word put on my list or taken off it there and then, without opening its card)
function rowStar(e) {
  const b = el("span", "result-star", "");
  const draw = () => { const on = inList(e); b.textContent = on ? "★" : "☆"; b.classList.toggle("on", on); b.title = t(on ? "remove-from-list" : "add-to-list"); };
  b.onclick = (ev) => { ev.stopPropagation(); toggleList(e); draw(); }; draw();
  return b;
}

// ---- MY LIST: the words put aside (★ on a card), lang|id each, kept in the browser ------------------------------------
const LIST_KEY = "dictionary:list";
const myList = () => { try { return JSON.parse(localStorage.getItem(LIST_KEY) ?? "[]"); } catch { return []; } };
const keepList = (l) => { try { localStorage.setItem(LIST_KEY, JSON.stringify(l)); } catch { /* (storage blocked) */ } showListCount(); };
const listKey = (e) => `${lang}|${e.id}`;
const inList = (e) => myList().includes(listKey(e));
const toggleList = (e) => { const l = myList(), k = listKey(e); keepList(l.includes(k) ? l.filter((x) => x !== k) : [...l, k]); };
const showListCount = () => { const n = myList().filter((k) => k.startsWith(lang + "|")).length; $("mylist").textContent = `★ ${t("my-list")}` + (n ? ` (${n})` : ""); };
function showMyList() {
  const list = $("results"); list.replaceChildren(); $("no-results").hidden = true;
  const keys = myList().filter((k) => k.startsWith(lang + "|")).map((k) => k.slice(lang.length + 1)), q = fold(query.trim());
  const items = keys.map(byId).filter((e) => e && kept(e) && (!q || fold(e.word).includes(q) || fold(e.sk.join(" ")).includes(q)));
  printable = items;
  for (const e of items) {
    const rm = el("span", "result-remove", "✕"); rm.title = t("remove-from-list");
    rm.onclick = (ev) => { ev.stopPropagation(); toggleList(e); showMyList(); };
    list.append(resultRow(e, rm));
  }
  if (!items.length) list.append(el("p", "mute", t("list-empty")));
}

// an entry's line: its word with the article, a link that opens it
const link = (e) => { const a = el("a", "word-link", shown(e)); a.href = "#" + hashOf(e); a.onclick = (ev) => { ev.preventDefault(); openEntry(e); }; return a; };
const hashOf = (e) => `${lang}/${encodeURIComponent(e.id)}`;
// a list of words with a gloss each (the part of speech and the first meaning, or `gloss(x)`)
const wordList = (items, gloss = (x) => `${x.pos} · ${x.sk[0]}`) => { const ul = el("div", "word-list"); for (const x of items) ul.append(el("span", "word-item", link(x), el("span", "word-gloss", " " + gloss(x)))); return ul; };

// ---- PRINT: the list shown (my list, a category's words, a search's results, by frequency) as a sheet to learn from --
// -- 🖨 asks from which word on (the words added to a list since it was last printed: the default is the one after the last
// printed, kept in localStorage "dictionary:printed" per list), then prints a table of the words in the list's order, each
// with its number in the list, its sound, grammar (part of speech, plural, forms) and meanings.
let printable = [];
const PRINTED_KEY = "dictionary:printed";
const printedKey = () => [lang, listView ? "list" : byRank ? `rank|${query.trim()}` : `${topic}|${query.trim()}`].join("|");
const printedAll = () => { try { return JSON.parse(localStorage.getItem(PRINTED_KEY) ?? "{}"); } catch { return {}; } };
function printList() {
  if (!printable.length) { alert(t("print-none")); return; }
  const items = printable, n = items.length, last = printedAll()[printedKey()] ?? 0;
  const from = el("input", "print-from"); Object.assign(from, { type: "number", min: 1, max: n, value: last < n ? last + 1 : 1 });
  const go = el("button", "go", t("print-go")), cancel = el("button", "", t("print-cancel"));
  const box = el("dialog", "print-dialog",
    el("label", "", t("print-from") + " ", from, " " + t("print-of", { n })),
    last ? el("div", "mute", t("print-last", { n: last })) : null,
    el("div", "print-actions", cancel, go));
  const close = () => { box.close(); box.remove(); };
  cancel.onclick = close; box.oncancel = close;
  go.onclick = () => {
    const k = Math.max(1, Math.min(n, Math.round(Number(from.value)) || 1));
    close();
    const all = printedAll(); all[printedKey()] = n;
    try { localStorage.setItem(PRINTED_KEY, JSON.stringify(all)); } catch { /* (storage blocked) */ }
    printSheet(items, k);
  };
  from.onkeydown = (ev) => { if (ev.key === "Enter") go.click(); };
  document.body.append(box); box.showModal(); from.select();
}
// (the words from the k-th on, numbered as in the list)
function printSheet(items, k) {
  const posName = (p) => (has("pos." + p) ? t("pos." + p) : p);
  const head = el("tr", "", el("th", "n", "#"), el("th", "", t("print-word")), el("th", "", t("print-grammar")), el("th", "meaning", t("print-meaning")));
  const body = el("tbody");
  items.slice(k - 1).forEach((e, i) => body.append(el("tr", "", el("td", "n", String(k + i)),
    el("td", "word", el("b", "", shown(e)), soundText(e) ? el("div", "ipa", soundText(e)) : null),
    el("td", "grammar", [posName(e.pos), ...details(e)].filter(Boolean).join(" · ")),
    el("td", "meaning", e.sk.join(", ")))));
  $("print-sheet").replaceChildren(el("table", "print-table", el("thead", "", head), body));
  window.print();
}

// ---- CATEGORIES (world/categories.txt, engine/meaning.js): the tree a noun's concept is in ------------------------------
const meanings = {};
const meaningOf = async (l) => (meanings[l] ??= await loadMeaning("world/categories.txt", "world/meaning.tsv", await loadLang(l)));
const catHash = (c) => `${lang}/cat/${encodeURIComponent(c)}`;
// a category is shown by the word of the concept naming it (categories.txt `= POS id`) when the language has one, else by its name
const catWord = (m, c) => { const n = m.conceptOf(c); return n ? (dict.byConcept.get(`${n.pos}|${n.concept}`) ?? [])[0] ?? null : null; };
const catLabel = (m, c) => { const w = catWord(m, c); return w ? shown(w) : c; };
function catLink(m, c) {
  const a = el("a", "word-link cat-link" + (catWord(m, c) ? "" : " cat-code"), catLabel(m, c));
  a.href = "#" + catHash(c); a.onclick = (ev) => { ev.preventDefault(); showCategory(c); };
  return a;
}
// the way up to the root along the first parents (the other parents noted): mammal ‹ beast ‹ animal ‹ living ‹ concrete ‹ entity
function chainUp(m, c) {
  const row = el("div", "cat-chain");
  for (let cur = c, n = 0; cur && n < 20; n++) {
    row.append(catLink(m, cur));
    const ps = m.parentsOf(cur);
    if (ps.length > 1) row.append(el("span", "mute", ` (+ ${ps.slice(1).map((p) => catLabel(m, p)).join(", ")})`));
    if (!ps.length) break;
    row.append(el("span", "cat-sep", " ‹ ")); cur = ps[0];
  }
  return row;
}
const catList = (m, cs) => { const row = el("div", "cat-chain"); cs.forEach((c, i) => row.append(i ? ", " : "", catLink(m, c))); return row; };
// a noun's section: each category up to the root; what one can do with it; a word naming a category: its subcategories, its members
async function categoriesSection(e, view, section) {
  const m = await meaningOf(lang);
  if (open !== e) return;
  const cats = m.catsOf(e), isa = cats.filter((c) => !m.isAffordance(c)), aff = cats.filter((c) => m.isAffordance(c)), own = m.categoryOf(e);
  if (!isa.length && !aff.length && !own) return;
  const s = section("categories");
  for (const c of isa) s.append(chainUp(m, c));
  if (aff.length) { const row = catList(m, aff); row.prepend(el("span", "mute", t("affordances") + ": ")); s.append(row); }
  if (own) {
    const kids = m.childrenOf(own), members = m.direct(own).filter((x) => x.concept !== e.concept).sort((a, b) => a.freq - b.freq || a.rank - b.rank);
    if (kids.length) { s.append(el("h4", "", t("subcategories"))); s.append(catList(m, kids)); }
    if (members.length) { s.append(el("h4", "", tn("category-words", members.length))); s.append(wordList(members.slice(0, 80))); if (members.length > 80) s.append(el("div", "mute", "…")); }
  }
}
// THE CATEGORY VIEW (#de/cat/mammal): its way up, the word naming it, its subcategories with their size, its direct members
async function showCategory(c, { push = true } = {}) {
  open = null;
  if (push) history.pushState(null, "", "#" + catHash(c));
  $("results").hidden = true; $("no-results").hidden = true; $("search-help").hidden = true;
  const view = $("entry"); view.hidden = false; view.replaceChildren();
  const back = el("button", "back", "← " + t("back")); back.onclick = () => { history.pushState(null, "", "#" + lang); showList(); }; view.append(back);
  window.scrollTo(0, 0);
  const m = await meaningOf(lang), w = catWord(m, c);
  view.append(el("div", "entry-head", el("h2", "", catLabel(m, c))));
  view.append(el("div", "entry-meta", `${t("category")} · ${c}`));
  if (w) { const row = el("div", "entry-same", el("span", "mute", t("dictionary-entry") + ": ")); const a = link(w); a.textContent = `${w.pos} · ${w.sk.slice(0, 2).join(", ")}`; row.append(a); view.append(row); }
  const s = el("section", "entry-section", el("h3", "", t("categories"))); view.append(s);
  s.append(chainUp(m, c));
  const kids = m.childrenOf(c);
  if (kids.length) { s.append(el("h4", "", t("subcategories"))); const row = el("div", "cat-chain"); kids.forEach((k, i) => row.append(i ? ", " : "", catLink(m, k), el("span", "mute", ` ${m.nouns(k).length}`))); s.append(row); }
  const members = m.direct(c).sort((a, b) => a.freq - b.freq || a.rank - b.rank);
  if (members.length) { const ms = el("section", "entry-section", el("h3", "", tn("category-words", members.length))); view.append(ms); ms.append(wordList(members.slice(0, 200))); if (members.length > 200) ms.append(el("div", "mute", "…")); }
}
// (`plural: false`: not the plural itself -- the entry's forms table shows it; a word that is plural only is still said so)
const details = (e, { plural = true } = {}) => {
  const out = [];
  if (e.pos === "N" && e.gender) out.push(`${t("gender")}: ${e.gender}`);
  if (e.plural === "PL") out.push(t("plural") + ": " + t("plural-only"));
  else if (plural && e.plural && e.plural !== "-") out.push(`${t("plural")}: ${lang === "de" ? "die " : ""}${e.plural}`);
  if (e.classifier) out.push(`${t("measure-words")}: ${e.classifier}`);
  if (e.forms) out.push((e.pos === "V" && (lang === "ru" || lang === "pl") ? t("aspect") : t("forms")) + `: ${e.forms}`);
  if (e.comparison) out.push(`${t("comparison")}: ${e.comparison}`);
  if (e.aux) out.push(`${t("auxiliary")}: ${e.aux}`);
  if (e.model && !/^(нескл|ndm)$/.test(e.model)) out.push(`${t("model")}: ${e.model}`);
  if (/^(нескл|ndm)$/.test(e.model)) out.push(t("indeclinable"));
  if (e.case) out.push(`${t("case")}: ${e.case}`);
  if (e.comb?.length) out.push(`(${e.comb.join(", ")})`);
  return out;
};

// ---- CHINESE CHARACTERS: components and strokes (engine/hanzi.js) --------------------------------------------------------
const isHan = (c) => /^[\u2e80-\u2fdf\u31c0-\u31ef\u3400-\u4dbf\u4e00-\u9fff\u{20000}-\u{2ffff}]$/u.test(c);
const chars = (word) => [...new Set([...word].filter(isHan))];
const compHash = (c) => `${lang}/comp/${encodeURIComponent(c)}`;
// a character's meaning when it is no word (zh/chars.txt): each reading as `pinyin · meaning, meaning`
const charGloss = (c, n = 2) => (dict.charMeanings?.get(c) ?? []).map((r) => [r.pinyin, r.meanings.slice(0, n).join(", ")].filter(Boolean).join(" · ")).join(" / ");
// a component as a link that opens its view -- glossed with its first entry (pinyin · meaning) when it is a word, else
// with its meaning as a character (charGloss); the gloss is the link's tooltip too
const compLink = (c, { gloss = true } = {}) => {
  const a = el("a", "word-link comp-link", c); a.href = "#" + compHash(c); a.onclick = (ev) => { ev.preventDefault(); showComponent(c); };
  const e = frequent(c)[0];
  const text = e ? `${e.pinyin ?? ""} · ${e.sk[0]}` : charGloss(c);
  if (text) a.title = text;
  if (!gloss) return a;
  return el("span", "word-item", a, text ? el("span", "word-gloss", ` ${text}`) : null);
};
// a component's layout as written (白 | 勺), each component a link
const layoutView = (c) => {
  const m = dict.hanzi.of(c), row = el("span", "layout");
  if (!m?.layout) return row;
  for (const it of layoutItems(m.layout)) row.append(it.part !== undefined ? compLink(it.part, { gloss: false }) : el("span", "mute", it.sep ? ` ${it.sep} ` : " "));
  return row;
};
const strokesText = (c) => { const n = dict.hanzi.strokes(c); return n == null ? "" : tn("strokes", n); };
// a result row for a component typed in the search: the glyph, "component", how many characters it is in
function componentRow(c) {
  const n = dict.hanzi.containing(c).length;
  const row = el("button", "result", el("span", "result-word", c), el("span", "result-pos", t("component")), el("span", "result-sk", [charGloss(c), strokesText(c), n ? tn("in-characters", n) : ""].filter(Boolean).join(" · ")));
  row.onclick = () => showComponent(c);
  return row;
}
// the entry's characters: each with its components, stroke count and a link to its component view
function charactersSection(e, view) {
  const cs = chars(e.word).filter((c) => dict.hanzi.has(c));
  if (!cs.length) return;
  const s = el("section", "entry-section", el("h3", "", t("characters"))); view.append(s);
  for (const c of cs) {
    const n = dict.hanzi.containing(c).length, words = dict.entries.filter((x) => x.word !== c && x.word.includes(c)).length;
    const row = el("div", "char-row", compLink(c, { gloss: e.word !== c }), layoutView(c), el("span", "mute", strokesText(c)));
    const more = []; if (n) more.push(tn("in-characters", n)); if (words) more.push(tn("in-words", words));
    if (more.length) { const a = el("a", "comp-more", more.join(" · ")); a.href = "#" + compHash(c); a.onclick = (ev) => { ev.preventDefault(); showComponent(c); }; row.append(a); }
    s.append(row);
  }
}
// THE COMPONENT VIEW: a character or component -- its entries, what it is made of, the characters it is in, the words with it
function showComponent(c, { push = true } = {}) {
  open = null;
  if (push) history.pushState(null, "", "#" + compHash(c));
  $("results").hidden = true; $("no-results").hidden = true; $("search-help").hidden = true;
  const view = $("entry"); view.hidden = false; view.replaceChildren();
  const back = el("button", "back", "← " + t("back")); back.onclick = () => { history.pushState(null, "", "#" + lang); showList(); }; view.append(back);
  window.scrollTo(0, 0);
  if (!c) return componentIndex(view);
  const H = dict.hanzi, own = frequent(c);
  view.append(el("div", "entry-head", el("h2", "glyph", c)));
  view.append(el("div", "entry-meta", [t("component"), strokesText(c)].filter(Boolean).join(" · ")));
  if (own.length) { const row = el("div", "entry-same", el("span", "mute", t("dictionary-entry") + ": ")); own.forEach((x, i) => { const a = link(x); a.textContent = `${x.pos} · ${x.pinyin ?? ""} · ${x.sk.slice(0, 2).join(", ")}`; row.append(i ? " · " : "", a); }); view.append(row); }
  // no word of its own: its meaning as a character, each reading a line (zh/chars.txt)
  for (const r of own.length ? [] : dict.charMeanings?.get(c) ?? []) view.append(el("div", "entry-same", r.pinyin ? el("b", "", r.pinyin + " ") : null, r.meanings.join(", "), r.note ? el("span", "mute", ` — ${r.note}`) : null));
  const m = H.of(c);
  if (m?.layout) {
    const s = el("section", "entry-section", el("h3", "", t("composition"))); view.append(s);
    s.append(el("div", "char-row", layoutView(c)));
    // each component one level down, with its own components
    for (const p of m.parts) { const pm = H.of(p); if (pm?.layout || H.strokes(p) != null) s.append(el("div", "char-row sub", compLink(p), layoutView(p), el("span", "mute", strokesText(p)))); }
  }
  const direct = new Set(H.direct(c)), all = H.containing(c);
  if (all.length) {
    const s = el("section", "entry-section", el("h3", "", `${tn("in-characters", all.length)}`)); view.append(s);
    const known = (x) => spelled(x).length > 0;
    const rank = (x) => Math.min(...spelled(x).map((e) => e.rank), Infinity);
    const sorted = [...all].sort((a, b) => (direct.has(b) ? 1 : 0) - (direct.has(a) ? 1 : 0) || (known(b) ? 1 : 0) - (known(a) ? 1 : 0) || rank(a) - rank(b));
    const ul = el("div", "word-list chars"); for (const x of sorted.slice(0, 300)) { const it = compLink(x); if (!direct.has(x)) it.classList.add("via"); ul.append(it); } s.append(ul);
    if (all.length > 300) s.append(el("div", "mute", "…"));
  }
  const words = dict.entries.filter((x) => x.word !== c && x.word.includes(c)).sort((a, b) => a.rank - b.rank || a.freq - b.freq);
  if (words.length) {
    const s = el("section", "entry-section", el("h3", "", tn("in-words", words.length))); view.append(s);
    const ul = el("div", "word-list"); for (const x of words.slice(0, 80)) ul.append(el("span", "word-item", link(x), el("span", "word-gloss", ` ${x.pinyin ?? ""} · ${x.sk[0]}`))); s.append(ul);
    if (words.length > 80) s.append(el("div", "mute", "…"));
  }
}
// the index of components by stroke count: every component that is written in some character, the most used first
function componentIndex(view) {
  const H = dict.hanzi, by = new Map();
  for (const c of H.components()) { const n = H.direct(c).length; if (!n) continue; const k = H.strokes(c) ?? "?"; (by.get(k) ?? by.set(k, []).get(k)).push([c, H.containing(c).length]); }
  view.append(el("div", "entry-head", el("h2", "", t("components"))));
  view.append(el("div", "entry-meta", t("components-help")));
  for (const k of [...by.keys()].sort((a, b) => (a === "?") - (b === "?") || a - b)) {
    const s = el("section", "entry-section", el("h3", "", k === "?" ? "?" : tn("strokes", k))); view.append(s);
    const ul = el("div", "word-list chars");
    for (const [c, n] of by.get(k).sort((a, b) => b[1] - a[1])) ul.append(el("span", "word-item", compLink(c, { gloss: false }), el("span", "word-gloss", ` ${n}`)));
    s.append(ul);
  }
}

// the microphone: a word said is matched against every word of the language by its IPA (engine/listen.js: the network
// that judges the sounds, engine/listen_net.json, the measured profiles, engine/listen.json, and the language's words
// as chains of sounds -- made on the first 🎤 of a language);
// the nearest words are listed as results, the best first -- click to open, or say it again. The word OPENED after a 🎤
// (clicked among the results, or searched for when it was not among them) is taken for the word said: a sample of the
// learner's voice (localStorage "dictionary:my-voice", the last VOICE_KEPT, across languages) that the profiles adapt to
const lexicons = {}, VOICE_KEY = "dictionary:my-voice", VOICE_KEPT = 40;
try { localStorage.removeItem("dictionary:voice"); } catch { /* (storage blocked) */ }   // (the first samples: cut short by the microphone's start)
const voiceSamples = () => { try { return JSON.parse(localStorage.getItem(VOICE_KEY) ?? "[]"); } catch { return []; } };
let heardAt = 0, voiceLoaded = false;
function learnVoice(e) {
  if (!heardAt || Date.now() - heardAt > 60000 || !e.ipa) return;
  heardAt = 0;
  const sample = voiceSample(e.ipa, voice.prosody);
  if (!sample) return;
  const samples = [...voiceSamples(), sample].slice(-VOICE_KEPT);
  try { localStorage.setItem(VOICE_KEY, JSON.stringify(samples)); } catch { /* (storage blocked or full: learned for this visit) */ }
  adaptVoice(samples);
}
async function listen() {
  const btn = $("listen");
  if (btn.classList.contains("on")) return;
  btn.classList.add("on"); btn.textContent = "…";
  try {
    const d = dict, P = voice.prosody;
    const profiles = Promise.all([loadProfiles("engine/listen.json"), loadNet("engine/listen_net.json")]), rec = await record({ maxMs: 3500, silenceMs: 600 });   // (the words' chains made after: not while the microphone records)
    if (!rec) { $("no-results").hidden = false; return; }
    await profiles;
    if (!voiceLoaded) { voiceLoaded = true; adaptVoice(voiceSamples()); }
    const T = (lexicons[lang] ??= lexicon(d.entries, P));
    const found = recognizeAll(rec.samples, rec.rate, T, { top: 6 });
    heardAt = Date.now();
    if (open) { history.pushState(null, "", "#" + lang); open = null; $("entry").hidden = true; $("results").hidden = false; }
    const list = $("results"); list.replaceChildren();
    $("no-results").hidden = found.length > 0;
    for (const r of found) {
      const e = dict.entries[r.i[0]];
      if (!e) continue;
      const row = el("button", "result", el("span", "result-word", shown(e)), el("span", "result-score", `${Math.round(r.score * 100)} %`), el("span", "result-sk", `${e.pos} · ${e.sk.slice(0, 2).join(", ")}`));
      row.onclick = () => openEntry(e);
      list.append(row);
    }
    $("search").value = found[0] ? dict.entries[found[0].i[0]]?.word ?? "" : "";
  } catch (err) { $("no-results").hidden = false; console.warn(err); }
  finally { btn.classList.remove("on"); btn.textContent = "🎤"; }
}
function showList() {
  open = null; $("entry").hidden = true; $("results").hidden = false; $("search-help").hidden = false;
  showResults(); $("search").focus();
}
async function openEntry(e, { push = true } = {}) {
  open = e; if (push) learnVoice(e);   // (not on going back: the learner's own choice only)
  if (push) history.pushState(null, "", "#" + hashOf(e));
  $("results").hidden = true; $("no-results").hidden = true; $("search-help").hidden = true;
  const view = $("entry"); view.hidden = false; view.replaceChildren();
  const back = el("button", "back", "← " + t("back")); back.onclick = () => { history.pushState(null, "", "#" + lang); showList(); }; view.append(back);
  window.scrollTo(0, 0);
  // the head: the word, its sound and the button that says it, its part of speech, level and category, the meanings
  const say = el("button", "say", "🔊"); say.title = t("say-again"); say.onclick = () => voice.say(spoken(e, dict));
  const star = el("button", "star", "");   // (my list: the word put aside, or taken off it)
  const starText = () => { const on = inList(e); star.textContent = on ? "★" : "☆"; star.title = t(on ? "remove-from-list" : "add-to-list"); star.classList.toggle("on", on); };
  star.onclick = () => { toggleList(e); starText(); }; starText();
  view.append(el("div", "entry-head", el("h2", "", shown(e)), soundText(e) ? el("span", "entry-ipa", soundText(e)) : null, say, star));   // (the star in the corner: style.css)
  view.append(el("div", "entry-meta", `${e.pos} · FREQ ${e.freq} · ${e.category}` + (e.parts && e.parts.includes("|") ? ` · ${e.parts}` : "")));
  view.append(el("div", "entry-sk", e.sk.join(", ")));
  // (a click on it: its scene in the scenes view, this word lit there -- to see the scene's other things)
  const sk = sceneKey(e.pos, e.concept), inScenes = sk && sceneList().some(([k]) => k === sk);
  const pic = pictureFor(e, inScenes ? { open: () => { sceneLit = `${e.pos}|${e.concept}`; openScene(sk); } } : {}); if (pic) { if (inScenes) pic.title = sk; view.append(pic); }   // (a word of place, of hands and bodies, of time, of number, shape, order: its picture -- pictures.js)
  if (e.region) {   // (a regional word: where it is said, and the concept's general words -- Jänner: Januar)
    const general = (dict.byConcept.get(`${e.pos}|${e.concept}`) ?? []).filter((x) => !x.region), row = el("div", "entry-region", regionText(e));
    if (general.length) { row.append(el("span", "mute", ` · ${t("region-general")}: `)); general.slice(0, 3).forEach((x, i) => { row.append(i ? ", " : "", link(x)); }); }
    view.append(row);
  }
  const detRow = el("div", "entry-details"); view.append(detRow);   // (filled once the forms are known: below)
  const same = byFolded(e.word).filter((x) => x !== e).sort((a, b) => (a.pos === e.pos ? 1 : 0) - (b.pos === e.pos ? 1 : 0) || a.freq - b.freq);
  if (same.length) { const row = el("div", "entry-same", el("span", "mute", t("same-word") + ": ")); same.forEach((x, i) => { const a = link(x); a.textContent = `${x.pos} · ${x.sk.slice(0, 2).join(", ")}`; row.append(i ? " · " : "", a); }); view.append(row); }
  if (lang === "zh" && dict.hanzi) charactersSection(e, view);
  // the morphology table
  const section = (title) => { const s = el("section", "entry-section", el("h3", "", t(title))); view.append(s); return s; };
  const forms = await formsOf(e);
  const blocks = (LAYOUTS[lang]?.[e.pos] ?? []).map((b) => table(b, forms, e)).filter(Boolean);
  if (lang === "de" && e.pos === "N") { const g = germanNoun(e); if (g) blocks.unshift(g); }
  if (blocks.length) { const s = section("forms-table"); for (const b of blocks) s.append(b); }
  // (the grammar line under the meanings: without the plural where the forms' table shows it)
  const det = details(e, { plural: !(blocks.length && e.pos === "N") });
  if (det.length) detRow.textContent = det.join(" · "); else detRow.remove();
  const comp = lang === "zh" ? null : compositionOf(e), heads = lang === "zh" ? [] : compoundsOf(e).sort((a, b) => a.freq - b.freq || a.rank - b.rank);
  if (comp || heads.length) {   // (its composition: hoch + Gebirge; the words it heads: Gebirge -> Hochgebirge, Vorgebirge)
    const s = section("composition");
    if (comp) s.append(el("div", "composition", typeof comp.front === "string" ? comp.front.toLowerCase() + "-" : link(comp.front), " + ", link(comp.head)));
    if (heads.length) { s.append(el("h4", "", tn("compounds", heads.length))); s.append(wordList(heads.slice(0, 60))); if (heads.length > 60) s.append(el("div", "mute", "…")); }
  }
  // the related words: synonyms of the concept, the family, the words sharing a component
  const syn = (dict.byConcept.get(`${e.pos}|${e.concept}`) ?? []).filter((x) => x !== e);
  const family = dict.entries.filter((x) => x !== e && x.root && x.root === e.root && !syn.includes(x));
  const comps = components(e, lang), mates = new Set();
  for (const c of comps) for (const x of dict.byPart.get(c) ?? []) if (x !== e) mates.add(x);
  for (const x of dict.byPart.get(e.word) ?? []) if (x !== e) mates.add(x);
  for (const c of comps) for (const x of spelled(c)) if (x !== e) mates.add(x);
  const st = stem(e, lang); if (st) for (const x of dict.byStem.get(st) ?? []) if (x !== e) mates.add(x);
  const sameRoot = [...mates].filter((x) => !syn.includes(x) && !family.includes(x) && !heads.includes(x) && x !== comp?.head && x !== comp?.front).sort((a, b) => a.rank - b.rank);
  const opp = (e.opposite ? e.opposite.split(" | ") : []).flatMap((k) => dict.byConcept.get(k.replace(" ", "|")) ?? []).sort((a, b) => a.freq - b.freq || a.rank - b.rank);   // (the opposite concepts' words, `POS id`: concepts/opposites.txt)
  // the generic concept this one is declared `of` in a context (the `generic` column: `POS id @ context`), and the other way
  const gen = e.generic ? e.generic.split(" @ ") : null, genWords = gen ? (dict.byConcept.get(gen[0].replace(" ", "|")) ?? []).filter((x) => x !== e) : [];
  const spec = (dict.bySpecific.get(`${e.pos}|${e.concept}`) ?? []).filter((x) => x !== e).sort((a, b) => a.freq - b.freq || a.rank - b.rank);
  const list = wordList;
  if (syn.length || opp.length || family.length || sameRoot.length || genWords.length || spec.length) {
    const s = section("related");
    if (syn.length) { s.append(el("h4", "", t("synonyms"))); s.append(list(syn)); }
    if (genWords.length) { s.append(el("h4", "", t("generic") + (gen[1] ? ` · ${gen[1]}` : ""))); s.append(list(genWords)); }   // (the generic: Abflug -> Abfahrt, said of flying)
    if (spec.length) { s.append(el("h4", "", t("in-context"))); s.append(list(spec, (x) => `${x.generic.split(" @ ")[1] ?? ""} · ${x.sk[0]}`)); }   // (Abfahrt -> Abflug (lietanie))
    if (opp.length) { s.append(el("h4", "", t("opposites"))); s.append(list(opp)); }
    if (family.length) { s.append(el("h4", "", t("family"))); s.append(list(family.sort((a, b) => a.order - b.order))); }
    if (sameRoot.length) { s.append(el("h4", "", t("same-root"))); s.append(list(sameRoot.slice(0, 40))); }
  }
  if (e.pos === "N") await categoriesSection(e, view, section);   // (world/categories.txt: what the concept is)
  // the translations: the concept's words in the other languages, loaded when asked
  const tr = section("translations");
  const btn = el("button", "", t("show-translations")); tr.append(btn);
  btn.onclick = async () => {
    btn.remove();
    for (const l of Object.keys(LANGS).filter((l) => LANGS[l].dict && l !== lang)) {
      const d = await loadLang(l), es = d.byConcept.get(`${e.pos}|${e.concept}`) ?? [];
      if (open !== e) return;
      const row = el("div", "translation", el("span", "translation-lang", LANGS[l].name + ": "));
      es.forEach((x, i) => { const a = el("a", "word-link", shown(x)); a.href = `#${l}/${encodeURIComponent(x.id)}`; a.onclick = (ev) => { ev.preventDefault(); useLang(l).then(() => openEntry(x)); }; row.append(i ? ", " : "", a); });
      if (!es.length) row.append("—");
      tr.append(row);
    }
  };
  // the example sentences (clicked: spoken)
  const ex = section("examples"); const wait = el("div", "mute", t("making")); ex.append(wait);
  const can = await practice.canSay(e).catch(() => false);
  const sents = can ? await practice.examples(e, 3, { alive: () => open === e }).catch(() => []) : [];
  if (open !== e) return;
  wait.remove();
  if (!sents.length) ex.append(el("div", "mute", "—"));
  for (const s of sents) { const d = el("div", "example", s.text); d.onclick = () => voice.say(s.ipa); ex.append(d); }
  if (BOOK_LANGS.includes(lang)) await booksSection(e, section);
}
// THE BOOKS' SENTENCES with the word (engine/books.js: the language's novels, searched for every form of it): three, three
// more on asking, each with its book; a click reads it aloud (each word's sound: the dictionary's, else the letter rules)
async function booksSection(e, section) {
  const s = section("from-books"), wait = el("div", "mute", "…"); s.append(wait);
  const forms = [e.word, ...(e.plural ?? "").split("/").filter((p) => p && p !== "-" && p !== "PL"), ...(e.forms ?? "").split(/[\/,]/).map((f) => f.trim()),
                 ...(await formsOf(e)).filter((f) => f.shape !== "split").map((f) => f.form)].filter((f) => typeof f === "string" && f);
  const [B] = await Promise.all([loadBooks(lang), formsIndex(dict, lang)]);
  if (open !== e) return;
  wait.remove();
  const d = dict, known = (w) => d.index.has(fold(w.replace(/’/g, "'"))), caseSensitive = lang === "de" && e.pos === "N";
  let skip = 0;
  const more = el("button", "", t("show-more")), count = el("div", "mute books-count");
  const show = () => {
    const r = findSentences(B, forms, { n: 3, skip, caseSensitive, known });
    if (!skip) count.textContent = r.total ? t("books-count", { n: r.total.toLocaleString() }) : "—";
    for (const x of r.list) {
      const row = el("div", "example book-example");
      let at = 0;
      for (const [a, b] of x.marks) { row.append(x.text.slice(at, a), el("mark", "", x.text.slice(a, b))); at = b; }
      row.append(x.text.slice(at), el("span", "mute book-title", ` — ${x.title}`));
      row.title = `${x.title} · ${x.author}`;
      row.onclick = () => sayText(x.text, d);
      more.before(row);
    }
    skip += r.list.length;
    if (!r.list.length || skip >= r.shown) more.remove();
  };
  more.onclick = show;
  s.append(count, more);
  show();
}
async function sayText(text, d) {
  d.ipaOf ??= await loadSounds(`${lang}/rules/sounds.txt`, new Map(d.entries.map((x) => [x.word, x])));
  const words = (text.match(/\p{L}[\p{L}\p{M}'’-]*/gu) ?? []).map((w) => {
    const hits = d.index.get(fold(w.replace(/’/g, "'"))) ?? [], h = hits.find((x) => fold(x.e.word) === fold(w)) ?? hits[0];
    return { w, ipa: h && fold(h.e.word) === fold(w) ? h.e.ipa : h?.ipa || d.ipaOf(w) || h?.e?.ipa || "" };
  });
  voice.say(phrase(words, voice.prosody));
}
async function formsOf(e) {
  paradigms[lang] ??= await loadParadigms(lang, { morph: dict.morph, nouns: dict.entries });
  try { return paradigms[lang].forms(e); } catch { return []; }
}

// ---- CHINESE TYPED AS PINYIN: the characters (and words) its last pinyin stands for, under the search, to put in its place
// -- hen3 offers 很, 狠 ...; ni3hao3 offers 你好 whole and 你, 尼 ... for its first syllable (the rest stays to choose next).
// The readings: the words of one character and zh/chars.txt, then the words of more (míngtiān: 明 míng, 天 tiān -- its
// pinyin cut in as many syllables as it has characters); the commonest first (the word's rank, then how many words have
// the character).
function hanziReadings(d) {
  if (d.readings) return d.readings;
  const used = new Map(), rank = new Map(), out = new Map();
  for (const e of d.entries) {
    for (const c of new Set(e.word)) used.set(c, (used.get(c) ?? 0) + 1);
    if ([...e.word].length === 1) rank.set(e.word, Math.min(rank.get(e.word) ?? Infinity, e.rank));
  }
  const add = (c, letters, tone) => {
    const list = out.get(letters) ?? out.set(letters, []).get(letters);
    if (!list.some((x) => x.c === c && x.tone === tone)) list.push({ c, tone, rank: rank.get(c) ?? Infinity, used: used.get(c) ?? 0 });
  };
  const addAll = (c, pinyin) => { for (const p of pinyin.split(/[ ,/]+/).filter(Boolean)) { const k = pinyinKey(p); add(c, k.letters, k.tones); } };
  for (const e of d.entries) if ([...e.word].length === 1 && e.pinyin) addAll(e.word, e.pinyin);
  for (const [c, rs] of d.charMeanings ?? []) if ([...c].length === 1) for (const r of rs) if (r.pinyin) addAll(c, r.pinyin);
  // (a word's pinyin: its letters, a tone at the letter it marks; cut by the syllables known, into one per character)
  const known = new Set(out.keys());
  for (const e of d.entries) {
    const chars = [...e.word];
    if (chars.length < 2 || !e.pinyin || !chars.every((c) => /\p{Script=Han}/u.test(c))) continue;
    let s = "", tones = [];
    for (const ch of e.pinyin.normalize("NFD")) { if (TONE_MARKS[ch]) tones[s.length - 1] = TONE_MARKS[ch]; else if (/[a-z]/i.test(ch)) s += ch.toLowerCase(); }
    const cut = (i, left) => {
      if (i === s.length) return left ? null : [];
      if (!left) return null;
      for (let n = Math.min(6, s.length - i); n > 0; n--) if (known.has(s.slice(i, i + n))) { const r = cut(i + n, left - 1); if (r) return [[i, n], ...r]; }
      return null;
    };
    const syl = cut(0, chars.length);
    if (syl) syl.forEach(([i, n], k) => add(chars[k], s.slice(i, i + n), tones.slice(i, i + n).find(Boolean) ?? ""));
  }
  for (const list of out.values()) list.sort((a, b) => a.rank - b.rank || b.used - a.used);
  return (d.readings = out);
}
// the pinyin at the end of the search, in syllables: { at (where it starts), syl: [{ letters, tone, len }] }, or null
function trailingPinyin(text, readings) {
  const m = text.match(/[a-zA-ZüÜvV:1-5']+$/);
  if (!m) return null;
  const s = m[0].toLowerCase().replace(/u:|v/g, "ü").replace(/ü/g, "u");   // (ü as the dictionary keys it: u)
  const parse = (i) => {   // (the longest syllables first, back off where the rest does not parse)
    if (i === s.length) return [];
    if (s[i] === "'") { const r = parse(i + 1); return r && r.length ? (r[0].len++, r) : null; }
    for (let n = Math.min(6, s.length - i); n > 0; n--) {
      const letters = s.slice(i, i + n);
      if (!readings.has(letters)) continue;
      const tone = /[1-5]/.test(s[i + n] ?? "") ? s[i + n] : "", len = n + tone.length, rest = parse(i + len);
      if (rest) return [{ letters, tone, len }, ...rest];
    }
    return null;
  };
  // (an apostrophe before a syllable belongs to it: its length counts it, so the syllables cover the text whole)
  const syl = parse(0);
  return syl && syl.length ? { at: text.length - m[0].length, syl } : null;
}
const toneFits = (typed, tone) => !typed || (typed === "5" ? !tone || tone === "5" : tone === typed);
function showHanziPick() {
  const box = $("hanzi-pick"); if (!box) return;
  box.replaceChildren(); box.hidden = true;
  if (lang !== "zh" || !dict) return;
  const text = $("search").value, readings = hanziReadings(dict), p = trailingPinyin(text, readings);
  if (!p) return;
  const put = (s, keep) => { const f = $("search"); f.value = text.slice(0, p.at) + s + keep; f.focus(); f.setSelectionRange(f.value.length, f.value.length); f.dispatchEvent(new Event("input")); };
  const chip = (c, title, onclick) => { const b = el("button", "hanzi-chip", c); b.title = title; b.onclick = onclick; return b; };
  // the words for the syllables together (two or more): their letters the same, their tones the ones typed
  if (p.syl.length > 1) {
    // (all toned: the word's tones those, a neutral one not marked; some: the ones typed among its tones, in their order)
    const letters = p.syl.map((x) => x.letters).join(""), toned = p.syl.every((x) => x.tone), tones = p.syl.map((x) => x.tone).join("").replace(/5/g, "");
    const among = (have) => { let i = 0; for (const c of have) if (c === tones[i]) i++; return i === tones.length; };
    const seen = new Set(), words = dict.entries
      .filter((e) => e.py?.letters === letters && [...e.word].length === p.syl.length && (toned ? e.py.tones === tones : among(e.py.tones)))
      .sort((a, b) => a.rank - b.rank).filter((e) => !seen.has(e.word) && seen.add(e.word)).slice(0, 12);
    for (const e of words) box.append(chip(e.word, `${e.pinyin ?? ""} · ${e.sk.slice(0, 2).join(", ")}`, () => put(e.word, "")));
    if (words.length) box.append(el("span", "hanzi-sep", "|"));
  }
  // the characters for the first syllable
  const first = p.syl[0], rest = text.slice(p.at).slice(first.len);
  const chars = readings.get(first.letters).filter((r) => toneFits(first.tone, r.tone));
  const seen = new Set();
  for (const r of chars) {
    if (seen.has(r.c)) continue; seen.add(r.c);
    if (seen.size > 48) break;
    const e = spelled(r.c)[0];
    box.append(chip(r.c, e ? `${e.pinyin ?? ""} · ${e.sk.slice(0, 2).join(", ")}` : charGloss(r.c), () => put(r.c, rest)));
  }
  box.hidden = !box.childElementCount;
}

async function useLang(l) {
  if (l === lang && dict) return;
  lang = l; keepLearn(l); chooseLearn(l);   // (an entry of another language opened: the header's flag and the other views follow)
  dict = await loadLang(l);
  if ($("mylist")) showListCount();
  voice.prosody = await loadProsody(LANGS[l].speech);
  const d = dict;
  formsIndex(d, l).then(async () => { paradigms[l] ??= d.pd; d.derive ??= (await loadDerivations(l)).derive; if (lang === l) showResults(); });   // (the forms -> words index, in the background: dem finds der; the derivations: roughly finds rough)
  $("search").lang = l;
  $("stats").hidden = l !== "de"; $("parts").hidden = l !== "zh";
  showHanziPick();
  showTopics();
  if (compare) showCompareLangs();
  showResults();
}
function fromHash() {
  const m = location.hash.match(/^#(\w+)\/(.*)$/);
  if (!m || !LANGS[m[1]]?.dict || !m[2]) return null;
  return { lang: m[1], id: decodeURIComponent(m[2]) };
}

export async function start() {
  const pair = keptPair();
  native = pair.other; await loadLabels();
  // (the pictures come in their own time -- the words are looked up without them; then the list and an entry open again)
  loadPictures().then(() => { if (!dict) return; if (open) openEntry(open, { push: false }); else showResults(); });
  // the header's flag: this language's words -- an entry open closes to the list (the address #de only when the dictionary is the view shown)
  onLearn((code) => { if (code === lang) return; useLang(code).then(() => { if (open || !$("entry").hidden) { if (document.body.dataset.view === "dictionary") history.pushState(null, "", "#" + code); showList(); } }); });
  try { topic = localStorage.getItem(TOPIC_KEY) ?? ""; } catch { topic = ""; }
  try { const f = JSON.parse(localStorage.getItem(FREQ_KEY) ?? "null"); if (Array.isArray(f) && f.length) freqs = new Set(f.map(Number).filter((n) => n >= 1 && n <= 3)); } catch { /* (none kept) */ }
  if (!freqs.size) freqs = new Set([1, 2, 3]);
  for (const box of document.querySelectorAll("#freq input")) box.onchange = () => chooseFreq(box);
  showFreqs();
  $("topic").onchange = () => chooseTopic($("topic").value);
  $("section").onchange = () => chooseTopic($("section").value);
  const h = fromHash();
  await useLang(h?.lang ?? learning());
  $("search").oninput = () => { query = $("search").value; showHanziPick(); if (open) { history.pushState(null, "", "#" + lang); showList(); } else showResults(); };
  $("search").onkeydown = (ev) => { if (ev.key === "Enter") { const first = lookup(query)[0]; if (first) openEntry(first); } };   // (Enter opens the first match)
  $("search").focus();
  $("listen").onclick = listen;
  try { rootsOnly = localStorage.getItem(ROOTS_KEY) !== "0"; } catch { rootsOnly = true; }
  $("stats").onclick = () => { stats = !stats; $("stats").classList.toggle("chosen", stats); showResults(); };
  const views = () => { $("byrank").classList.toggle("chosen", byRank); $("mylist").classList.toggle("chosen", listView); if (open) { history.pushState(null, "", "#" + lang); showList(); } else showResults(); };
  const noScenes = () => { scenesView = false; $("scenes").classList.remove("chosen"); };
  $("byrank").onclick = () => { byRank = !byRank; listView = false; noScenes(); views(); };
  $("mylist").onclick = () => { listView = !listView; byRank = false; noScenes(); views(); };
  try { const c = JSON.parse(localStorage.getItem(COMPARE_KEY) ?? "null"); if (Array.isArray(c)) compareLangs = new Set(c); } catch { /* (none kept) */ }
  $("compare").onclick = () => { compare = !compare; $("compare").classList.toggle("chosen", compare); showCompareLangs(); views(); };
  try { scenesView = localStorage.getItem(SCENES_KEY) === "1"; } catch { scenesView = false; }
  $("scenes").classList.toggle("chosen", scenesView);
  $("scenes").onclick = () => {
    scenesView = !scenesView; $("scenes").classList.toggle("chosen", scenesView); byRank = false; listView = false;
    try { localStorage.setItem(SCENES_KEY, scenesView ? "1" : "0"); } catch { /* (storage blocked) */ }
    views();
  };
  showListCount();
  $("parts").onclick = () => showComponent("");   // (the index of components by strokes)
  $("print").onclick = () => { closePops(); printList(); };   // (in the ☰ menu)
  const openHash = () => {
    const hh = fromHash(); if (!hh) { if (open || !$("entry").hidden) showList(); return; }
    useLang(hh.lang).then(() => {
      const cm = hh.id.match(/^comp\/(.*)$/);
      if (cm) { if (dict.hanzi) showComponent(cm[1], { push: false }); return; }
      const cat = hh.id.match(/^cat\/(.*)$/);
      if (cat) { showCategory(cat[1], { push: false }); return; }
      const e = byId(hh.id); if (e) openEntry(e, { push: false });
    });
  };
  window.addEventListener("hashchange", openHash);
  if (h) openHash();
}
