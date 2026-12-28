// Open Library search requests, shared so they can be tested without the server.
//
// 2026-12-28 (beta feedback: "15-20 searches to find 3 books"): 28 of that
// reader's 51 lookups hit our 3 s limit, and 24 of those showed "not found" for
// books Open Library has (Battle Royale, Resto qui, The Stolen Bicycle...).
// Asking for `editions` is what makes the request slow. Measured that evening
// from a cloud workspace: 40 rows with editions, 0 of 12 answers inside 3 s;
// 10 rows without, 12 of 24. So the first request leaves editions out, and
// they are asked for only when the light answer has nothing usable.
export const OL_FIELDS_LIGHT =
  "key,title,author_name,author_alternative_name,first_publish_year,edition_count,ratings_count,ia_count,language";
export const OL_FIELDS_EDITIONS = `${OL_FIELDS_LIGHT},editions,editions.title,editions.language`;
export const OL_LIMIT = 10;

export function olSearchUrl(param: "q" | "author", value: string, editions = false): string {
  const fields = editions ? OL_FIELDS_EDITIONS : OL_FIELDS_LIGHT;
  return `https://openlibrary.org/search.json?${param}=${encodeURIComponent(value)}&limit=${OL_LIMIT}&fields=${fields}`;
}

const norm = (s: string) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/**
 * True when Open Library found works but none shows the reader's words in its
 * own title or author: the match was on a translated edition ("Before the
 * Coffee Gets Cold" is filed under its Japanese title), so the edition titles
 * are worth a second request.
 */
export function needsEditionTitles(query: string, docs: { title?: string; author_name?: string[] }[]): boolean {
  if (docs.length === 0) return false;
  const words = norm(query).split(" ").filter((w) => w.length >= 3);
  if (words.length === 0) return false;
  return !docs.some((d) => {
    const hay = norm(`${d.title ?? ""} ${(d.author_name ?? []).join(" ")}`);
    return words.filter((w) => hay.includes(w)).length / words.length >= 0.6;
  });
}
