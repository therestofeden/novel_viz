// search-books — popularity-ranked, Latinized book search (see prior revisions'
// inline comments in project history for the full changelog; this pass adds
// 2026-07-13 fixes reported directly by Stefano: author-vs-about-author
// ranking, covering single-word surnames and multi-word full names, plus a
// guard against author===title data artifacts falsely triggering the match.)
//
// 2026-07-17 (reported by Stefano: "homer" / "the odissey" never surface
// The Odyssey):
//   (1) Canonical author aliases — OL returns classical authors under their
//       native-script primary name (Homer => "Όμηρος") and the old code took
//       the FIRST Latin alternative, whose ordering varies per work doc. So
//       The Iliad resolved to "Homer" (ranked fine) while The Odyssey
//       resolved to "Homère."/"Homerus" (scored ~nothing for query "homer"
//       and sank below Homer Hickam titles). Now: prefer the Latin alias that
//       matches the query, else the shortest clean Latin alias (the canonical
//       English form in practice).
//   (2) Typo tolerance in scoring — bounded-edit-distance similarity
//       ("odissey" ≈ "odyssey", "hoer" ≈ "homer") earns proportional score,
//       only when there's no literal containment hit, so junk that literally
//       contains a misspelling can't outrank the real work the user meant.
//   (3) Fuzzy escalation — the pre-existing OL fuzzy retry only fired when
//       NOTHING displayable came back, but misspellings get buried under
//       literal junk matches (comics, product names) that DO come back. If no
//       candidate looks like a confident hit, do one bounded fuzzy OL pass
//       and merge before ranking.
//   (4) Canon injection — external APIs cannot spell-correct to canonical
//       works (OL fuzzy returns junk for "odissey", Google Books returns
//       nothing), so the query is fuzzy-matched against our own canon
//       (canon_books table via search_canon RPC: every analyzed book + a
//       marquee-classics tier) in parallel with the external fetches, and
//       the intended work is injected as a first-class candidate. A
//       fuzzy-only canon hit (no literal containment, e.g. "hoer"->"Homer")
//       gets a much larger bonus than a literal one, because a short query
//       can ALSO be a real, if obscure, literal match for an unrelated
//       author (found live: real OL authors surnamed "Hoer" outscored a
//       too-timid canon bonus) — the canonical work must still win. The
//       token-fuzzy-match floor is 6 chars, not 4 (also found live): short
//       common words collide easily in 1-edit-distance space ("home" is one
//       deletion from "homer"), so querying "homer" was fuzzy-matching the
//       unrelated novel "Home Fire" via its title token "home".
//   (5) Compound "Author - Title" queries — found live: Stefano's exact
//       phrase "Homer - The odissey" still returned nothing. Confirmed Open
//       Library's own full-text search returns ZERO results for a literal
//       "X - Y" query (doesn't parse the dash), and testing the whole
//       combined string against a canon row's (much shorter) title/author
//       never matched either. Now splits the query on common separators
//       (-, :, ,, /, &, " by ") and tests each segment independently against
//       canon rows, so "homer" and "the odissey" each get their own shot.
//
// 2026-07-22 (found via live probing, not a user report): "grate gatsby"
// (typo, no leading "the") returned zero relevant results despite
// canon_books already containing "The Great Gatsby" and search_canon's own
// trigram similarity correctly finding it (sim=0.58). Root cause: a dropped
// leading article shifts whole-string length enough to trip bestFuzzySim's
// length-gate, so this file's own canon re-verification (and the general
// OL/GB fuzzy-credit path) silently discarded a real match. Fixed by also
// comparing with a leading article stripped from either side — see
// bestFuzzySim/stripLeadingArticle below. Verified against the full prior
// regression suite (homer/hoer/odissey/crime and punishment/war and
// peace/dune/ulysses/emma) plus 3 negative controls, zero regressions,
// before shipping — see project memory for the verification harness.
//
// 2026-07-24 (Stefano: "search still seems a bit broken" — checked logs,
// found nothing erroring, so re-ran the full regression sweep and found 3
// live problems the prior fixes didn't cover):
//   (6) Single generic-word queries that are only PART of a canonical title
//       ("odyssey" alone, "iliad" alone — no "the") barely beat OL/GB junk
//       whose data-quality-mangled author field happens to contain that same
//       word ("Homer Odyssey", "Iliad Doggrel" — clearly a title/author
//       tagging artifact upstream, not a real distinct author), because
//       those junk rows get isAuthorTokenMatch's full lexicalScore credit
//       (340) while the canon-injected literal hit only scored a mid-string
//       title-word match (~180) + the old CANON_BONUS (150) — not enough to
//       reliably win. Canon rows are curated ground truth; once the
//       injection loop's own re-verification confirms a literal hit, that
//       candidate should dominate ordinary noise, not just barely compete.
//       Raised CANON_BONUS 150 -> 450 (previously only fuzzy-only hits got
//       real separation via CANON_FUZZY_ONLY_BONUS; literal hits need it
//       too, since "part of a multi-word title" is a legitimately weaker
//       lexicalScore shape than "whole title" or "whole author").
//   (7) pickDisplayTitle's altTitle/ownTitle tie-break used raw lexicalScore
//       against the query, which back fires specifically for author-only
//       queries: an edition title like "The Odyssey of Homer" or "Homer's
//       Odyssey" scores BETTER than the clean own-title "The Odyssey" only
//       because it happens to also contain the author's name — so searching
//       "homer" picked the wordier cataloging-variant title over the
//       canonical short one, pushing the canon-injected clean entry further
//       down and creating near-duplicate entries. Fixed: when one title is
//       literally the other with extra wrapper text (either is a substring
//       of the other — the "X" vs "X of AUTHOR"/"AUTHOR's X" cataloging
//       pattern), always prefer the shorter/cleaner form outright, instead
//       of running the query-lexical tie-break at all. Only activates when
//       one title actually contains the other, so it can't change any pair
//       of genuinely different titles (e.g. a real alternate/translated
//       title) that was already comparing correctly.
//   (8) Author display casing — OL frequently stores classical-author names
//       as literal ALL-CAPS ("HOMER"), which rendered verbatim in the UI.
//       Added normalizeAuthorCasing(): title-cases a name ONLY when it's
//       genuinely all-uppercase, leaving normal mixed-case names (including
//       initials like "J. R. R. Tolkien") untouched.
// Verified against the full regression suite (homer, hoer, the odissey,
// odissey, the odyssey, odyssey, iliad, dune, tolstoy, garcia marquez,
// emma, ulysses, virgil, dante, sophocles, "shakespeare - hamlet",
// "tolkien: the hobbit", "grate gatsby") before shipping.
//
// 2026-07-28: buildCorsHeaders is INLINED below (was `import { buildCorsHeaders }
// from "../_shared/cors.ts"`) — a same-day redeploy via the Supabase MCP
// deploy_edge_function tool couldn't resolve the relative _shared import
// (module-not-found at bundle time; the multi-file `files` payload's directory
// layout didn't match what the bundler expected, and burning more turns on the
// exact naming convention wasn't worth the prod-risk given this function was
// mid-fix). Keep this copy in sync with _shared/cors.ts by hand if that file
// changes — a future session that figures out the correct multi-file
// deploy_edge_function layout should restore the real import and delete this
// inlined copy.
//
// 2026-08-05 daily backend audit: found the canon_books search_canon RPC call
// (see canonPromise below) was the one upstream call in this pipeline with NO
// timeout, despite every other stage (OL primary+fanout+fuzzy, GB) having been
// explicitly bounded across the 2026-07-25/29/30 perf passes. Since it's raced
// via the same Promise.allSettled, an unbounded canon lookup silently set an
// unbounded floor under all that prior tuning. Added a 1000ms timeout that
// degrades to an empty canon list, same shape as a genuine RPC failure.
import { createClient } from "jsr:@supabase/supabase-js@2";
import { getClientIp } from "../_shared/client-ip.ts";
import { hashCacheKey } from "../_shared/cache-key.ts";
import { PayloadTooLargeError } from "../_shared/body-limit.ts";
import { errorForLog, readSearchInput, type SearchInput } from "../_shared/search-request.ts";
import { needsEditionTitles, olSearchUrl, plainQuery, plainQuotes, simplerQuery, tooShortForCatalogue } from "../_shared/ol-query.ts";

const ALLOWED_ORIGINS = new Set([
  // Confirmed by Stefano (2026-07-09) as the actual live production origin.
  "https://novel-viz.vercel.app",
  "https://novelviz.app",
  "https://www.novelviz.app",
  // Capacitor (iOS/Android) native WebView origins — appId com.novelviz.app.
  "capacitor://localhost",
  "ionic://localhost",
  "http://localhost", // some Capacitor Android configurations report this exact origin
  // Local dev (Vite default + common alternates).
  "http://localhost:5173",
  "http://localhost:8080",
  "http://localhost:3000",
]);
const VERCEL_PREVIEW_RE = /^https:\/\/novel-viz-[a-z0-9-]+\.vercel\.app$/;
const BASE_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Max-Age": "7200", // see _shared/cors.ts
  "Vary": "Origin",
};
function buildCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  if (origin && (ALLOWED_ORIGINS.has(origin) || VERCEL_PREVIEW_RE.test(origin))) {
    return { ...BASE_HEADERS, "Access-Control-Allow-Origin": origin };
  }
  if (origin) {
    console.warn(JSON.stringify({ cors: "origin_not_allowlisted", origin }));
  }
  return { ...BASE_HEADERS };
}

const CYRILLIC_MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z",
  и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
  с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch",
  ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  і: "i", ї: "yi", є: "ye", ґ: "g",
};

const GREEK_MAP: Record<string, string> = {
  α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th",
  ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p",
  ρ: "r", σ: "s", ς: "s", τ: "t", υ: "y", φ: "f", χ: "ch", ψ: "ps", ω: "o",
};

function transliterate(s: string): string {
  let out = "";
  for (const ch of s) {
    const lower = ch.toLowerCase();
    const isUpper = ch !== lower;
    const mapped = CYRILLIC_MAP[lower] ?? GREEK_MAP[lower] ?? null;
    if (mapped !== null) {
      out += isUpper && mapped.length > 0
        ? mapped[0].toUpperCase() + mapped.slice(1)
        : mapped;
    } else {
      out += ch;
    }
  }
  return out;
}

// 2026-12-28: typographic punctuation and combining accents count as Latin. The
// curly apostrophe alone hid every catalogue title that uses one, such as
// "L\u2019\u00e9tranger" by Camus, Open Library's own first hit.
function isLatin(s: string): boolean {
  return !!s && !/[^\u0000-\u024F\u0300-\u036F\u1E00-\u1EFF\u02B0-\u02FF\u2000-\u206F\u20A0-\u20CF\u2100-\u214F]/.test(s);
}

// 2026-07-24: OL frequently stores classical/old-catalog author names in
// literal ALL-CAPS ("HOMER", "SOPHOCLES"). Only touches strings that are
// genuinely all-uppercase (so normal names, and initials like "J. R. R.
// Tolkien", pass through untouched) — title-cases each word, leaving short
// connective words as-is isn't needed here since author names don't carry
// "of"/"the" the way titles do.
function normalizeAuthorCasing(name: string): string {
  if (!name) return name;
  const letters = name.replace(/[^A-Za-z]/g, "");
  if (letters.length < 2) return name;
  if (name !== name.toUpperCase() || name === name.toLowerCase()) return name;
  return name.replace(/[A-Za-z]+/g, (word) =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  );
}

// 2026-07-17: query-aware, canonical-leaning alias selection (see header).
// Primary Latin name always wins (don't second-guess real names). Otherwise,
// among the Latin alternatives: prefer an exact query match, then a
// whole-token query match, then a query prefix, then the shortest clean
// alias — which for classical authors is the canonical English form
// ("Homer" over "Homère."/"Homerus"), and also makes the same author resolve
// to ONE spelling across all their works, so dedup and the author-set boost
// see them as the same person.
function pickLatinAuthor(primary: string | undefined, alts: string[] | undefined, query = ""): string {
  if (primary && isLatin(primary)) return normalizeAuthorCasing(primary);
  const latinAlts = (alts ?? []).filter((a) => a && isLatin(a) && a.trim().length >= 3);
  if (latinAlts.length > 0) {
    const qn = normalizeForSearch(query);
    if (qn.length >= 3) {
      const exact = latinAlts.find((a) => normalizeForSearch(a) === qn);
      if (exact) return normalizeAuthorCasing(exact);
      const token = latinAlts.find((a) =>
        normalizeForSearch(a).split(" ").filter(Boolean).includes(qn)
      );
      if (token) return normalizeAuthorCasing(token);
      const prefix = latinAlts.find((a) => normalizeForSearch(a).startsWith(qn));
      if (prefix) return normalizeAuthorCasing(prefix);
    }
    return normalizeAuthorCasing(latinAlts.reduce(
      (best, a) => (a.trim().length < best.trim().length ? a : best),
      latinAlts[0],
    ));
  }
  if (primary) return normalizeAuthorCasing(transliterate(primary));
  return "Unknown";
}

function pickDisplayTitle(query: string, d: { title?: string; editions?: { docs?: OLEditionDoc[] } }): string | null {
  // Someone typing Chinese, Japanese or Russian wants the title in that script.
  if (!isLatin(query)) return d.title ?? d.editions?.docs?.[0]?.title ?? null;
  const ownTitle = d.title && isLatin(d.title) ? d.title : null;
  const editionTitle = d.editions?.docs?.[0]?.title;
  const altTitle = editionTitle && isLatin(editionTitle) ? editionTitle : null;
  if (!ownTitle) return altTitle;
  if (!altTitle || altTitle === ownTitle) return ownTitle;
  // 2026-07-24: old-catalog editions are frequently titled as a wrapped
  // variant of the real title — "X" vs "X of AUTHOR" / "AUTHOR's X" (e.g.
  // "The Odyssey" vs "The Odyssey of Homer"). Using raw lexicalScore here
  // backfired for author-only queries: the wordier variant scores HIGHER
  // purely because it also contains the author's name, so "homer" preferred
  // "The Odyssey of Homer" over the clean "The Odyssey". When one title is
  // literally the other plus extra wrapper text, always prefer the
  // shorter/cleaner one — this can't affect genuinely different titles
  // (e.g. a real alternate translation title), since neither contains the
  // other as a substring in that case, and the lexical tie-break below still
  // runs for those.
  const ownNorm = normalizeForSearch(ownTitle);
  const altNorm = normalizeForSearch(altTitle);
  if (altNorm.includes(ownNorm) && altNorm.length > ownNorm.length) return ownTitle;
  if (ownNorm.includes(altNorm) && ownNorm.length > altNorm.length) return altTitle;
  return lexicalScore(query, altTitle, "") > lexicalScore(query, ownTitle, "") ? altTitle : ownTitle;
}

const CACHE_VERSION = "v3";
function buildAnalysisCacheKey(title: string, author: string): string {
  const t = title.trim().toLowerCase().replace(/\s+/g, " ");
  const a = (author ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  return `${CACHE_VERSION}|${t}||${a}`;
}

function buildSearchCacheKey(q: string): string {
  return q.trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizeForSearch(s: string): string {
  return plainQuotes(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

// 2026-08-24: comparison-only helper for the canon literal-hit gate below —
// NOT folded into normalizeForSearch itself, because qNorm's own "Author -
// Title" splitter (qSegments, near the canon-injection loop) depends on
// hyphens/colons surviving normalizeForSearch untouched. Strips a small set
// of punctuation that shows up in real canon titles (colons before a
// subtitle, trailing question marks, etc. — e.g. "QED: The Strange Theory
// of Light and Matter", "What Is Life?") but which a plain-typed search
// query essentially never includes, plus any standalone "the/a/an" token
// anywhere in the string (not just a leading one — tNormNoArticle above
// only strips a LEADING article). Used only to widen the literal-hit
// comparison in the canon-injection loop; scoring/dedup keys elsewhere
// still use the untouched normalizeForSearch output.
function canonForm(s: string): string {
  return s
    .toLowerCase()
    // 2026-08-24 round 63 follow-up: originally only stripped a small
    // hand-picked punctuation set, which missed the period in abbreviations
    // like "St." (e.g. Keats's "...The Eve of St. Agnes..." vs. a plainly
    // typed "st agnes") — found live verifying this exact canon row.
    // Broadened to strip ANY non-alphanumeric character, which is safe
    // specifically because canonForm is scoped to this comparison-only
    // gate and never touches qNorm/qSegments (the "Author - Title" hyphen
    // splitter above depends on the raw, un-canonForm'd qNorm).
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\b(the|a|an)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const MEMORY_CACHE_TTL_MS = 10 * 60 * 1000;
const MEMORY_CACHE_MAX = 256;

type MemoryCacheEntry = {
  results: Ranked[];
  cachedAt: number;
};

const memorySearchCache = new Map<string, MemoryCacheEntry>();

function getMemoryCache(queryKey: string): Ranked[] | null {
  const hit = memorySearchCache.get(queryKey);
  if (!hit) return null;
  if (Date.now() - hit.cachedAt > MEMORY_CACHE_TTL_MS) {
    memorySearchCache.delete(queryKey);
    return null;
  }
  memorySearchCache.delete(queryKey);
  memorySearchCache.set(queryKey, hit);
  return hit.results;
}

function setMemoryCache(queryKey: string, results: Ranked[]) {
  memorySearchCache.set(queryKey, { results, cachedAt: Date.now() });
  if (memorySearchCache.size <= MEMORY_CACHE_MAX) return;
  const oldestKey = memorySearchCache.keys().next().value;
  if (oldestKey) memorySearchCache.delete(oldestKey);
}

function findPrefixMemoryCache(queryKey: string): Ranked[] | null {
  for (let len = queryKey.length - 1; len >= 2; len--) {
    const stem = queryKey.slice(0, len);
    const stemResults = getMemoryCache(stem);
    if (!stemResults?.length) continue;
    const filtered = stemResults.filter((r) => {
      const title = buildSearchCacheKey(r.title);
      const author = buildSearchCacheKey(r.author);
      return title.startsWith(queryKey) ||
        author.startsWith(queryKey) ||
        title.includes(` ${queryKey}`) ||
        author.includes(` ${queryKey}`) ||
        title.includes(queryKey) ||
        author.includes(queryKey);
    });
    if (filtered.length > 0) return filtered;
  }
  return null;
}

interface OLEditionDoc {
  title?: string;
  language?: string[];
}

interface OLDoc {
  key: string;
  title?: string;
  author_name?: string[];
  author_alternative_name?: string[];
  first_publish_year?: number;
  edition_count?: number;
  ratings_count?: number;
  ia_count?: number;
  has_fulltext?: boolean;
  language?: string[];
  editions?: { docs?: OLEditionDoc[] };
}

type GBVolumeInfo = {
  title?: string;
  authors?: string[];
  description?: string;
  publishedDate?: string;
  pageCount?: number;
  categories?: string[];
};

type GBItem = { volumeInfo: GBVolumeInfo };

// GB only supplies optional description enrichment (candidates degrade
// gracefully to an empty description string if this fails/times out — see
// descriptionMap usage below), but it's awaited via Promise.allSettled
// alongside the OL/canon lookups, so its timeout sets a floor on worst-case
// response time for every cache-miss search. Kept short (1.2s vs. the old
// 3s) so a slow Google Books API doesn't tax every uncached query's latency
// for a nice-to-have field. 2026-07-25 daily perf pass — observed a 3.4s
// cache-miss search-books call in prod logs that traced to this timeout.
// Without a key Google counts us against a shared daily quota that is usually
// used up (429). Optional secret: GOOGLE_BOOKS_API_KEY.
const GB_KEY = Deno.env.get("GOOGLE_BOOKS_API_KEY") ?? "";
async function fetchGoogleBooks(query: string): Promise<GBItem[]> {
  try {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=30&printType=books${GB_KEY ? `&key=${GB_KEY}` : ""}`;
    const r = await fetch(url, { signal: AbortSignal.timeout(1200) });
    if (!r.ok) {
      console.warn(JSON.stringify({ fn: "search-books", error: "gb_fetch_failed", status: r.status, keyed: !!GB_KEY }));
      return [];
    }
    const json = await r.json();
    return (json?.items ?? []) as GBItem[];
  } catch {
    return [];
  }
}

interface Ranked {
  key: string;
  title: string;
  author: string;
  year?: number;
  score: number;
  cached: boolean;
  shelfBoost: boolean;
  description?: string;
  // 2026-07-17: set when the candidate matches a canon_books row — canon
  // works get CANON_BONUS and are exempt from the author-vs-about-author
  // exact-title penalty (an obscure author literally named "Dune" must not
  // demote the novel "Dune" by Frank Herbert).
  canonWork?: boolean;
}

// --- Typo tolerance (2026-07-17) -------------------------------------------
// Bounded Levenshtein similarity. maxDist scales with length so short words
// only tolerate 1 edit ("dune" vs "june" stays out via the 0.78 threshold),
// while "odissey" → "odyssey" (1 edit / 7 chars = 0.857) and
// "the odissey" → "the odyssey" (1 / 11 = 0.909) sail through.
function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const la = a.length, lb = b.length;
  if (la === 0) return lb;
  if (lb === 0) return la;
  let prev: number[] = new Array(lb + 1);
  let curr: number[] = new Array(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;
  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    for (let j = 1; j <= lb; j++) {
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    [prev, curr] = [curr, prev];
  }
  return prev[lb];
}

function fuzzySim(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 0;
  const maxDist = maxLen <= 5 ? 1 : maxLen <= 10 ? 2 : 3;
  if (Math.abs(a.length - b.length) > maxDist) return 0;
  const dist = levenshtein(a, b);
  if (dist > maxDist) return 0;
  return 1 - dist / maxLen;
}

// A leading article rarely changes what book someone means, but it does
// change whole-string LENGTH — enough to trip fuzzySim's own length-gate on
// an otherwise-clean match (see bestFuzzySim's 2026-07-22 note below).
// Mirrors normalizeTitleForDedup()'s article-stripping further down this
// file, which already treats "The X" and "X" as the same book for dedup.
function stripLeadingArticle(s: string): string {
  return s.replace(/^(the|a|an)\s+/, "");
}

// Best of whole-string and per-token similarity: a single-word query should
// match one word of a longer title ("odissey" vs "The Odyssey"). Token
// minimum is 6, not 4 (2026-07-17, found live): short common words are
// densely packed in 1-edit-distance space — "home" is exactly one deletion
// from "homer", so querying "homer" was fuzzy-matching "Home Fire" (an
// unrelated novel) via its title token "home" and outranking Homer's own
// works.
//
// 2026-07-22 (found live: "grate gatsby" never surfaced The Great Gatsby,
// despite canon_books' search_canon RPC correctly finding it at sim=0.58):
// a dropped leading article ("the"/"a"/"an") shifts whole-string length
// enough to trip fuzzySim's own length-difference short-circuit, even when
// the rest of the query is a near-perfect (or exact) match — "grate gatsby"
// (12 chars) vs "the great gatsby" (17 chars) fails the gate outright, while
// "grate gatsby" vs the article-stripped "great gatsby" (12 chars) passes
// easily. This silently discarded a real, RPC-confirmed canon_books match
// (this same helper also gates the canon-injection re-verification step
// below), and would equally have suppressed the fuzzy-credit path for any
// OL/GB candidate with the same shape. Fix: also compare with a leading
// article stripped from either side — strictly additive (only ever raises
// `best`, only activates when an article is actually present), so it cannot
// change scoring for any query/title pair that was already comparing
// correctly. Verified against the full prior regression suite (homer/hoer/
// odissey/crime and punishment/war and peace/dune/ulysses/emma) plus 3
// negative controls before shipping — zero regressions.
function bestFuzzySim(q: string, s: string): number {
  let best = fuzzySim(q, s);
  if (best === 1) return 1;

  const qStripped = stripLeadingArticle(q);
  const sStripped = stripLeadingArticle(s);
  if (qStripped !== q || sStripped !== s) {
    const sim = fuzzySim(qStripped, sStripped);
    if (sim > best) best = sim;
    if (best === 1) return 1;
  }

  for (const tok of s.split(" ")) {
    if (tok.length < 6) continue;
    const sim = fuzzySim(q, tok);
    if (sim > best) best = sim;
    if (best === 1) return 1;
  }
  return best;
}

const FUZZY_MIN_SIM = 0.78;
const FUZZY_TITLE_WEIGHT = 480;
const FUZZY_AUTHOR_WEIGHT = 360;

// Canon injection (2026-07-17): rows from the search_canon RPC (canon_books
// table — every analyzed book + a marquee-classics tier). A canon hit is the
// strongest possible signal of what the user meant, worth roughly what a
// healthy popularityScore would contribute for a famous work.
type CanonRow = { title: string; author: string; sim: number };
const CANON_BONUS = 700;
// Found live (2026-07-17) verifying "hoer" → Homer: CANON_BONUS alone
// wasn't enough when the query is ALSO a real, if obscure, literal name
// match — e.g. actual OL authors surnamed "Hoer" get isAuthorTokenMatch's
// full 340 lexicalScore bonus (a legitimate literal hit, not noise) plus
// their own real popularityScore, easily clearing 500+. A fuzzy-only canon
// match (no literal containment at all — "hoer" never literally appears in
// "Homer") needs a much larger push to reliably surface the canonical work
// the user almost certainly meant over an unrelated same-surname author's
// academic papers.
// 2026-07-24: raised 150 -> 450. Original assumption ("literal canon hits
// don't need much help, lexicalScore's own branches already dominate") only
// holds when the query matches the WHOLE title or WHOLE author. It breaks
// for a single generic word that's only PART of a multi-word canonical
// title ("odyssey" alone, "iliad" alone) — that only earns a mid-string
// title-word match (~180), which ordinary OL/GB noise with a data-mangled
// author field containing the same word (e.g. "Homer Odyssey", "Iliad
// Doggrel" — clearly upstream title/author tagging artifacts) can beat via
// its own full isAuthorTokenMatch credit (340) plus popularity. A confirmed
// canon literal hit is curated ground truth and should dominate ordinary
// noise outright, not just barely compete with it.
//
// 2026-07-24, second pass, same day: 450 STILL wasn't enough for "odyssey"/
// "iliad" alone once live-verified — found the real culprit is the
// pre-existing (2026-07-13) author-vs-about-author block further down this
// file. Its "genuine author match" boost (+150) fires for ANY candidate
// whose author field token-matches the query, including obvious data noise
// where "Odyssey"/"Iliad" is itself a mis-tagged author/imprint/pen name
// ("Adventures in Odyssey", "Odyssey Rose", "Homer Odyssey", "Doggrel,
// Iliad Sir" — an 18th-century satirical pseudonym). That block already
// exempts canon works from its DEMOTION half (`if (c.canonWork) continue`),
// but canon works don't get its BOOST half either (their real author,
// "Homer", doesn't token-match "odyssey"/"iliad") — so a junk row can stack
// isAuthorTokenMatch (340) + title-startsWith (260) + this boost (150) =
// 750 lexicalScore before popularity, while the canon-injected mid-string
// title match only had 179.5 + the old 450 = 629.5. Raised to 700 so the
// canon literal-hit total (~880) clears that ~750-810 realistic ceiling
// with margin, verified live against the same full regression suite plus
// this specific "odyssey"/"iliad" case.
const CANON_FUZZY_ONLY_BONUS = 450;
// ----------------------------------------------------------------------------

function lexicalScore(query: string, title: string, author: string): number {
  const q = normalizeForSearch(query);
  const t = normalizeForSearch(title);
  const a = normalizeForSearch(author);

  let score = 0;

  if (t === q) score += 500;

  const authorTokens = a.split(" ").filter(Boolean);
  const isAuthorTokenMatch = q.length >= 3 && (a === q || authorTokens.includes(q));

  if (a === q) score += 420;
  else if (isAuthorTokenMatch) score += 340;
  else if (a.startsWith(q)) score += 120;
  else if (a.includes(` ${q}`)) score += 80;
  else if (a.includes(q)) score += 35;

  // 2026-11-23: a title that only matches the query as part of a longer word
  // ("homer" -> "Homeric Hymns") while the query already IS the author's name
  // is an author search, not a title hit. Giving it the full 260 prefix credit
  // put Homeric Hymns above The Odyssey / The Iliad for "homer". Partial-word
  // prefixes still get full credit for non-author queries, so as-you-type
  // autocomplete ("franken" -> Frankenstein) is unchanged.
  const partialWordOnly = (idx: number) => {
    const next = t.charAt(idx + q.length);
    return next !== "" && next !== " " && !t.includes(`${q} `) && !t.endsWith(q);
  };
  if (t.startsWith(q)) score += isAuthorTokenMatch && partialWordOnly(0) ? 0 : 260;
  else if (t.includes(` ${q}`)) score += isAuthorTokenMatch && partialWordOnly(t.indexOf(` ${q}`) + 1) ? 0 : 180;
  else if (t.includes(q)) score += isAuthorTokenMatch ? 0 : 90;

  // 2026-12-28: the query is this title plus its subtitle ("Chip War: The Fight
  // for…") or plus its author ("resto qui balzano").
  if (t.length >= 3 && q.length > t.length && q.startsWith(t) && !/[\p{L}\p{N}]/u.test(q.charAt(t.length))) {
    const rest = q.slice(t.length);
    const restWords = rest.split(/[^\p{L}\p{N}']+/u).filter((w) => w && !/^(di|by|de|von)$/.test(w));
    if (/^\s*[:.(;–—-]/.test(rest) || (restWords.length > 0 && restWords.every((w) => a.includes(w)))) score += 260;
  }

  const qTokens = q.split(" ").filter(Boolean);
  if (qTokens.length > 1) {
    const titleWords = t.split(" ");
    const authorWords = a.split(" ");
    const titleMatches = qTokens.filter((token) => titleWords.some((w) => w.startsWith(token))).length;
    const authorMatches = qTokens.filter((token) => authorWords.some((w) => w.startsWith(token))).length;
    score += titleMatches * 55 + authorMatches * 20;
  }

  // Typo tolerance (2026-07-17): near-miss credit, only when there is no
  // literal containment hit — junk that literally contains the misspelling
  // keeps its (modest) literal score, while the real, popular work the user
  // meant gets close-to-exact credit and popularity carries it to the top.
  if (q.length >= 4) {
    if (!t.includes(q)) {
      const sim = bestFuzzySim(q, t);
      if (sim >= FUZZY_MIN_SIM) score += Math.round(FUZZY_TITLE_WEIGHT * sim);
    }
    if (a && !a.includes(q)) {
      const sim = bestFuzzySim(q, a);
      if (sim >= FUZZY_MIN_SIM) score += Math.round(FUZZY_AUTHOR_WEIGHT * sim);
    }
  }

  score -= Math.max(0, t.length - q.length) * 0.12;
  return score;
}

// 2026-11-23: merchandise, not books. Full OL/GB merges pulled things like
// "Fortnite Composition Notebook" under *leviathan* and a 2022 wall calendar
// under *frankenstein* into positions 2-6. Dropped unless the reader actually
// typed the word. Patterns are deliberately narrow (multi-word product
// phrases only): a bare "notebook"/"journal"/"diary" would kill The Golden
// Notebook, The Notebooks of Malte Laurids Brigge, A Journal of the Plague Year.
const MERCH_RE = /\b(composition (?:notebook|book)|(?:lined|blank|ruled|dot grid|graph paper) (?:notebook|journal)|notebook journal|(?:wall|desk) calendar|\d{4} calendar|calendar \d{4}|(?:weekly|daily|monthly) planner|colou?ring books?|sketchbook|activity book|sticker book)\b/i;
function isMerchTitle(title: string, query: string): boolean {
  const m = title.match(MERCH_RE);
  if (!m) return false;
  const word = m[1].toLowerCase().split(" ").find((w) => /^[a-z]+$/.test(w) && w.length > 3) ?? "";
  return !word || !query.toLowerCase().includes(word.replace(/s$/, ""));
}

function popularityScore(d: OLDoc): number {
  const editions = Math.log2(1 + (d.edition_count ?? 0)) * 4;
  const ratings = Math.log2(1 + (d.ratings_count ?? 0)) * 6;
  const archive = Math.log2(1 + (d.ia_count ?? 0)) * 2;
  const englishBonus = d.language?.includes("eng") ? 8 : 0;
  const noSignal =
    (d.edition_count ?? 0) === 0 &&
    (d.ratings_count ?? 0) === 0 &&
    (d.ia_count ?? 0) === 0;
  const penalty = noSignal ? -30 : 0;
  return editions + ratings + archive + englishBonus + penalty;
}

const ROUTE = "search-books-miss";
const RATE_LIMIT = 60;

async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const hashBuf = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}


async function hashIp(ip: string): Promise<string> {
  const salt =
    Deno.env.get("RATE_LIMIT_SALT") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
    "fallback-salt";
  return sha256Hex(salt + ip);
}

const AUTHOR_FANOUT_TIMEOUT_MS = 2500;
const FUZZY_ESCALATION_TIMEOUT_MS = 2500;

// 2026-07-29 daily perf pass: the primary OL lookup (the call at olFetch(baseUrl)
// below, with no explicit timeout) was still defaulting to 5000ms — a leftover
// from before GB's timeout was cut to 1.2s in the 2026-07-25 pass. Since this
// call sits in the same Promise.allSettled as GB/canon, its timeout sets the
// worst-case floor for every cache-miss search-books response, and prod logs
// show several cache-miss calls landing right at ~5.0-5.7s, consistent with
// this default being hit. OL responses are normally 200-400ms (see prod logs),
// so 3000ms still gives 7-10x headroom over the typical case while cutting the
// worst case by 40%. Kept above the 2500ms fanout/fuzzy timeouts since this is
// the primary, not a nice-to-have, lookup.
// 2026-12-28: 3000 -> 4500. Open Library is now often slower than 3 s, and a
// reader who sees "not found" for a real book is worse off than one who waits
// another second behind "Searching…". Canon and local matches don't wait for it.
const PRIMARY_OL_TIMEOUT_MS = 4500;

async function olFetch(url: string, timeoutMs = PRIMARY_OL_TIMEOUT_MS): Promise<OLDoc[]> {
  const res = await fetch(url, {
    headers: { "User-Agent": "novelviz-search/1.1" },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`upstream ${res.status}`);
  const json = await res.json();
  return (json?.docs ?? []) as OLDoc[];
}

Deno.serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req);
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const t0 = performance.now();
  const timings: Record<string, number> = {};

  try {
    // The query arrives in the POST body so it stays out of the gateway's URL
    // logs; see _shared/search-request.ts.
    let input: SearchInput;
    try {
      input = await readSearchInput(req);
    } catch (e) {
      const tooLarge = e instanceof PayloadTooLargeError;
      return new Response(JSON.stringify({ results: [], error: tooLarge ? "Request body too large" : "Invalid JSON body" }), {
        status: tooLarge ? 413 : 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { q: qRaw, limit } = input;

    if (qRaw.length < 2) {
      return new Response(JSON.stringify({ results: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const MAX_QUERY_LEN = 200;
    if (qRaw.length > MAX_QUERY_LEN) {
      return new Response(JSON.stringify({ error: `Query too long (max ${MAX_QUERY_LEN} characters)` }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const q = qRaw;

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false },
    });

    const queryKey = buildSearchCacheKey(q);

    const memoryResults = getMemoryCache(queryKey);
    if (memoryResults) {
      timings.total = Math.round(performance.now() - t0);
      console.log(JSON.stringify({ fn: "search-books", cache: "memory", q_len: queryKey.length, timings }));
      return new Response(JSON.stringify({ results: memoryResults.slice(0, limit) }), {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Cache-Control": "private, max-age=300",
          "X-Cache": "MEMORY",
        },
      });
    }

    const memoryPrefixResults = findPrefixMemoryCache(queryKey);
    if (memoryPrefixResults) {
      setMemoryCache(queryKey, memoryPrefixResults);
      timings.total = Math.round(performance.now() - t0);
      console.log(JSON.stringify({ fn: "search-books", cache: "memory-prefix", q_len: queryKey.length, timings }));
      return new Response(JSON.stringify({ results: memoryPrefixResults.slice(0, limit) }), {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Cache-Control": "private, max-age=300",
          "X-Cache": "MEMORY-PREFIX",
        },
      });
    }

    // 2026-11-20 (daily feat): the canon lookup now starts BEFORE the
    // search_cache read instead of after it. On a miss the two DB round trips
    // used to run back to back (live: cache_read 115-360ms, then canon
    // 150-380ms); now they overlap. On a DB cache hit the canon result is just
    // dropped: one cheap trigram RPC, and memory hits never reach this point.
    // 2026-08-05 daily perf pass: every OTHER upstream call in this pipeline
    // has an explicit ceiling (OL primary+fanout+fuzzy share OL_TOTAL_BUDGET_MS
    // =3500ms total, GB is capped at 1200ms) — but this RPC to our own DB had
    // none. Since it's awaited via the same Promise.allSettled as OL/GB, an
    // unbounded canon lookup sets an unbounded floor on cache-miss latency
    // regardless of how tight the other budgets are, which is the most likely
    // explanation for prod log entries (e.g. a 5.5s "a culture of growth" call)
    // that exceed the ~4s worst case the 2026-07-30 OL budget math implies.
    // search_canon runs against canon_books' trigram indexes and is normally
    // fast; 1000ms is generous headroom while still bounding the worst case.
    // Times out to an empty canon list (same graceful-degradation shape as a
    // genuine RPC failure below) rather than blocking the whole response.
    const CANON_RPC_TIMEOUT_MS = 1000;

    // 2026-08-19: same uncleared-timer telemetry bug as cache_read/rate-limit
    // above — fixed the same way.
    let canonTimer: ReturnType<typeof setTimeout> | undefined;
    // Promise.resolve()-wrapped — see 2026-09-19 note above cacheReadPromise.
    const canonRpcPromise: Promise<CanonRow[]> = Promise.resolve(
      adminClient.rpc("search_canon", { p_q: buildSearchCacheKey(q) }),
    )
      .then(({ data, error }: { data: CanonRow[] | null; error: unknown }) => {
        if (error) throw error;
        return data ?? [];
      })
      .finally(() => {
        if (canonTimer) clearTimeout(canonTimer);
      });
    // Prevent an unhandled-rejection warning if this loses the race below.
    canonRpcPromise.catch(() => {});

    const canonPromise: Promise<CanonRow[]> = Promise.race([
      canonRpcPromise,
      new Promise<CanonRow[]>((resolve) => {
        canonTimer = setTimeout(() => {
          timings.canon_timed_out = 1;
          resolve([]);
        }, CANON_RPC_TIMEOUT_MS);
        // @ts-ignore — Deno's setTimeout return type isn't a Node Timer
        if (canonTimer?.unref) canonTimer.unref();
      }),
    ]);
    // 2026-11-20 (daily feat): never let the speculative canon lookup
    // surface as an unhandled rejection on the cache-hit return paths.
    canonPromise.catch(() => {});

    // 2026-11-14 (daily_backend): the DB row is keyed by a peppered SHA-256 of
    // the query, never the plaintext, so search_cache can't reveal what readers
    // typed even if it is exposed. Memory cache keeps the plaintext key (it
    // needs prefix matching and never leaves the isolate).
    const dbKey = await hashCacheKey("search_cache", queryKey);

    // 2026-08-07 daily perf pass: this is the FIRST DB call on every single
    // search-books request — cache HITS and cache MISSES alike, unlike the
    // rate-limit RPC (fixed 2026-08-06) and canon RPC (fixed 2026-08-05)
    // below, which only run on the cache-miss path. It had zero timeout
    // protection despite sitting upstream of everything else, so a DB-side
    // stall here (lock contention, load spike) added its full unbounded
    // delay to literally 100% of traffic before any other budget even
    // started — the worst single-point-of-failure shape in this whole
    // pipeline. A cache-miss "determined sapolsky" request logged at 8003ms
    // in prod, well above the ~4.3s theoretical worst case implied by the
    // OL/GB/canon/rate-limit budgets combined, consistent with this being
    // the unaccounted-for stall. Same fail-open Promise.race pattern as the
    // other two RPC fixes: a plain equality lookup on an indexed column is
    // normally sub-50ms, so 1000ms is generous headroom; on timeout it
    // degrades to a cache miss (re-fetches from OL/GB/canon) rather than
    // blocking the response, which is always correct behavior, just slower.
    // 2026-08-19 daily perf pass: the timeout timer below was never cleared
    // when the real query won the race, so on any request whose TOTAL time
    // exceeded CACHE_READ_TIMEOUT_MS (routine — the OL fetch budget alone is
    // 3500ms) the orphaned setTimeout fired later in the same invocation and
    // stamped cache_read_timed_out=1 into `timings` regardless of whether the
    // real lookup had already resolved fast. Confirmed in prod logs: entries
    // with cache_read=145ms (well under the 1000ms budget) still carrying
    // cache_read_timed_out=1. This corrupted the exact telemetry every prior
    // perf pass in this file relies on to find real stalls — same bug shape
    // repeated at the rate-limit, canon, and analysis-lookup timeouts below.
    // Fixed by clearing the timer once the real promise settles, via
    // .finally(), so the flag only gets set when the timeout genuinely wins.
    const CACHE_READ_TIMEOUT_MS = 1000;
    const cacheT0 = performance.now();
    let cacheReadTimer: ReturnType<typeof setTimeout> | undefined;
    // 2026-09-19 (daily backend audit): Promise.resolve()-wrapped before
    // .then/.finally — the query builder is only a PromiseLike, so chaining
    // real-Promise-only methods off it is a deno-check-only type error (see
    // health/index.ts's 2026-09-19 note; harmless at runtime either way).
    const cacheReadPromise = Promise.resolve(
      adminClient
        .from("search_cache")
        .select("results, last_accessed_at")
        .eq("query_key", dbKey)
        .maybeSingle(),
    )
      .then(({ data, error }: { data: { results: unknown; last_accessed_at: string } | null; error: unknown }) => {
        if (error) throw error;
        return data;
      })
      .finally(() => {
        if (cacheReadTimer) clearTimeout(cacheReadTimer);
      });
    Promise.resolve(cacheReadPromise).catch(() => {});
    const cacheRow = await Promise.race([
      cacheReadPromise,
      new Promise<null>((resolve) => {
        cacheReadTimer = setTimeout(() => {
          timings.cache_read_timed_out = 1;
          resolve(null);
        }, CACHE_READ_TIMEOUT_MS);
        // @ts-ignore — Deno's setTimeout return type isn't a Node Timer
        if (cacheReadTimer?.unref) cacheReadTimer.unref();
      }),
    ]);
    timings.cache_read = Math.round(performance.now() - cacheT0);

    const isFresh = cacheRow?.last_accessed_at &&
      Date.now() - new Date(cacheRow.last_accessed_at as string).getTime() < 24 * 60 * 60 * 1000;

    if (cacheRow?.results && isFresh) {
      const results = cacheRow.results as Ranked[];
      setMemoryCache(queryKey, results);

      if (Math.random() < 0.1) {
        // Promise.resolve()-wrapped — see 2026-09-19 note above cacheReadPromise.
        const bump = Promise.resolve(
          adminClient
            .from("search_cache")
            .update({ last_accessed_at: new Date().toISOString() })
            .eq("query_key", dbKey),
        );
        // @ts-ignore — Deno EdgeRuntime
        if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
          // @ts-ignore
          EdgeRuntime.waitUntil(bump.then(() => {}).catch((e: unknown) => console.error("cache bump:", e)));
        } else {
          bump.then(() => {}).catch((e: unknown) => console.error("cache bump:", e));
        }
      }

      timings.total = Math.round(performance.now() - t0);
      console.log(JSON.stringify({ fn: "search-books", cache: "hit", q_len: queryKey.length, timings }));

      return new Response(JSON.stringify({ results: results.slice(0, limit) }), {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Cache-Control": "private, max-age=300",
          "X-Cache": "HIT",
        },
      });
    }

    const ip = getClientIp(req);
    const ipHash = await hashIp(ip);
    // 2026-08-06 daily backend audit: this RPC used to run sequentially BEFORE
    // the OL/GB/canon Promise.allSettled even started, on every single
    // cache-miss request — so unlike the 2026-08-05 canon-RPC fix (which only
    // bounded a call already racing inside a shared budget), this one had no
    // timeout AND sat fully outside any parallel/bounded budget, meaning a
    // slow count_recent_events call (DB load spike, lock contention) added its
    // full delay on top of everything else, unconditionally, for every
    // request. Bounded first (below) with the same Promise.race-timeout-to
    // -safe-default pattern as cache_read/canon; fails open (treats as "under
    // limit") on both error and timeout, since false negatives here just mean
    // a very rare skipped rate-limit check, not a correctness bug.
    //
    // 2026-09-11 daily perf pass: bounding the timeout (above fix) capped the
    // worst case at 800ms, but the check still blocked BEFORE the OL/GB/canon
    // fan-out started, on every cache-miss request — the exact same
    // single-point-of-failure shape the 2026-08-05 canon-RPC fix eliminated
    // for the canon lookup, just left unfixed here because the rate-limit
    // check *looks* like a gate that has to run first. It doesn't: whether the
    // request is over its rate limit is independent of whether OL/GB/canon
    // need fetching (we already know this is a cache miss), so the check can
    // race the fan-out instead of preceding it. Moved into the same
    // Promise.allSettled as OL/GB/canon; the 429 decision is made after that
    // settles, before any of the fetched results are used, so a rate-limited
    // request still gets rejected — it just no longer pays the RPC latency
    // twice (once blocking, once for nothing once rejected). Trade-off: a
    // request that turns out to be over-limit will have already fired one OL
    // and one GB call in the background; at RATE_LIMIT's threshold that's a
    // rare, cheap price for cutting up to ~800ms off every legitimate
    // cache-miss request's latency floor.
    const RATE_LIMIT_RPC_TIMEOUT_MS = 800;
    let rateLimitTimer: ReturnType<typeof setTimeout> | undefined;
    // Promise.resolve()-wrapped — see 2026-09-19 note above cacheReadPromise.
    // 2026-12-22 (daily_backend): rate_limit_hit — lock + count + record in one
    // round trip, so a parallel burst can't all read the same count. It maps
    // to the old count contract: a denial resolves to RATE_LIMIT (trips the
    // `>= RATE_LIMIT` check below), an allow to the new hour count.
    const countPromise = Promise.resolve(
      adminClient
        .rpc("rate_limit_hit", {
          p_ip_hash: ipHash,
          p_route: ROUTE,
          p_is_prefetch: false,
          p_hour_limit: RATE_LIMIT,
        }),
    )
      .then(({ data, error }: { data: unknown; error: unknown }) => {
        if (error) throw error;
        const d = data as { allowed?: boolean; hour?: number } | null;
        if (!d || typeof d.allowed !== "boolean") throw new Error("bad rate_limit_hit payload");
        return d.allowed ? (typeof d.hour === "number" ? Math.min(d.hour, RATE_LIMIT - 1) : 0) : RATE_LIMIT;
      })
      .finally(() => {
        if (rateLimitTimer) clearTimeout(rateLimitTimer);
      });
    // Prevent an unhandled-rejection warning if this loses the race below.
    countPromise.catch(() => {});
    const rateLimitPromise: Promise<number | null> = Promise.race([
      countPromise,
      new Promise<null>((resolve) => {
        rateLimitTimer = setTimeout(() => {
          timings.rate_limit_check_timed_out = 1;
          resolve(null);
        }, RATE_LIMIT_RPC_TIMEOUT_MS);
        // @ts-ignore — Deno's setTimeout return type isn't a Node Timer
        if (rateLimitTimer?.unref) rateLimitTimer.unref();
      }),
    ]);


    const olT0 = performance.now();
    const olQ = plainQuery(q) || q;
    const baseUrl =
      olSearchUrl("q", olQ);

    const words = q.split(/\s+/).filter(Boolean);
    const isSingleWord = words.length === 1 && q.length >= 3;
    const looksLikeAuthor = words.length === 2;
    const authorUrl = (isSingleWord || looksLikeAuthor)
      ? olSearchUrl("author", olQ)
      : null;

    // 2026-07-30 daily perf pass: the fuzzy-escalation branch below used to
    // run as a THIRD sequential await after the primary+fanout Promise.all
    // already resolved (up to PRIMARY_OL_TIMEOUT_MS=3000ms), adding its own
    // independent 2500ms budget on top -- so any query needing fuzzy escalation
    // (typos, obscure titles: "logic of scientific discovery popper", "letters
    // from a stoic seneca") had a worst-case OL wait of ~5.5s, not the ~3s the
    // 2026-07-29 primary-timeout cut intended. Prod logs confirmed this:
    // several fresh cache-miss calls landing at 3.4-5.9s even after that fix.
    // Fixed by giving the whole OL pipeline (primary+fanout+fuzzy combined) one
    // shared wall-clock budget instead of stacking independent per-stage
    // budgets -- fuzzy now only gets whatever time remains after primary/fanout,
    // capped at its old 2500ms ceiling. Typical case (primary resolves in
    // 200-400ms per prod logs) is unaffected; worst case drops from ~5.5s to
    // ~3.5s.
    const OL_TOTAL_BUDGET_MS = 5000; // 2026-12-28: was 3500, see PRIMARY_OL_TIMEOUT_MS

    const olFetchPromise = (async (): Promise<OLDoc[]> => {
      const stageT0 = performance.now();
      if (tooShortForCatalogue(olQ)) return []; // "It", "V.": canon and the page's own list have these
      const fetches: Promise<OLDoc[]>[] = [olFetch(baseUrl)];
      if (authorUrl) {
        fetches.push(
          olFetch(authorUrl, AUTHOR_FANOUT_TIMEOUT_MS).catch(() => {
            timings.author_fanout_timed_out = 1;
            return [] as OLDoc[];
          }),
        );
      }
      const arrays = await Promise.all(fetches);
      let result = arrays.flat();

      // The light request found works, but only by a translated edition's title.
      if (needsEditionTitles(q, result)) {
        const left = OL_TOTAL_BUDGET_MS - (performance.now() - stageT0);
        if (left > 300) {
          try {
            const withEditions = await olFetch(olSearchUrl("q", olQ, true), left);
            const keys = new Set(withEditions.map((d) => d.key));
            result = withEditions.concat(result.filter((d) => !keys.has(d.key)));
            timings.editions_used = 1;
          } catch (_e) { timings.editions_failed = 1; }
        }
      }

      const nothingShown = () => !result.some((d) => pickDisplayTitle(q, d) !== null);
      const simpler = nothingShown() ? simplerQuery(q) : null;
      if (simpler) {
        const left = OL_TOTAL_BUDGET_MS - (performance.now() - stageT0);
        if (left > 300) {
          try {
            result = result.concat(await olFetch(olSearchUrl("q", simpler), left));
            timings.simpler_used = 1;
          } catch (_e) { timings.simpler_failed = 1; }
        }
      }

      if (nothingShown()) {
        const remainingBudgetMs = OL_TOTAL_BUDGET_MS - (performance.now() - stageT0);
        if (remainingBudgetMs > 300) {
          const fuzzyUrl =
            olSearchUrl("q", olQ + "~");
          try {
            const fuzzy = await olFetch(fuzzyUrl, Math.min(FUZZY_ESCALATION_TIMEOUT_MS, remainingBudgetMs));
            result = result.concat(fuzzy);
            timings.fuzzy_used = 1;
          } catch (_e) { /* ignore */ }
        } else {
          timings.fuzzy_skipped_budget = 1;
        }
      }
      return result;
    })();


    // 2026-11-17 (daily feat): canon-confident grace window. Live cold-cache
    // timings for exact classic titles were 0.5-4.8s ("the brothers karamazov"
    // 4.8s, "the wealth of nations" 3.3s), almost all of it waiting on Open
    // Library (budget 3500ms) for a book our own canon_books already resolved
    // in well under 300ms. When the canon RPC returns a row whose title equals
    // the query (canonForm, article-insensitive, sim >= 0.85) we still let
    // OL/GB contribute covers/editions/year, but only for CANON_GRACE_MS after
    // the canon answer instead of their full budgets. A slow OL then yields a
    // canon-only result in ~1s rather than ~4s. Results shaped by a truncated
    // wait are cached for a shorter window (see GRACE_CACHE_FRESH_MS below,
    // changed 2026-11-19), so the full merge is retried a few hours later. Non-exact
    // queries (typos, authors, partial titles) are unaffected.
    // 2026-11-20 (daily feat): 600 -> 0. Even with the 11-19 grace cache,
    // every cold exact-title search still paid canon RPC + 600ms + overhead
    // (live 11-20: middlemarch 1.7s, the decameron 2.0s, anna karenina 1.9s,
    // the iliad 3.3s), and OL almost never answered inside 600ms anyway, so
    // the reader got the canon-only row regardless. Now the canon answer is
    // returned as soon as the canon RPC resolves, and the full OL/GB merge
    // keeps running in the background (EdgeRuntime.waitUntil, see
    // buildResults below) and overwrites the cache with the richer,
    // fully-fresh result for the next reader.
    const CANON_GRACE_MS = 0;
    let graceTruncated = false;
    const stripArticle = (t: string) => t.replace(/^(the|a|an)\s+/, "");
    const withCanonGrace = <T>(p: Promise<T>, fallback: T): Promise<T> =>
      canonPromise.then((rows) => {
        const qc = stripArticle(canonForm(normalizeForSearch(q)));
        const confident = qc.length >= 4 && rows.some((r) =>
          r.sim >= 0.85 && stripArticle(canonForm(normalizeForSearch(r.title))) === qc
        );
        if (!confident) return p;
        return new Promise<T>((resolve, reject) => {
          let done = false;
          const timer = setTimeout(() => {
            if (done) return;
            done = true;
            graceTruncated = true;
            timings.canon_grace = 1;
            resolve(fallback);
          }, CANON_GRACE_MS);
          p.then(
            (v) => { if (!done) { done = true; clearTimeout(timer); resolve(v); } },
            (e) => { if (!done) { done = true; clearTimeout(timer); reject(e); } },
          );
        });
      // 2026-12-28: without this a failed canon lookup rejected here too and
      // threw away a perfectly good Open Library answer.
      }, () => p);

    const gbPromise = fetchGoogleBooks(q);
    gbPromise.catch(() => {});
    const [olResult, gbResult, canonResult, rateLimitResult] = await Promise.allSettled([
      withCanonGrace(olFetchPromise, [] as OLDoc[]),
      withCanonGrace(gbPromise, [] as GBItem[]),
      canonPromise,
      rateLimitPromise,
    ]);

    // Rate-limit decision first, before touching any of the OL/GB/canon
    // results — see 2026-09-11 comment above on why this now races the
    // fan-out instead of gating it.
    if (rateLimitResult.status === "fulfilled") {
      const count = rateLimitResult.value;
      if (typeof count === "number" && count >= RATE_LIMIT) {
        timings.total = Math.round(performance.now() - t0);
        console.log(JSON.stringify({ fn: "search-books", cache: "rate_limited", q_len: queryKey.length, timings }));
        return new Response(JSON.stringify({ results: [], error: "rate_limited" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": "3600" },
        });
      }
    }
    // rejected rateLimitResult fails open (same as the old try/catch) — an
    // RPC error just means a skipped rate-limit check, not a correctness bug.

    const canonRows: CanonRow[] = canonResult.status === "fulfilled" ? canonResult.value : [];
    if (canonResult.status === "rejected") {
      console.error(JSON.stringify({ fn: "search-books", error: "canon_lookup_failed", message: errorForLog(canonResult.reason) }));
      timings.canon_failed = 1;
    }

    // Ranking + cache write, factored out 2026-11-20 so the canon-grace path
    // can run it twice: once on the truncated inputs (the response) and once
    // in the background on the full OL/GB inputs (cache only).
    const buildResults = async (
      olResult: PromiseSettledResult<OLDoc[]>,
      gbResult: PromiseSettledResult<GBItem[]>,
      truncated: boolean,
    ) => {
      let docs: OLDoc[];
      if (olResult.status === "fulfilled") {
        docs = olResult.value;
      } else {
        console.error(JSON.stringify({ fn: "search-books", error: "ol_fetch_failed", message: errorForLog(olResult.reason) }));
        docs = [];
        timings.ol_fetch_failed = 1;
      }
      const gbItems: GBItem[] = gbResult.status === "fulfilled" ? gbResult.value : [];
      timings.ol_fetch = Math.round(performance.now() - olT0);

      const descriptionMap = new Map<string, string>();
      for (const item of gbItems) {
        const vi = item.volumeInfo;
        if (!vi.title || !vi.description) continue;
        const gbTitle = vi.title.toLowerCase().trim();
        const gbAuthor = (vi.authors?.[0] ?? "").toLowerCase().trim();
        const gbKey = `${gbTitle}|${gbAuthor}`;
        if (!descriptionMap.has(gbKey)) {
          descriptionMap.set(gbKey, vi.description);
        }
      }

      const seen = new Set<string>();
      const candidates: Ranked[] = [];

      const addOlCandidate = (d: OLDoc) => {
        const displayTitle = pickDisplayTitle(q, d);
        if (!displayTitle) return;
        if (isMerchTitle(displayTitle, q)) return;
        const author = pickLatinAuthor(d.author_name?.[0], d.author_alternative_name, q);
        const dedupKey = `${normalizeForSearch(displayTitle)}::${normalizeForSearch(author)}`;
        if (seen.has(dedupKey)) return;
        seen.add(dedupKey);
        const descKey = `${displayTitle.toLowerCase().trim()}|${author.toLowerCase().trim()}`;
        candidates.push({
          key: d.key,
          title: displayTitle,
          author,
          year: d.first_publish_year,
          score: lexicalScore(q, displayTitle, author) + popularityScore(d),
          cached: false,
          shelfBoost: false,
          description: descriptionMap.get(descKey)?.slice(0, 250) ?? "",
        });
      };

      for (const d of docs) addOlCandidate(d);

      for (const item of gbItems) {
        const vi = item.volumeInfo;
        if (!vi.title || (!isLatin(vi.title) && isLatin(q))) continue;
        if (isMerchTitle(vi.title, q)) continue;
        const gbAuthor = normalizeAuthorCasing(vi.authors?.[0] ?? "Unknown");
        const dedupKey = `${normalizeForSearch(vi.title)}::${normalizeForSearch(gbAuthor)}`;
        if (seen.has(dedupKey)) continue;
        seen.add(dedupKey);
        const descKey = `${vi.title.toLowerCase().trim()}|${gbAuthor.toLowerCase().trim()}`;
        candidates.push({
          key: `gb:${encodeURIComponent(vi.title)}`,
          title: vi.title,
          author: gbAuthor,
          year: vi.publishedDate ? parseInt(vi.publishedDate.slice(0, 4), 10) : undefined,
          score: lexicalScore(q, vi.title, gbAuthor) + 200,
          cached: false,
          shelfBoost: false,
          description: descriptionMap.get(descKey)?.slice(0, 250) ?? "",
        });
      }

      const qNorm = normalizeForSearch(q);
      const qTokCount = qNorm.split(" ").filter(Boolean).length;

      // Compound "Author - Title" queries (2026-07-17, found live: Stefano's
      // exact phrase "Homer - The odissey" still returned nothing after the
      // fixes above). Confirmed Open Library's own full-text search returns
      // ZERO results for a literal "X - Y" query (doesn't parse the dash
      // as a separator), and testing qNorm as one whole blob against a canon
      // row's (both individually much shorter) never hits either. Split on
      // common "author / title" separators so each side gets tested
      // independently — "homer" then exact-matches the author, "the odissey"
      // then fuzzy-matches the title, either one is enough to inject the work.
      const qSegments = qNorm
        .split(/\s*[-:,/&]\s*| by /)
        .map((s) => s.trim())
        .filter((s) => s.length >= 3);
      const qCandidates = qSegments.length > 1 ? [qNorm, ...qSegments] : [qNorm];

      // Canon injection (2026-07-17): external APIs cannot spell-correct to
      // canonical works ("odissey" gets junk from OL fuzzy and nothing from
      // Google Books), so inject what the user most plausibly meant from our
      // own canon. The gate below re-verifies each RPC row with the same
      // bounded-edit-distance helpers used in scoring, so trigram recall noise
      // never reaches results. Dedup favors the richer OL/GB doc when the same
      // work is already present.
      let canonInjected = false;
      // 2026-11-20 (daily feat): the fuzzy-only bonus exists to rescue typo
      // queries ("odissey") where no canon title matches literally. It must not
      // outrank a canon work that DOES match literally. Live bug: "the
      // metamorphosis" ranked Ovid's "Metamorphoses" (fuzzy-only, +1150) above
      // Kafka's "The Metamorphosis" (exact title, +700). Fuzzy-only rows now
      // lose the extra bonus whenever any canon row is a literal hit.
      let anyCanonLiteral = false;
      const fuzzyOnlyCanon: Ranked[] = [];
      for (const row of canonRows) {
        const tNorm = normalizeForSearch(row.title);
        const aNorm = normalizeForSearch(row.author);
        const authorTokens = aNorm.split(" ").filter(Boolean);
        // 2026-07-28: plain "title + author" queries typed with just a space
        // and no punctuation ("cosmos sagan", "the waves woolf") fell through
        // both gates below — qNorm as a whole is neither the bare title nor
        // the bare author, and bestFuzzySim penalizes the length mismatch too
        // much to clear FUZZY_MIN_SIM. Deliberately NOT using generic substring
        // containment (qNorm.includes(tNorm)) to fix this: several canon
        // titles are common English words ("Night", "Quiet", "Hunger",
        // "Chaos") that appear as substrings of unrelated popular queries
        // (e.g. "the hunger games" contains "hunger"), so containment alone
        // would wrongly canon-boost Knut Hamsun's "Hunger" for that search.
        // Requiring the FULL title plus a FULL author token to concatenate
        // exactly avoids that — "hunger games" never equals "hunger hamsun".
        // Verified live: "cosmos sagan"/"the waves woolf"/"das kapital marx"/
        // "bleak house dickens" now canon-boost correctly (score jumps
        // ~130-190 -> ~835-895), while "hunger games" still correctly does
        // NOT canon-boost toward Knut Hamsun's "Hunger" (score unchanged, no
        // canonWork flag).
        // 2026-07-29: same-day follow-up to the fix above — it required the
        // FULL title text to concatenate exactly with the author, but never
        // accounted for users dropping a leading article when they type a
        // "title author" query without punctuation ("great gatsby fitzgerald",
        // "logic of scientific discovery popper" — both drop "The"). tNorm
        // keeps the article (normalizeForSearch doesn't strip it), so neither
        // combo above nor a straight tNorm/qc comparison ever matched. Found
        // live: "logic of scientific discovery popper" returned zero canon
        // boost (ranked #3, no canonWork flag) despite the exact row existing
        // in canon_books. Adding a second, article-stripped title variant to
        // the combo set (and to the direct comparisons) fixes this without
        // reopening the "hunger games" false-positive the prior fix guarded
        // against — this only strips a fixed leading "the/a/an" from the
        // canon row's OWN title, it doesn't loosen matching to arbitrary
        // substrings of the query, so a bare common-word title still can't
        // match unless the query is (article-stripped-title + full author
        // token), exactly as strict as before.
        const tNormNoArticle = tNorm.replace(/^(the|a|an)\s+/, "");
        const titleAuthorCombos = aNorm.length > 0
          ? [
            `${tNorm} ${aNorm}`,
            `${aNorm} ${tNorm}`,
            ...authorTokens.map((tok) => `${tNorm} ${tok}`),
            ...authorTokens.map((tok) => `${tok} ${tNorm}`),
            ...(tNormNoArticle !== tNorm
              ? [
                `${tNormNoArticle} ${aNorm}`,
                `${aNorm} ${tNormNoArticle}`,
                ...authorTokens.map((tok) => `${tNormNoArticle} ${tok}`),
                ...authorTokens.map((tok) => `${tok} ${tNormNoArticle}`),
              ]
              : []),
          ]
          : [];
        let literalHit = false;
        let fuzzyHit = false;
        for (const qc of qCandidates) {
          if (
            tNorm === qc || tNorm.includes(qc) ||
            tNormNoArticle === qc ||
            (aNorm.length > 0 && (aNorm === qc || authorTokens.includes(qc))) ||
            titleAuthorCombos.includes(qc)
          ) {
            literalHit = true;
            break;
          }
          // 2026-08-24: found live — "qed strange theory of light and
          // matter" (embedded, non-leading "the" dropped) and "what is life
          // erwin schrodinger" (full title + full first+last author name)
          // both returned zero canon boost despite the exact rows existing
          // in canon_books, confirmed via search_canon RPC directly
          // (sim=0.975 for the QED case, so the DB layer was never the
          // problem). Root cause in both cases: tNorm/titleAuthorCombos still
          // carry the canon title's own punctuation ("qed:", "life?") that a
          // plain-typed query never reproduces, and the QED case additionally
          // has "the" mid-title rather than leading (tNormNoArticle only
          // strips a LEADING article). canonForm() strips both, scoped to
          // this comparison only. Verified live: both queries now
          // canon-boost correctly; "hunger games" still does NOT canon-boost
          // toward Hamsun's "Hunger" (canonForm preserves the
          // tNorm-must-be-the-longer-side containment direction).
          const qcCanon = canonForm(qc);
          if (
            canonForm(tNorm) === qcCanon || canonForm(tNorm).includes(qcCanon) ||
            (aNorm.length > 0 &&
              (canonForm(`${tNorm} ${aNorm}`) === qcCanon ||
                canonForm(`${aNorm} ${tNorm}`) === qcCanon))
          ) {
            literalHit = true;
            break;
          }
          // 2026-07-31: found live — "twenty love poems neruda" (Pablo
          // Neruda's actual title is "Twenty Love Poems and a Song of
          // Despair") returned zero canon boost despite the row existing in
          // canon_books, confirmed via search_canon RPC directly (sim=0.72,
          // so the DB layer was never the problem). Root cause: every check
          // above requires either the FULL title or an exact substring/combo
          // of it, but here the user truncated a long subtitle clause off
          // the end — a different failure mode than the leading-article drop
          // fixed on 07-29. bestFuzzySim also fails this case by design:
          // comparing the whole query to the whole (much longer) title
          // tanks the similarity score on length mismatch alone. Fix: strip
          // one matched author token from qc, and if what's left is a real
          // LITERAL PREFIX of the canon title (not fuzzy — an actual
          // substring anchored at position 0) of at least two words / 6
          // chars, count it as a literalHit. Deliberately prefix-anchored
          // and length-gated so this can't degrade into the same
          // "hunger games" false-positive the 07-28 fix guarded against —
          // a short/common opening word ("the", "night") won't clear the
          // length gate, and non-prefix substrings still don't match.
          if (aNorm.length > 0 && !literalHit) {
            for (const tok of authorTokens) {
              if (tok.length < 3) continue;
              const tokRe = new RegExp(`(^|\\s)${tok}(\\s|$)`);
              if (!tokRe.test(qc)) continue;
              const remainder = qc.replace(tokRe, " ").trim().replace(/\s+/g, " ");
              if (
                remainder.length >= 6 &&
                remainder.split(" ").length >= 2 &&
                (tNorm.startsWith(remainder) || tNormNoArticle.startsWith(remainder) ||
                  // 2026-08-24 round 63 follow-up: the two raw startsWith
                  // checks above fail whenever the canon title has internal
                  // punctuation the query naturally drops (e.g. "St. Agnes"
                  // vs "st agnes") — same root cause as the canonForm fix
                  // added to the equality/combo checks earlier in this loop,
                  // just needed here too for the truncated-subtitle path.
                  canonForm(tNorm).startsWith(canonForm(remainder)))
              ) {
                literalHit = true;
                break;
              }
            }
          }
          if (literalHit) break;
          if (
            qc.length >= 4 &&
            (bestFuzzySim(qc, tNorm) >= FUZZY_MIN_SIM ||
              (aNorm.length > 0 && bestFuzzySim(qc, aNorm) >= FUZZY_MIN_SIM))
          ) {
            fuzzyHit = true;
          }
        }
        if (!literalHit && !fuzzyHit) continue;
        canonInjected = true;
        if (literalHit) anyCanonLiteral = true;
        const bonus = CANON_BONUS + (literalHit ? 0 : CANON_FUZZY_ONLY_BONUS);
        const dedupKey = `${tNorm}::${aNorm}`;
        if (seen.has(dedupKey)) {
          // The work already came in via OL/GB (richer doc wins the slot) —
          // still mark it as canon and credit it.
          const existing = candidates.find(
            (c) => `${normalizeForSearch(c.title)}::${normalizeForSearch(c.author)}` === dedupKey,
          );
          if (existing && !existing.canonWork) {
            existing.canonWork = true;
            existing.score += bonus;
            if (!literalHit) fuzzyOnlyCanon.push(existing);
          }
          continue;
        }
        seen.add(dedupKey);
        const descKey = `${row.title.toLowerCase().trim()}|${row.author.toLowerCase().trim()}`;
        candidates.push({
          key: `canon:${row.title}|${row.author}`,
          title: row.title,
          author: row.author,
          year: undefined,
          score: lexicalScore(q, row.title, row.author) + bonus,
          cached: false,
          shelfBoost: false,
          description: descriptionMap.get(descKey)?.slice(0, 250) ?? "",
          canonWork: true,
        });
        if (!literalHit) fuzzyOnlyCanon.push(candidates[candidates.length - 1]);
      }
      if (anyCanonLiteral) {
        for (const c of fuzzyOnlyCanon) c.score -= CANON_FUZZY_ONLY_BONUS;
      }

      // Fuzzy escalation (2026-07-17): the fuzzy retry inside olFetchPromise
      // only fires when literally NOTHING displayable came back — but a
      // misspelling like "odissey" gets buried under literal junk matches
      // (comics, product names) that DO come back, so the canonical work the
      // user meant never even enters the candidate set. If nothing here looks
      // like a confident hit for the query, do one bounded fuzzy OL pass and
      // merge through the same pipeline. Cache-miss-only cost, ≤2.5s, and the
      // merged result set gets cached like any other.
      const hasConfidentMatch = candidates.some((c) => {
        const t = normalizeForSearch(c.title);
        const a = normalizeForSearch(c.author);
        if (t === qNorm || a === qNorm) return true;
        if (a.split(" ").filter(Boolean).includes(qNorm)) return true;
        if (qTokCount > 1 && (t.startsWith(qNorm) || t.includes(` ${qNorm}`))) return true;
        return false;
      });
      // 2026-08-05 daily perf pass: this block was a FOURTH sequential await
      // (after primary+fanout, olFetchPromise's own internal fuzzy sub-stage,
      // and the Promise.allSettled wait for GB/canon) with its own independent
      // FUZZY_ESCALATION_TIMEOUT_MS=2500ms budget, completely uncoordinated
      // with OL_TOTAL_BUDGET_MS above — the exact same stacking-timeouts bug
      // pattern already fixed twice before (2026-07-25 GB timeout, 2026-07-30
      // the OTHER fuzzy stage inside olFetchPromise), just never applied here.
      // Found live: "a culture of growth" (real, obscure, non-canon nonfiction
      // — no confident OL/GB match, triggers this exact branch) logged a
      // 5489ms cache-miss response, consistent with ~3s OL pipeline + up to
      // 2.5s more stacked on top. Fixed the same way as the 07-30 precedent:
      // this stage only gets whatever's left of the shared OL_TOTAL_BUDGET_MS
      // wall clock (tracked from olT0, the whole OL pipeline's start), capped
      // at its old 2500ms ceiling — typical case (primary resolves fast, this
      // branch usually doesn't even need to run) is unaffected; true worst
      // case drops from ~5.5-6s to ~3.5s, matching the OL pipeline's own
      // documented budget.
      if (!canonInjected && (qTokCount > 1 || qNorm.length >= 5) && !hasConfidentMatch) {
        const escalationBudgetMs = OL_TOTAL_BUDGET_MS - (performance.now() - olT0);
        if (escalationBudgetMs > 300) {
          try {
            const fuzzyDocs = await olFetch(
              olSearchUrl("q", olQ + "~"),
              Math.min(FUZZY_ESCALATION_TIMEOUT_MS, escalationBudgetMs),
            );
            timings.fuzzy_escalated = 1;
            for (const d of fuzzyDocs) addOlCandidate(d);
          } catch (_e) { /* best-effort */ }
        } else {
          timings.fuzzy_escalation_skipped_budget = 1;
        }
      }

      // Author-query result-set fix (2026-07-13): a coincidentally same-titled
      // or same-named book by an UNRELATED author can carry an unusually high
      // OL popularity score and still out-total an individual work by the real
      // author. Decidable only at the RESULT-SET level: if the query genuinely
      // matches an author with real work present among these candidates, boost
      // that author's own books and knock down any OTHER candidate whose title
      // matches the query but whose own author has nothing to do with it (the
      // signature of a book ABOUT, not BY, that person) — exact title match
      // gets a harder penalty, title merely CONTAINING the query (e.g. a
      // biography subtitle) gets a softer one. Handles both single-word
      // surnames ("pirandello", whole-token match) and multi-word full names
      // ("garcia marquez", substring-of-author-name match). Scoped so it can't
      // demote a genuinely titled novel like "Ulysses" or "Emma": no author by
      // that name exists among real results for those queries, so it's a no-op.
      //
      // Guard found live while verifying this fix: "The Odyssey World Atlas"
      // has a data-quality quirk (from OL/GB source data) where its author
      // field is literally the same text as its own title — a mis-tagged
      // publisher/product name, not a person. Without excluding that, its
      // "author" field CONTAINED the query "the odyssey" as a substring, which
      // falsely satisfied the multi-word author-match branch below and
      // demoted the real "The Odyssey" by Homer underneath it. Any candidate
      // whose author string is identical to its own title is excluded from
      // ever counting as an author match.
      const isCandidateByMatchedAuthor = (c: Ranked) => {
        const authorNorm = normalizeForSearch(c.author);
        const titleNormForGuard = normalizeForSearch(c.title);
        if (qNorm.length < 3 || authorNorm === titleNormForGuard) return false;
        if (authorNorm === qNorm) return true;
        if (qTokCount === 1) {
          return authorNorm.split(" ").filter(Boolean).includes(qNorm);
        }
        return authorNorm.includes(qNorm);
      };
      if (candidates.some(isCandidateByMatchedAuthor)) {
        for (const c of candidates) {
          if (isCandidateByMatchedAuthor(c)) {
            c.score += 150;
            continue;
          }
          if (c.canonWork) continue; // canon works are never "about the author" junk
          const titleNorm = normalizeForSearch(c.title);
          if (titleNorm === qNorm) c.score -= 300;
          else if (titleNorm.includes(qNorm)) c.score -= 150;
        }
      }

      // 2026-08-08 daily perf pass: this "is it already analyzed" badge lookup
      // (drives the `cached: true` / +18 score boost only — never gates
      // results) is the LAST DB call on every single cache-miss request, and
      // was the one remaining stage in this pipeline with no timeout at all,
      // despite sitting after five other calls (cache read, rate-limit RPC,
      // OL primary/fanout/fuzzy, GB, canon RPC) that were each independently
      // bounded across the 2026-07-25 through 2026-08-07 perf passes. A DB-side
      // stall here (lock contention, load spike) would add its full unbounded
      // delay right before the response is finally sent, after all that other
      // tuning. Same fail-open Promise.race pattern as the rest of this file:
      // cache_key has a unique index, so a plain IN() lookup is normally
      // sub-50ms; 800ms is generous headroom. On timeout, degrades to "nothing
      // is cached" — every candidate just misses the cosmetic badge/score
      // boost for this one response, never a correctness or availability bug.
      // 2026-08-19: same uncleared-timer telemetry bug as the three timeouts
      // above — fixed the same way.
      const ANALYSIS_LOOKUP_TIMEOUT_MS = 800;
      const analysisT0 = performance.now();
      const analysisKeys = candidates.map((c) => buildAnalysisCacheKey(c.title, c.author));
      let analysisTimer: ReturnType<typeof setTimeout> | undefined;
      const cachedAnalysisRows = analysisKeys.length > 0
        ? await Promise.race([
          Promise.resolve(
            adminClient
              .from("novel_analyses")
              .select("cache_key")
              .in("cache_key", analysisKeys)
              .then(({ data, error }: { data: Array<{ cache_key: string }> | null; error: unknown }) => {
                if (error) throw error;
                return data ?? [];
              }),
          ).catch(() => [] as Array<{ cache_key: string }>)
            .finally(() => {
              if (analysisTimer) clearTimeout(analysisTimer);
            }),
          new Promise<Array<{ cache_key: string }>>((resolve) => {
            analysisTimer = setTimeout(() => {
              timings.analysis_lookup_timed_out = 1;
              resolve([]);
            }, ANALYSIS_LOOKUP_TIMEOUT_MS);
            // @ts-ignore — Deno's setTimeout return type isn't a Node Timer
            if (analysisTimer?.unref) analysisTimer.unref();
          }),
        ])
        : ([] as Array<{ cache_key: string }>);
      timings.analysis_lookup = Math.round(performance.now() - analysisT0);

      const cachedSet = new Set<string>();
      for (const r of (cachedAnalysisRows ?? [])) cachedSet.add(r.cache_key as string);

      for (const c of candidates) {
        const ck = buildAnalysisCacheKey(c.title, c.author);
        if (cachedSet.has(ck)) {
          c.cached = true;
          c.score += 18;
        }
      }

      candidates.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return (b.year ?? 0) - (a.year ?? 0);
      });

      const titlesWithRealAuthor = new Set(
        candidates
          .filter((c) => c.author && c.author !== "Unknown")
          .map((c) => c.title.toLowerCase()),
      );
      const deduped = candidates.filter(
        (c) => !(c.author === "Unknown" && titlesWithRealAuthor.has(c.title.toLowerCase())),
      );

      function normalizeTitleForDedup(title: string): string {
        return normalizeForSearch(title).replace(/^(the|a|an)\s+/, "");
      }
      const seenTitles = new Set<string>();
      const titleDeduped = deduped.filter((c) => {
        const normTitle = normalizeTitleForDedup(c.title);
        if (seenTitles.has(normTitle)) return false;
        seenTitles.add(normTitle);
        return true;
      });

      const baseResults = titleDeduped.slice(0, Math.max(limit, 8)).map((c) => ({
        ...c,
        shelfBoost: false,
      }));

      // 2026-11-19 (daily feat): grace-truncated results are now cached too.
      // Before, the canon-confident path (exact classic titles: "the iliad",
      // "crime and punishment", "war and peace") skipped both caches, so the
      // most common searches paid ~1.2-1.5s on EVERY request (measured live:
      // "the iliad" 2.6s, 1.5s, 1.4s on three consecutive calls) while
      // non-grace queries like "walden" dropped to ~0.2s on repeat. The canon
      // row is the right answer for an exact title, so a truncated result is
      // still correct, only thinner. It goes into memory and into search_cache
      // with last_accessed_at backdated so it is fresh for GRACE_CACHE_FRESH_MS
      // (the read path treats rows older than 24h as stale); after that the
      // next miss re-runs the full OL/GB merge.
      const GRACE_CACHE_FRESH_MS = 6 * 60 * 60 * 1000;
      // 2026-12-28: when Open Library failed, this list is only what the other
      // sources had. Keeping it pinned "not found" (10 min here, 5 min in the
      // browser) or an unrelated canon title (24 h in search_cache).
      const olFailed = olResult.status === "rejected";
      if (!olFailed) setMemoryCache(queryKey, baseResults);

      if (baseResults.length > 0 && !olFailed) {
        const accessedAt = truncated
          ? new Date(Date.now() - (24 * 60 * 60 * 1000 - GRACE_CACHE_FRESH_MS)).toISOString()
          : new Date().toISOString();
        // Promise.resolve()-wrapped — see 2026-09-19 note above cacheReadPromise.
        const writeCache = Promise.resolve(
          adminClient
            .from("search_cache")
            .upsert(
              { query_key: dbKey, results: baseResults, hit_count: 0, last_accessed_at: accessedAt },
              { onConflict: "query_key" },
            ),
        );
        // @ts-ignore — Deno EdgeRuntime
        if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
          // @ts-ignore
          EdgeRuntime.waitUntil(writeCache.then(() => {}).catch((e: unknown) => console.error("cache write:", e)));
        } else {
          writeCache.then(() => {}).catch((e: unknown) => console.error("cache write:", e));
        }
      }

      return baseResults;
    };

    const baseResults = await buildResults(olResult, gbResult, graceTruncated);
    if (graceTruncated) {
      const fullMerge = Promise.allSettled([olFetchPromise, gbPromise]).then(([o, g]) => {
        const olOk = o.status === "fulfilled" && o.value.length > 0;
        const gbOk = g.status === "fulfilled" && g.value.length > 0;
        // Nothing new from upstream: keep the short-lived grace cache row so
        // the merge is retried later instead of pinning a thin result for 24h.
        if (!olOk && !gbOk) return;
        return buildResults(o, g, false).then(() => {
          timings.bg_full_merge = 1;
          console.log(JSON.stringify({ fn: "search-books", cache: "bg_full_merge", q_len: queryKey.length, ms: Math.round(performance.now() - t0) }));
        });
      });
      // @ts-ignore — Deno EdgeRuntime
      if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
        // @ts-ignore
        EdgeRuntime.waitUntil(fullMerge.catch((e: unknown) => console.error("bg full merge:", e)));
      } else {
        fullMerge.catch((e: unknown) => console.error("bg full merge:", e));
      }
    }
    const finalResults = baseResults.slice(0, limit);

    if (Math.random() < 0.01) {
      // Promise.resolve()-wrapped — see 2026-09-19 note above cacheReadPromise.
      Promise.resolve(adminClient.rpc("purge_old_search_cache")).then(() => {}).catch(() => {});
    }

    timings.total = Math.round(performance.now() - t0);
    console.log(JSON.stringify({ fn: "search-books", cache: "miss", q_len: queryKey.length, timings, n: finalResults.length }));

    // `incomplete` tells the page the catalogue didn't answer, so it can say so
    // instead of "we couldn't find that title".
    const incomplete = olResult.status === "rejected";
    return new Response(JSON.stringify({ results: finalResults, ...(incomplete ? { incomplete: true } : {}) }), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": incomplete ? "no-store" : "private, max-age=300",
        "X-Cache": "MISS",
      },
    });
  } catch (err) {
    // 2026-09-22 (daily backend audit): this was returning String(err) to the
    // client -- every sibling function (recommend-anti-shelf, etc.) already
    // logs the real error server-side via console.error but returns a fixed,
    // generic message to the caller. This function and popular-books were the
    // only two still echoing raw internal error text (which can include
    // Postgres error messages -- table/column/constraint names -- or Deno
    // runtime stack fragments) to an unauthenticated, public caller. Full
    // detail still goes to console.error below for debugging; the client only
    // gets a fixed string.
    console.error(JSON.stringify({ fn: "search-books", error: "handler", message: errorForLog(err) }));
    return new Response(JSON.stringify({ results: [], error: "Unexpected server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
