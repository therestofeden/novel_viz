// recommend-by-dna
// Takes a book's title/author/bookType and a DNA axes array (with user overrides
// already applied) and returns a single Recommendation from Gemini.
// Called by BookDNA.tsx whenever the user saves a perturbed DNA.

import { createClient } from "jsr:@supabase/supabase-js@2";
import { geminiFetchWithFallback, MODEL, GEMINI_FAILURE_REASON_HEADER, describeGeminiFailure } from "../_shared/gemini.ts";
import { buildCorsHeaders } from "../_shared/cors.ts";
import { raceRateLimitHit } from "../_shared/rate-limit.ts";
import { readJsonBodyBounded, PayloadTooLargeError } from "../_shared/body-limit.ts";
import { getClientIp } from "../_shared/client-ip.ts";
import { DISCOVERY_GUARDRAIL_PROMPT, guardRecommendation } from "../_shared/guardrails.ts";

// title/author/bookType (<=300/200/100 chars) + up to 30 axes — small.
const MAX_BODY_BYTES = 20_000;

// ---------- DB call timeout ----------
// Both direct Supabase reads below (the cache lookup and the dedup re-read)
// used to be bare `await`s with no ceiling -- unlike search-books/
// popular-books/health, which each got this fixed in earlier daily-backend
// audits (2026-09-10, 2026-09-19). This function is "the single
// highest-frequency request in the app" per the in-flight-dedup comment
// below (every slider drag, debounced only 1s client-side), so a stalled
// Postgres connection on either read would hang that entire request path
// indefinitely instead of failing fast. Both call sites are cache reads the
// caller already treats as tolerant of a miss (falls through to a fresh
// Gemini call), so a timeout is safe to treat exactly like a genuine cache
// miss -- fail-open, same shape as popular-books' withTimeout.
const DB_READ_TIMEOUT_MS = 3000;
async function withTimeout<T>(promise: PromiseLike<T>, fallback: T, timeoutMs = DB_READ_TIMEOUT_MS): Promise<T> {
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

// ---------- Rate limiting ----------
const ROUTE = "recommend-by-dna";
const RATE_LIMIT = 30; // requests per hour per IP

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

// ---------- DNA point cache ----------
// Every drag of a slider produces a slightly different axes vector, so exact-
// match caching would almost never hit. Round each axis to the nearest 5 and
// build a stable signature from it — coarse enough that repeat visits to
// "roughly the same point" (including the crowd-consensus point computed by
// dna-consensus) reuse a cached recommendation instead of re-calling Gemini,
// fine enough that a real slider move still produces a different match.
function buildAxesSignature(axes: Array<{ id: string; score: number }>): string {
  return axes
    .map((a) => ({ id: a.id, score: Math.round(a.score / 5) * 5 }))
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((a) => `${a.id}:${a.score}`)
    .join("|");
}

function buildCacheKeyFallback(title: string, author?: string): string {
  const t = title.trim().toLowerCase().replace(/\s+/g, " ");
  const a = (author ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  return `v3|${t}||${a}`;
}

// ---------- In-flight deduplication ----------
// Maps `${cacheKey}|${axesSignature}` -> Promise that resolves when that
// exact quantized DNA point's recommendation finishes computing. Unlike
// dna-consensus (one consensus per book, any concurrent call is fungible),
// two concurrent recommend-by-dna calls for the SAME book but DIFFERENT axes
// are genuinely different requests and must not be coalesced -- so the key
// includes the axes signature, not just the cache key. A concurrent call for
// the exact same point can always safely piggyback on whichever computation
// is already running instead of starting its own independent (and
// Gemini-billing) copy. This function's own comment above already flags it
// as "the single highest-frequency request in the app" (every slider drag,
// debounced only 1s client-side), yet it never got the in-flight dedup
// analyze-novel (2026-07-02) and dna-consensus (2026-07-19) both have --
// added 2026-07-20 (daily backend audit), same bug class, third instance in
// this codebase. In-process/per-isolate only -- same accepted limitation as
// the other two.
const inFlight = new Map<string, Promise<void>>();

// ---------- Tool ----------

const recommendationTool = {
  type: "function",
  function: {
    name: "render_dna_recommendation",
    description: "Return a single book recommendation whose DNA best matches the provided profile.",
    parameters: {
      type: "object",
      properties: {
        title: { type: "string" },
        author: { type: "string" },
        similarity: {
          type: "number",
          description: "0-100 estimated DNA similarity. Most good matches land 70-88.",
        },
        why: {
          type: "string",
          description: "1-2 sentences explaining why a fan of this DNA would love the recommendation.",
        },
        shared_axes: {
          type: "array",
          items: { type: "string" },
          description: "3-5 axis IDs where both books score within ~15 of each other.",
        },
        divergent_axes: {
          type: "array",
          items: { type: "string" },
          description: "1-3 axis IDs where the recommendation differs most — what makes it a fresh read.",
        },
      },
      required: ["title", "author", "similarity", "why", "shared_axes", "divergent_axes"],
      // additionalProperties: false — omitted: Gemini OpenAI-compat endpoint rejects this field with 400
    },
  },
};

// ---------- Handler ----------

Deno.serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {

  let body: any;
  try {
    body = await readJsonBodyBounded(req, MAX_BODY_BYTES);
  } catch (e) {
    if (e instanceof PayloadTooLargeError) {
      return new Response(JSON.stringify({ error: e.message }), {
        status: 413,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify({ error: "Invalid JSON" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (body?.is_warmup) return new Response("ok", { status: 200, headers: corsHeaders });

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const { title, author, bookType, axes, cacheKey: rawCacheKey, gemini_key: userKey } = body ?? {};

  if (!title || !Array.isArray(axes) || axes.length === 0) {
    return new Response(JSON.stringify({ error: "title and axes are required" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // ---------- Input size caps ----------
  // title/author/bookType and axis labels get embedded into the Gemini
  // prompt. Without a cap, one request could smuggle an oversized payload
  // into a single prompt against the shared server key. Limits are generous
  // for any real book title or DNA axis set (the app never sends >~10 axes).
  const tooLong = (v: unknown, max: number) => typeof v === "string" && v.length > max;
  if (tooLong(title, 300) || tooLong(author, 200) || tooLong(bookType, 100)) {
    return new Response(JSON.stringify({ error: "One or more fields exceed the maximum allowed length" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  if (axes.length > 30 || axes.some((ax: any) => tooLong(ax?.id, 100))) {
    return new Response(JSON.stringify({ error: "Axes payload too large" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const cacheKey = typeof rawCacheKey === "string" && rawCacheKey.trim()
    ? rawCacheKey.trim()
    : buildCacheKeyFallback(title, author);
  const axesSignature = buildAxesSignature(axes as Array<{ id: string; score: number }>);

  // ---------- Cache-first: skip the rate-limit RPC AND Gemini entirely on a hit ----------
  // Slider drags are quantized (nearest 5), so this is the single highest-
  // frequency request in the app — most drags land on an already-seen point.
  // Checking the cache before the rate-limit round trip (which analyze-novel
  // already does, but this function didn't) means a cache hit costs exactly
  // one DB read instead of two, and never counts against a user's budget.
  const { data: cachedRec } = await withTimeout(
    admin
      .from("dna_recommendation_cache")
      .select("id, recommendation, hit_count")
      .eq("cache_key", cacheKey)
      .eq("axes_signature", axesSignature)
      .maybeSingle(),
    { data: null, error: null } as any,
  );

  if (cachedRec?.recommendation) {
    admin
      .from("dna_recommendation_cache")
      .update({ hit_count: (cachedRec.hit_count ?? 0) + 1, last_accessed_at: new Date().toISOString() })
      .eq("id", cachedRec.id)
      .then(() => {}, (e: any) => console.error("dna_recommendation_cache hit-bump error:", e));

    return new Response(JSON.stringify({ recommendation: cachedRec.recommendation, cached: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // 2026-12-21: a page opening with a saved take asks only for a stored answer.
  // A new recommendation is paid for only when the reader moves something.
  if (body?.cached_only === true) {
    return new Response(JSON.stringify({ recommendation: null, cached: false }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // ---------- Dedup: coalesce concurrent calls for the same exact DNA point ----------
  // A genuine cache miss above doesn't mean no one else is computing this
  // exact point right now -- the 1s client debounce only stops one browser
  // tab from re-firing itself; it does nothing for two different readers (or
  // two tabs) converging on the same quantized point at once. Piggyback on
  // whichever call is already in flight instead of starting a second,
  // independent (and Gemini-billing) copy.
  const dedupKey = `${cacheKey}|${axesSignature}`;
  if (inFlight.has(dedupKey)) {
    await inFlight.get(dedupKey);
    const { data: fresh } = await withTimeout(
      admin
        .from("dna_recommendation_cache")
        .select("recommendation")
        .eq("cache_key", cacheKey)
        .eq("axes_signature", axesSignature)
        .maybeSingle(),
      { data: null, error: null } as any,
    );
    if (fresh?.recommendation) {
      console.log(JSON.stringify({ fn: "recommend-by-dna", outcome: "dedup_hit", cache_key: cacheKey }));
      return new Response(JSON.stringify({ recommendation: fresh.recommendation, cached: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // The in-flight call didn't leave a usable result (e.g. Gemini failed
    // with nothing to fall back on) -- fall through and compute
    // independently, exactly as if no dedup had happened at all.
  }

  // ---------- Rate-limit gate (only reached on a genuine cache miss) ----------
  const ip = getClientIp(req);
  const ipHash = await hashIp(ip);
  // Atomic check-and-record (rate_limit_hit): a parallel burst can no longer
  // all read the same count and slip past the cap into paid Gemini calls.
  const rlHit = await raceRateLimitHit(admin.rpc("rate_limit_hit", {
    p_ip_hash: ipHash, p_route: ROUTE, p_is_prefetch: false, p_hour_limit: RATE_LIMIT,
  }));
  if (rlHit && !rlHit.allowed) {
    return new Response(
      JSON.stringify({ error: "Rate limit exceeded. Please wait before requesting more DNA recommendations." }),
      { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  // Register this call as the in-flight owner for this exact DNA point --
  // covers the Gemini call + cache write below via try/finally, so every
  // exit path (success, AI-error, malformed-output, or an unexpected throw
  // caught by the outer handler) still releases the slot.
  let resolveInFlight!: () => void;
  inFlight.set(dedupKey, new Promise<void>((res) => { resolveInFlight = res; }));

  try {

  const GEMINI_API_KEY =
    typeof userKey === "string" && userKey.trim()
      ? userKey.trim()
      : Deno.env.get("GEMINI_API_KEY");
  // Whether GEMINI_API_KEY above is the shared server key or a BYOK key —
  // threaded through so the shared circuit breaker/daily budget guard never
  // block or get tripped by a reader's own personal key.
  const isServerKey = !(typeof userKey === "string" && userKey.trim());

  if (!GEMINI_API_KEY) {
    return new Response(
      JSON.stringify({ error: "NovelViz can't make recommendations right now. Please try again later." }),
      { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  const axesStr = (axes as Array<{ id: string; score: number }>)
    .map((a) => `  ${a.id}: ${Math.round(a.score)}/100`)
    .join("\n");

  const type = bookType === "nonfiction" ? "non-fiction" : "fiction";

  const systemPrompt = `You are a literary scholar and expert book recommender covering both fiction and non-fiction. Given a book's 12-axis DNA profile, recommend ONE different book (different author if possible) from the literary canon whose DNA best matches. The recommendation must be a real, verifiable book. ${DISCOVERY_GUARDRAIL_PROMPT}`;

  const userPrompt = `Book: "${title}"${author ? ` by ${author}` : ""} (${type})

DNA profile (0 = low pole, 100 = high pole):
${axesStr}

Recommend the single best DNA neighbour from the canon.`;

  const res = await geminiFetchWithFallback(admin, GEMINI_API_KEY, {
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    tools: [recommendationTool],
    tool_choice: { type: "function", function: { name: "render_dna_recommendation" } },
  }, undefined, isServerKey);

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const reason = res.headers.get(GEMINI_FAILURE_REASON_HEADER) ?? undefined;
    console.error("Gemini error", res.status, reason, text);
    return new Response(JSON.stringify({ error: describeGeminiFailure(reason) ?? `AI error ${res.status}`, reason }), {
      status: res.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const data = await res.json();
  const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
  if (!toolCall?.function?.arguments) {
    return new Response(JSON.stringify({ error: "AI returned no recommendation" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  let recommendation: unknown;
  try {
    recommendation = JSON.parse(toolCall.function.arguments);
  } catch {
    return new Response(JSON.stringify({ error: "Malformed AI output" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // 2026-11-18: discovery guardrails. A pick that names a blocked book comes
  // back with hidden: true (the client skips it). The cache write below is
  // guarded again by a database trigger.
  recommendation = await guardRecommendation(admin, recommendation as { title?: unknown; author?: unknown });

  // Write-through: the NEXT visitor (or the consensus recompute) who lands on
  // this exact quantized DNA point for this book skips Gemini entirely.
  // ignoreDuplicates — a race between two callers hitting the same new point
  // silently no-ops on the loser; both already have their own result in hand.
  admin
    .from("dna_recommendation_cache")
    .upsert(
      { cache_key: cacheKey, axes_signature: axesSignature, recommendation, model: MODEL },
      { onConflict: "cache_key,axes_signature", ignoreDuplicates: true },
    )
    .then(() => {}, (e: any) => console.error("dna_recommendation_cache write error:", e));

  return new Response(JSON.stringify({ recommendation, cached: false }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

  } finally {
    resolveInFlight();
    inFlight.delete(dedupKey);
  }

  } catch (err) {
    console.error(JSON.stringify({ fn: "recommend-by-dna", error: err instanceof Error ? err.message : String(err) }));
    return new Response(JSON.stringify({ error: "Temporary server error." }), {
      status: 503,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
