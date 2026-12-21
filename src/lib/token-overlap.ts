/**
 * Share of the query's words found in a title + author string, 0-1. An exact
 * word counts 1, a prefix either way counts 0.6 ("love at the time" still
 * finds "love in the time").
 *
 * 2026-12-21: books saved without an author leave a trailing space in the
 * haystack, so splitting it produced an empty word. Every query word "starts
 * with" an empty word, which gave those books 0.6 for ANY search of two words
 * or more: "fourth wing" suggested The Dhammapada and Emily Dickinson.
 */
export function tokenOverlap(queryTokens: string[], haystack: string): number {
  if (queryTokens.length === 0) return 0;
  const words = haystack.split(" ").filter(Boolean);
  const exact = new Set(words);
  let matched = 0;
  for (const q of queryTokens) {
    if (exact.has(q)) matched++;
    else if (words.some((w) => w.startsWith(q) || q.startsWith(w))) matched += 0.6;
  }
  return matched / queryTokens.length;
}
