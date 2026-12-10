// popular-books — returns a flat list of popular books for the client to use as
// an instant in-memory autocomplete index ("Tier 1" in Index.tsx — covers ~80%
// of searches with zero network round-trip). The client filters this locally
// on every keystroke; only when local hits are thin does it fall back to
// search-books.
//
// Sources combined:
// 1. novel_analyses — actually-analyzed books (highest signal)
// 2. search_cache — books that have appeared in popular search results
// 3. canon_books — the daily-curated Must-Read/Classics list (added
//    2026-08-30 daily_novel_viz_feat pass; see note below)
// 4. seed_book_list — the seed-cache warmup list (added same pass)
//
// Deduped by (title|author). Cached aggressively at the edge.
//
// 2026-08-30 (daily_novel_viz_feat): found live that this endpoint — the ONLY
// zero-network path in the whole search-to-visualization pipeline, per
// Index.tsx's own "Tier 1" comment — only ever drew from novel_analyses (442
// rows at time of writing, pre-launch) and search_cache (7 rows, 24h TTL,
// usually near-empty). Meanwhile canon_books (835 rows) and seed_book_list
// (2118 rows) — the entire output of the separate daily-must-read-and-classic
// and seed-cache curation efforts, specifically built so "as many books as
// possible, starting with the Classics" are available — were invisible to
// this fast path. A curated classic with no real user traffic yet fell all
// the way through to the slower Tier-2 network search (search-books, subject
// to OL/GB latency and rate limits) instead of being instant like it should
// be. Wiring both tables in directly closes the gap between two months of
// curation work and the feature that's supposed to surface it fastest.

import { createClient } from "jsr:@supabase/supabase-js@2";
import { buildCorsHeaders } from "../_shared/cors.ts";
import { raceRateLimitCount } from "../_shared/rate-limit.ts";
import { getClientIp } from "../_shared/client-ip.ts";
import { filterBlocked, matchesCorePattern } from "../_shared/guardrails.ts";

interface PopularBook {
  title: string;
  author: string;
  popularity: number; // 0..1000
}

// 2026-10-26 (daily backend audit): CDN snapshot. See migration
// 20261026070000_public_snapshots_bucket.sql. Every memo miss (which in
// practice is nearly every request: edge logs show ~1.6-2.2 s on all 13
// calls in the last 24 h) now also uploads the computed payload to a public
// Storage object, which the client reads from the Storage CDN first. The
// function stays the source of truth and the fallback; keep-warm.yml's
// ~12 pings/day keep the snapshot fresh. Upload is best-effort and runs
// after the response via EdgeRuntime.waitUntil, so it never adds latency.
const SNAPSHOT_BUCKET = "public-snapshots";
const SNAPSHOT_PATH = "popular-books/v1.json";
const SNAPSHOT_UPLOAD_TIMEOUT_MS = 8_000;


// Module-scope memo so warm invocations skip the DB entirely.
let cachedPayload: { results: PopularBook[]; etag: string } | null = null;
let cachedAt = 0;
const MEMO_TTL_MS = 5 * 60 * 1000; // 5 minutes

// ---------- Rate limiting (memo-miss path only) ----------
// popular-books is public/unauthenticated and returns up to 10k rows built
// from four DB sources (novel_analyses limit 6000, search_cache limit 3000,
// canon_books + seed_book_list both paginated via fetchAllRows). The 5-minute in-process memo
// absorbs almost all real traffic for free, but every other public function
// in this project (search-books, all Gemini functions) rate-limits its real
// cost path — this one didn't, leaving the only DB-scanning public endpoint
// without an abuse/DoS backstop (e.g. a scripted client sending
// no-cache/Cache-Control headers to force a fresh scan on every request).
// Same rate_limit_events table + count_recent_events RPC + salted IP hash
// pattern as search-books, for consistency and easy purging.
const ROUTE = "popular-books";
const RATE_LIMIT = 20; // fresh (memo-miss) DB scans per hour per IP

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

function normalize(s: string): string {
  return (s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

// seed_book_list stores each entry as a single free-text "Title by Author"
// string (not separate columns — see round 2026-08-25's DB-backed-list
// migration). Split on the LAST " by " so a title that itself legitimately
// contains the word "by" (rare, but real English titles exist) still splits
// correctly on the actual author boundary rather than an earlier false hit.
function splitSeedEntry(entry: string): { title: string; author: string } {
  const lower = entry.toLowerCase();
  const idx = lower.lastIndexOf(" by ");
  if (idx === -1) return { title: entry.trim(), author: "" };
  return { title: entry.slice(0, idx).trim(), author: entry.slice(idx + 4).trim() };
}

// 2026-08-30, same-day follow-up: found live IMMEDIATELY after first
// deploying the canon_books/seed_book_list wiring below — a plain
// `.limit(5000)` on seed_book_list (2118 rows at time of writing, > 1000)
// silently came back truncated to only the first ~1000 rows by insertion
// order, even though the request explicitly asked for up to 5000. This is
// PostgREST's `db-max-rows` server-side ceiling: it hard-caps every query's
// *returned* row count regardless of what `Range`/`.limit()` the client
// requests, and — critically — it does NOT error or flag anything when it
// truncates; the response just silently has fewer rows than asked for.
// Confirmed live: "My Life in France" (seed_book_list id 1160) and "The
// Places in Between" (id 1774) were both missing from the live popular-books
// response right after the naive-limit version deployed, despite both rows
// definitely existing in the table (verified via direct SQL). canon_books
// (835 rows, under 1000) wasn't affected THIS time, but will hit the exact
// same silent-truncation wall once the daily canon curation task pushes it
// past 1000 rows (~current growth rate: ~1 month away) if left as a plain
// .limit() call — so both tables are paginated the same way here, not just
// the one that broke first.
async function fetchAllRows<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
  maxRows = 10000,
): Promise<T[]> {
  const PAGE_SIZE = 1000; // stay at/under the likely db-max-rows ceiling per page
  const out: T[] = [];
  for (let from = 0; from < maxRows; from += PAGE_SIZE) {
    const { data, error } = await page(from, from + PAGE_SIZE - 1);
    if (error) break; // best-effort: return whatever pages succeeded before a failure
    const rows = data ?? [];
    out.push(...rows);
    if (rows.length < PAGE_SIZE) break; // last page — fewer rows than requested means we're done
  }
  return out;
}

// 2026-09-18 daily perf pass: the four-way Promise.all below (this endpoint's
// entire scan — novel_analyses + search_cache selects, plus the paginated
// canon_books/seed_book_list fetchAllRows loops) had NO timeout on any of its
// members, unlike every equivalent DB call in search-books/index.ts (its own
// gold-standard pattern, cited by name in that file's comments — cache read,
// rate-limit RPC, canon RPC, and analysis lookup are each individually raced
// against a bounded fallback). A stall on any one of these four — plain
// Postgres load spike or lock contention, no Gemini/external API involved —
// would hang the whole in-process memo indefinitely: the 5-minute MEMO_TTL_MS
// means this only runs once per warm window, so a single hung scan doesn't
// just slow one request, it leaves the module-scope memo unpopulated and every
// concurrent request during that window (each already paying up to
// LOCAL_INDEX_TIMEOUT_MS=8s client-side in Index.tsx) falling through to the
// slower Tier-2 network search — exactly the gap this endpoint exists to
// avoid, per its own 2026-08-30 curated-coverage rationale above. Same
// fail-open degrade-to-partial shape as search-books: on timeout, that one
// source's contribution is dropped for this response (dedupe/scoring below
// already treats "shorter list" as normal input), not the whole request.
const DB_SCAN_TIMEOUT_MS = 5000;

async function withTimeout<T>(promise: PromiseLike<T>, fallback: T, timeoutMs = DB_SCAN_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(promise),
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), timeoutMs);
        // @ts-ignore — Deno's setTimeout return type isn't a Node Timer
        if (timer?.unref) timer.unref();
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

Deno.serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const t0 = performance.now();
  try {
    const now = Date.now();
    if (cachedPayload && now - cachedAt < MEMO_TTL_MS) {
      return new Response(JSON.stringify({ results: cachedPayload.results, source: "memo" }), {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=300, s-maxage=300",
          ETag: cachedPayload.etag,
        },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // 2026-11-09 (daily perf pass): the sources RPC is now started BEFORE the
    // rate-limit check and awaited after it, so the two DB round trips overlap
    // (was sequential, ~2.0 s memo-miss). Cost: a rate-limited caller with no
    // stale memo wastes one scan; rate-limited callers are rare and the scan is ~38 ms.
    type AnalysisRow = { title: string; author: string; hit_count: number };
    type CacheRow = { results: unknown; hit_count: number };
    type Sources = {
      analyses: AnalysisRow[];
      search_cache: CacheRow[];
      canon: { title: string; author: string }[];
      seed: string[];
      // 2026-12-10: true when the RPC already dropped discovery-blocked books
      // (migration 20261210100000). Older RPC versions omit it.
      blocklist_applied?: boolean;
    };
    const rpcSourcesP = withTimeout<Sources | null>(
      Promise.resolve(supabase.rpc("get_popular_books_sources")).then(({ data, error }) => {
        if (error || !data || typeof data !== "object") return null;
        const d = data as Partial<Sources>;
        if (!Array.isArray(d.analyses) || !Array.isArray(d.search_cache) ||
            !Array.isArray(d.canon) || !Array.isArray(d.seed)) return null;
        return d as Sources;
      }, () => null),
      null,
    );

    // -------- Memo miss: rate-limit before running the two DB scans --------
    const ip = getClientIp(req);
    const ipHash = await hashIp(ip);
    try {
      const count = await raceRateLimitCount(supabase.rpc("count_recent_events", {
        p_ip_hash: ipHash,
        p_route: ROUTE,
        p_window_seconds: 3600,
        p_prefetch_only: false,
      }));
      if (typeof count === "number" && count >= RATE_LIMIT) {
        console.log(JSON.stringify({ fn: "popular-books", cache: "rate_limited" }));
        // Prefer serving a stale memo over a hard failure — this is a public
        // autocomplete index, not a security-sensitive endpoint, so staying
        // seamless for the client matters more than strict freshness here.
        if (cachedPayload) {
          return new Response(JSON.stringify({ results: cachedPayload.results, source: "stale-rate-limited" }), {
            headers: {
              ...corsHeaders,
              "Content-Type": "application/json",
              "Cache-Control": "public, max-age=60",
              ETag: cachedPayload.etag,
            },
          });
        }
        return new Response(JSON.stringify({ results: [], error: "rate_limited" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": "3600" },
        });
      }
    } catch { /* fail open — don't block legitimate traffic if the rate DB is unavailable */ }

    // 2026-09-19 (daily backend audit): wrapped in Promise.resolve() before
    // .then/.catch — the insert() builder is only a PromiseLike (implements
    // `.then`, not a real Promise), so chaining `.catch()` straight off it
    // is a `deno check` type error (harmless at runtime, but a real gap —
    // see health/index.ts's 2026-09-19 header note for how this was found).
    Promise.resolve(
      supabase.from("rate_limit_events").insert({ ip_hash: ipHash, route: ROUTE, is_prefetch: false }),
    ).then(() => {}).catch(() => {});

    // Pull analyzed books (strong signal) + cached search results + the two
    // curated coverage tables in parallel. canon_books/seed_book_list are
    // both service-role-only (deny-all RLS) — this function already uses the
    // service-role client for the other two tables, so no policy change
    // needed. The curated tables are paginated via fetchAllRows (see its
    // comment above) rather than a plain .limit(), since both are large
    // enough to hit PostgREST's silent per-query row ceiling.
    // 2026-09-19 (daily backend audit): both withTimeout<T> calls below now
    // pass an explicit generic + a `.then()`-normalized plain `{data, error}`
    // promise, instead of the raw PostgrestFilterBuilder + a same-shaped `as`
    // cast. The old cast didn't structurally satisfy PostgrestResponse
    // (missing count/status/statusText/success) — a real `deno check` error,
    // never caught because this repo's edge functions had apparently never
    // actually been run through `deno check`/`deno test` before today (see
    // health/index.ts's 2026-09-19 note). Harmless at runtime either way —
    // only `.data`/`.error` are ever read off the result — fixed for type-
    // check hygiene, not a behavior change.
    // 2026-10-24 (daily backend audit): ONE round trip instead of up to 7.
    // Memo misses averaged 2.3 s in edge logs while the same reads take ~38 ms
    // in Postgres -- the cost was the PostgREST request chain (canon_books is
    // 2 sequential 1000-row pages, seed_book_list 3, and both grow daily).
    // get_popular_books_sources() (migration 20261024070000, service_role-only)
    // returns all four sources as a single jsonb scalar, which db-max-rows
    // never truncates. If the RPC is missing/fails/times out we fall back to
    // the original four-way fetch below, so deploy order doesn't matter.

    const rpcSources = await rpcSourcesP;

    let analysesRes: { data: AnalysisRow[] | null; error: unknown };
    let cacheRes: { data: CacheRow[] | null; error: unknown };
    let canonRows: { title: string; author: string }[];
    let seedRows: { entry: string }[];
    let fetchPath: "rpc" | "legacy";
    let blocklistApplied = false;

    if (rpcSources) {
      fetchPath = "rpc";
      analysesRes = { data: rpcSources.analyses, error: null };
      cacheRes = { data: rpcSources.search_cache, error: null };
      canonRows = rpcSources.canon;
      seedRows = rpcSources.seed.map((entry) => ({ entry }));
      blocklistApplied = rpcSources.blocklist_applied === true;
    } else {
      fetchPath = "legacy";
      const legacy = await Promise.all([
        withTimeout<{ data: { title: string; author: string; hit_count: number }[] | null; error: unknown }>(
          Promise.resolve(
            supabase
              .from("novel_analyses")
              .select("title, author, hit_count")
              .order("hit_count", { ascending: false })
              .limit(6000),
          ).then(({ data, error }) => ({ data, error })),
          { data: [], error: null },
        ),
        withTimeout<{ data: { results: unknown; hit_count: number }[] | null; error: unknown }>(
          Promise.resolve(
            supabase
              .from("search_cache")
              .select("results, hit_count")
              .order("hit_count", { ascending: false })
              .limit(3000),
          ).then(({ data, error }) => ({ data, error })),
          { data: [], error: null },
        ),
        withTimeout(
          fetchAllRows<{ title: string; author: string }>((from, to) =>
            supabase.from("canon_books").select("title, author").range(from, to)
          ),
          [] as { title: string; author: string }[],
        ),
        withTimeout(
          fetchAllRows<{ entry: string }>((from, to) =>
            supabase.from("seed_book_list").select("entry").range(from, to)
          ),
          [] as { entry: string }[],
        ),
      ]);
      [analysesRes, cacheRes, canonRows, seedRows] = legacy;
    }

    const dedupe = new Map<string, PopularBook>();

    // Analyzed books carry the highest weight.
    for (const row of analysesRes.data ?? []) {
      const title = (row as any).title?.trim();
      const author = (row as any).author?.trim() ?? "";
      if (!title) continue;
      const key = `${normalize(title)}|${normalize(author)}`;
      const pop = 600 + Math.min(400, ((row as any).hit_count ?? 0) * 20);
      const existing = dedupe.get(key);
      if (!existing || existing.popularity < pop) {
        dedupe.set(key, { title, author, popularity: pop });
      }
    }

    // Cached search results — use their inherent popularity score.
    for (const row of cacheRes.data ?? []) {
      const items = ((row as any).results ?? []) as Array<{
        title?: string;
        author?: string;
        score?: number;
      }>;
      for (const it of items) {
        const title = it.title?.trim();
        const author = it.author?.trim() ?? "";
        if (!title) continue;
        const key = `${normalize(title)}|${normalize(author)}`;
        const pop = Math.min(550, Math.round((it.score ?? 0) / 2));
        const existing = dedupe.get(key);
        if (!existing) dedupe.set(key, { title, author, popularity: pop });
        else if (existing.popularity < pop) existing.popularity = pop;
      }
    }

    // Curated Must-Read/Classics list (2026-08-30): flat popularity, deliberately
    // below any real analyzed/cached signal — curated existence isn't the same
    // as confirmed real-world popularity — but well above zero so these titles
    // now actually surface in the instant Tier-1 index instead of being
    // invisible until the slower network fallback. Only raises an existing
    // entry's popularity floor (keeps whichever title/author string a
    // higher-priority source already contributed) — never overwrites a
    // stronger analyzed/cached hit.
    for (const row of canonRows) {
      const title = (row as any).title?.trim();
      const author = (row as any).author?.trim() ?? "";
      if (!title) continue;
      const key = `${normalize(title)}|${normalize(author)}`;
      const pop = 500;
      const existing = dedupe.get(key);
      if (!existing) dedupe.set(key, { title, author, popularity: pop });
      else if (existing.popularity < pop) existing.popularity = pop;
    }

    // Seed-cache warmup list (2026-08-30): same treatment, slightly below
    // canon_books' floor since this list is a broader popular-books warmup
    // set rather than a hand-curated canon, and a few entries are the raw
    // "Title by Author" free-text form (parsed via splitSeedEntry above),
    // which is a little noisier than canon_books' clean columns.
    for (const row of seedRows) {
      const entry = (row as any).entry?.trim();
      if (!entry) continue;
      const { title, author } = splitSeedEntry(entry);
      if (!title) continue;
      const key = `${normalize(title)}|${normalize(author)}`;
      const pop = 480;
      const existing = dedupe.get(key);
      if (!existing) dedupe.set(key, { title, author, popularity: pop });
      else if (existing.popularity < pop) existing.popularity = pop;
    }

    // 2026-11-18: discovery guardrails. This index drives type-ahead
    // suggestions and background prefetch, so blocked books (Mein Kampf etc.)
    // stay out of it. They remain findable through search-books, which is
    // what an explicit search uses.
    //
    // 2026-12-10 (daily_backend): when the sources RPC says it already applied
    // the blocklist, skip the second RPC. It was a serial round trip that sent
    // all ~3.6k titles back to Postgres (821 ms origin time on 12-10 04:03,
    // on a 2.6 s memo miss). The zero-cost core patterns still run, so the
    // most obvious titles stay out even if the SQL list is wrong.
    const ranked = Array.from(dedupe.values())
      .filter((b) => b.title.length > 1)
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, 10000);
    const results = blocklistApplied
      ? ranked.filter((b) => !matchesCorePattern(b.title))
      : await filterBlocked(supabase, ranked);

    const etag = `W/"pop-${results.length}-${now}"`;
    cachedPayload = { results, etag };
    cachedAt = now;

    // Best-effort snapshot upload (never blocks or fails the response).
    // Skipped when every source came back empty (e.g. DB outage + legacy
    // timeouts) so a transient failure can't overwrite a good snapshot with [].
    if (results.length > 0) {
      const body = JSON.stringify({ results, builtAt: new Date(now).toISOString(), v: 1 });
      const upload = withTimeout<{ error: unknown }>(
        Promise.resolve(
          supabase.storage.from(SNAPSHOT_BUCKET).upload(
            SNAPSHOT_PATH,
            new Blob([body], { type: "application/json" }),
            { upsert: true, contentType: "application/json", cacheControl: "300" },
          ),
        ).then(({ error }) => ({ error }), (e) => ({ error: e })),
        { error: "timeout" },
        SNAPSHOT_UPLOAD_TIMEOUT_MS,
      ).then(({ error }) => {
        if (error) console.error(JSON.stringify({ fn: "popular-books", stage: "snapshot_upload", error: String((error as { message?: string })?.message ?? error) }));
      });
      // @ts-ignore — Deno EdgeRuntime global (same pattern as search-books)
      if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) EdgeRuntime.waitUntil(upload);
    }

    console.log(JSON.stringify({
      fn: "popular-books",
      total: results.length,
      analyses: analysesRes.data?.length ?? 0,
      cache_rows: cacheRes.data?.length ?? 0,
      canon_rows: canonRows.length,
      seed_rows: seedRows.length,
      fetch_path: fetchPath,
      blocklist: blocklistApplied ? "sql" : "rpc",
      ms: Math.round(performance.now() - t0),
    }));

    return new Response(JSON.stringify({ results, source: "fresh" }), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        // 5min fresh, then serve stale for an hour while revalidating in the
        // background — repeat visits paint the autocomplete index instantly.
        "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=3600",
        ETag: etag,
      },
    });
  } catch (err) {
    // 2026-09-22 (daily backend audit): was returning String(err) straight to
    // the client -- an information-disclosure gap this function shared with
    // search-books (see that file's matching note). Every other sibling
    // function already returns a fixed generic message on the fatal path;
    // full detail still goes to console.error for debugging.
    console.error("popular-books error:", err);
    return new Response(JSON.stringify({ results: [], error: "Unexpected server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
