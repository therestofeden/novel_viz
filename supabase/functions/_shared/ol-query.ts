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

/** Curly apostrophes and quotes, which phone keyboards type by default, as plain ones. */
export function plainQuotes(s: string): string {
  return s.replace(/[\u2018\u2019\u201B\u02BC\u02BB\u00B4`]/g, "'").replace(/[\u201C\u201D\u201E]/g, '"');
}

/**
 * The reader's words without characters Open Library's search reads as
 * operators. "Marco Balzano - Resto qui" meant "Marco Balzano, but NOT
 * Resto"; hyphens and apostrophes inside a word are kept.
 */
export function plainQuery(q: string): string {
  return plainQuotes(q).replace(/(^|\s)[-–—+&|!.,]+(?=\s|$)/g, " ").replace(/[+!(){}[\]^"~*?:;\\/|]/g, " ")
    .replace(/\s+/g, " ").trim();
}

/** Open Library answers 422 to anything shorter; that is not an outage. */
export function tooShortForCatalogue(q: string): boolean {
  return q.replace(/[^\p{L}\p{N}]/gu, "").length < 3;
}

/**
 * One simpler search to try when the reader's exact words found nothing:
 * without "di"/"by" before the author ("resto qui di marco balzano"), else
 * without the subtitle ("Armi, acciaio e malattie. Breve storia…").
 */
export function simplerQuery(q: string): string | null {
  const plain = plainQuery(q);
  const by = plain.match(/^(.{3,}?)\s(?:di|by|de|von)\s((?:\S+\s?){1,3})$/i);
  const head = plainQuery(plainQuotes(q).split(/[:;(–—]|\.\s/)[0] ?? "");
  const pick = head.length >= 4 && head.length < plain.length ? head : by ? `${by[1]} ${by[2]}`.trim() : null;
  return pick && pick.toLowerCase() !== plain.toLowerCase() ? pick : null;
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
  const nq = norm(query);
  return !docs.some((d) => {
    // The reader pasted the subtitle too: "Chip War: The Fight for…" is "Chip War".
    const t = norm(d.title ?? "");
    if (t.length >= 4 && nq.startsWith(`${t} `)) return true;
    const hay = norm(`${d.title ?? ""} ${(d.author_name ?? []).join(" ")}`);
    return words.filter((w) => hay.includes(w)).length / words.length >= 0.6;
  });
}
