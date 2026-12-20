import { normalizeForSearch } from "@/lib/utils";

/**
 * "Did you mean" for the search box (UX review 2026-12-20). Pressing Enter
 * used to send the raw text even when the first suggestion was the obvious
 * intended book, so "Pride and Prejudise" paid for (and waited ~1 min for) a
 * brand-new analysis of a typo.
 *
 * Returns true when `suggested` is the same title as `typed` give or take a
 * few typos: normalised edit-distance similarity >= 0.85, compared on the
 * title part only (anything after " by " is the author hint). It must also
 * differ, since an exact match needs no correction.
 */
export function isLikelyTypoOf(typed: string, suggested: string): boolean {
  const a = normalizeForSearch(typed.split(/\s+by\s+/i)[0] ?? "").replace(/[^\p{L}\p{N} ]/gu, "");
  const b = normalizeForSearch(suggested).replace(/[^\p{L}\p{N} ]/gu, "");
  if (!a || !b || a === b) return false;
  if (Math.min(a.length, b.length) < 4) return false;
  const d = levenshtein(a, b);
  return 1 - d / Math.max(a.length, b.length) >= 0.85;
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}
