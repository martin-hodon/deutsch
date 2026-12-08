// THE BOOKS (2026-12-06): example sentences from public-domain novels -- LANG/books/STEM.txt, a plain text file a book
// (tools/books.py: one sentence a line, opened by "#<TAB>title<TAB>author"; LANG/books/list.txt names them), all of a
// language's loaded the first time a word asks, joined into one text and kept.
// No index: a word's sentences are found by one search of the whole text for any of its forms (a regular expression,
// whole words; a German noun by its capital) -- some 10-60 ms over a language's 3-10 MB. Of the sentences found the
// best few are shown: of a readable length, their words mostly the dictionary's (no dialect, no page of names), the
// books taken in turn.
export const BOOK_LANGS = ["de", "en", "es", "fr", "it", "ru"];   // (the languages with LANG/books/)
const loaded = {};

// a language's books: { text, books: [{ at, title, author }] } -- null where it has none
export function loadBooks(lang) {
  return (loaded[lang] ??= (async () => {
    const r = await fetch(`${lang}/books/list.txt`);
    if (!r.ok) return null;
    const stems = (await r.text()).split("\n").filter(Boolean);
    const parts = await Promise.all(stems.map(async (stem) => {
      const b = await fetch(`${lang}/books/${stem}.txt`);
      return b.ok ? b.text() : "";   // (a book missing: the others still)
    }));
    const text = parts.map((p) => (p && !p.endsWith("\n") ? p + "\n" : p)).join("");
    const books = [...text.matchAll(/^#\t([^\t\n]*)\t([^\n]*)$/gm)].map((m) => ({ at: m.index, title: m[1], author: m[2] }));
    return { text, books };
  })().catch(() => null));
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const words = (s) => s.match(/\p{L}[\p{L}\p{M}'’-]*/gu) ?? [];

// the sentences with any of `forms`: [{ text, title, author, marks: [[from, to]] }], the best `n` after the first `skip`,
// and `total`, how many sentences have the word. caseSensitive: a German noun (Essen, not essen). known(word): whether
// the dictionary knows a word -- a sentence whose words it mostly does not know is left out.
export function findSentences(B, forms, { n = 3, skip = 0, caseSensitive = false, known = () => true } = {}) {
  const fs = [...new Set(forms.filter((f) => f && /\p{L}/u.test(f)))].sort((a, b) => b.length - a.length);
  if (!B || !fs.length) return { list: [], total: 0 };
  const re = new RegExp(`(?<![\\p{L}\\p{M}])(?:${fs.map(escape).join("|")})(?![\\p{L}\\p{M}])`, caseSensitive ? "gu" : "giu");
  const { text, books } = B, starts = [];
  let last = -1;
  for (const m of text.matchAll(re)) {
    const s = text.lastIndexOf("\n", m.index) + 1;
    if (s !== last && !text.startsWith("#\t", s)) { starts.push(s); last = s; }
  }
  // (a common word is in tens of thousands: an even sample of them judged)
  const step = Math.max(1, Math.floor(starts.length / 800)), judged = [], seen = new Set();
  for (let k = 0; k < starts.length; k += step) {
    const s = starts[k], e = text.indexOf("\n", s), line = text.slice(s, e < 0 ? undefined : e), ws = words(line);
    if (ws.length < 4 || ws.length > 28 || seen.has(line)) continue;
    seen.add(line);   // (a sentence a book says twice: once)
    const share = ws.filter((w, i) => known(w) || (i && /^\p{Lu}/u.test(w))).length / ws.length;   // (a name inside: no fault)
    if (share < .8) continue;
    const len = ws.length, fit = len >= 6 && len <= 16 ? 0 : len < 6 ? 6 - len : (len - 16) / 2;
    let b = 0, lo = 0, hi = books.length - 1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (books[mid].at <= s) { b = mid; lo = mid + 1; } else hi = mid - 1; }
    judged.push({ line, book: b, score: fit + (1 - share) * 10 + (/^[—–-]/.test(line) ? .5 : 0) });
  }
  // the best first, the books in turn (each book's best, then each book's second ...)
  const byBook = new Map();
  for (const j of judged.sort((a, b) => a.score - b.score)) (byBook.get(j.book) ?? byBook.set(j.book, []).get(j.book)).push(j);
  const order = [], queues = [...byBook.values()].sort((a, b) => a[0].score - b[0].score);
  for (let r = 0; order.length < judged.length; r++) for (const q of queues) if (q[r]) order.push(q[r]);
  const one = new RegExp(re.source, re.flags);
  const list = order.slice(skip, skip + n).map((j) => ({
    text: j.line, title: books[j.book]?.title ?? "", author: books[j.book]?.author ?? "",
    marks: [...j.line.matchAll(one)].map((m) => [m.index, m.index + m[0].length]),
  }));
  return { list, total: starts.length, shown: order.length };
}
