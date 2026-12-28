// The instant half of the home search: the ~3,700-book list the page already
// has, searched on every keystroke. Moved out of Index.tsx on 2026-12-28 so the
// replayed reader sessions can run against it.
import { tokenOverlap } from "./token-overlap";
import { isLikelyTypoOf } from "./typo-match";
import { normalizeForSearch } from "./utils";

export type IndexedBook = { title: string; author: string; popularity: number; normTitle: string; normAuthor: string; normHaystack: string };

const letters = (s: string) => s.replace(/[^\p{L}\p{N}]/gu, ""); // "handmaids" = "handmaid's"

export function indexBook(b: { title: string; author?: string; popularity?: number; normTitle?: string; normAuthor?: string }): IndexedBook {
  const normTitle = b.normTitle ?? normalizeForSearch(b.title);
  const normAuthor = b.normAuthor ?? normalizeForSearch(b.author ?? "");
  return { title: b.title, author: b.author ?? "", popularity: b.popularity ?? 0, normTitle, normAuthor, normHaystack: `${normTitle} ${normAuthor}` };
}

export function searchLocal(idx: IndexedBook[], q: string, limit = 8) {
  const norm = normalizeForSearch(q);
  if (!norm || idx.length === 0) return [];
  const scored: Array<{ b: IndexedBook; score: number }> = [];
  const qTokens = norm.split(" ").filter((t) => t.length >= 2);
  for (const b of idx) {
    const { normTitle: t, normAuthor: a, normHaystack: h } = b;
    let score = 0;
    // Tier 1: exact / prefix / substring (accent-insensitive)
    if (t === norm || a === norm) score = 1000;
    else if (t.startsWith(norm)) score = 700;
    else if (a.startsWith(norm)) score = 600;
    else if (t.split(" ").some((w) => w.startsWith(norm))) score = 450;
    else if (a.split(" ").some((w) => w.startsWith(norm))) score = 400;
    else if (h.includes(norm)) score = 200;
    else if (qTokens.length >= 2) {
      // Tier 2: shared words, so "love at the time" finds "love in the time".
      const overlap = tokenOverlap(qTokens, h);
      if (overlap >= 0.6) score = Math.round(overlap * 180); // max ~180, below all Tier-1 scores
      // A title that is the query give or take a typo beats one that only
      // shares its small words ("the midnigt library", "The Body in the Library").
      if (overlap >= 0.5 && (letters(t) === letters(norm) || isLikelyTypoOf(q, b.title))) score = 650;
    }
    if (score > 0) scored.push({ b, score: score + b.popularity * 0.3 });
  }
  scored.sort((x, y) => y.score - x.score);
  return scored.slice(0, limit).map(({ b }) => ({ key: `local|${b.title}|${b.author}`, title: b.title, author: b.author || "Unknown", cached: true }));
}

/** Local matches first, unless the catalogue has the exact title and they don't ("butter"). */
export function mergeSuggestions<T extends { title: string; author: string }>(q: string, local: T[], network: T[], limit = 8): T[] {
  const id = (r: T) => `${r.title.toLowerCase()}|${r.author.toLowerCase()}`;
  const seen = new Set(local.map(id));
  const merged = [...local];
  for (const r of network) {
    if (seen.has(id(r))) continue;
    seen.add(id(r));
    merged.push(r);
  }
  const bare = (s: string) => normalizeForSearch(s.replace(/[^\p{L}\p{N}\p{M}'’ ]/gu, " "));
  const norm = bare(q);
  const exact = (r: T) => !!norm && (bare(r.title) === norm || bare(r.author) === norm);
  return [...merged.filter(exact), ...merged.filter((r) => !exact(r))].slice(0, limit);
}

/** A pasted ISBN. If no catalogue knows it, there is no title to map. */
export function isIsbn(q: string): boolean {
  return /^(?:97[89])?\d{9}[\dXx]$/.test(q.replace(/[\s-]/g, ""));
}
