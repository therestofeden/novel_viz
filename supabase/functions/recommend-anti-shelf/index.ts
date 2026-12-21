// Anti-Shelf recommender.
// Reads a signed-in user's shelf, fetches cached DNA for each book,
// and asks Gemini for either "similar" or "stretch/contrast" picks.
// Result is cached per (user_id, shelf_signature, mode) and frozen
// until the user explicitly regenerates.
//
// 2026-12-21 (Stefano: it must not update every time, that gets too
// expensive): Gemini now runs ONLY for force=true, i.e. when the reader taps
// the button. Opening the page returns the last saved picks for that tab,
// with stale=true if the shelf or the reader's signals changed since, or
// payload=null if there are none yet. It used to look up the exact shelf
// signature, so adding one book, tuning one axis or one thumbs-up meant a new
// paid generation on the next visit, per tab.

import { createClient } from "jsr:@supabase/supabase-js@2";
import { geminiFetchWithFallback, MODEL, GEMINI_FAILURE_REASON_HEADER, describeGeminiFailure } from "../_shared/gemini.ts";
import { buildCorsHeaders } from "../_shared/cors.ts";
import { raceRateLimitHit } from "../_shared/rate-limit.ts";
import { readJsonBodyBounded, PayloadTooLargeError } from "../_shared/body-limit.ts";
import { getClientIp } from "../_shared/client-ip.ts";
import { DISCOVERY_GUARDRAIL_PROMPT, filterBlocked } from "../_shared/guardrails.ts";
import { withoutShelved } from "../_shared/saved-picks.ts";

// liked/disliked (100*300) + blocked_authors (100*200) + blocked_tags
// (100*100) legitimately tops out ~90KB; rounded up for JSON overhead.
const MAX_BODY_BYTES = 150_000;

const ROUTE = "recommend-anti-shelf";
// New picks a reader can ask for per day on the shared key (both tabs together).
const DAILY_LIMIT = 4;

// ---------- DB call timeout ----------
// This function makes six direct Supabase reads (shelf_books, feedback,
// overrides, the cache lookup, the novel_analyses DNA fetch, plus the final
// upsert) and every one used to be a bare `await` with no ceiling -- unlike
// search-books/popular-books/health, which each got this fixed in earlier
// daily-backend audits (2026-09-10, 2026-09-19). A stalled Postgres
// connection on any of these would hang the whole request indefinitely.
// Most reads here are best-effort/cache lookups the caller already treats as
// tolerant of an empty result, so timing out is safe to treat like a
// genuine empty result -- fail-open, same shape as popular-books'
// withTimeout. The one exception is the shelf_books read: its absence
// currently means "add a book to your shelf first" (a 400 that tells the
// user to take an action that won't actually fix a DB stall), so a timeout
// there uses the DB_TIMED_OUT sentinel instead, returning a retryable 503.
const DB_READ_TIMEOUT_MS = 3000;
const DB_TIMED_OUT = Symbol("db-timed-out");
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
async function withTimeoutOrSentinel<T>(promise: PromiseLike<T>, timeoutMs = DB_READ_TIMEOUT_MS): Promise<T | typeof DB_TIMED_OUT> {
  return withTimeout(promise, DB_TIMED_OUT as unknown as T | typeof DB_TIMED_OUT, timeoutMs) as Promise<T | typeof DB_TIMED_OUT>;
}

type Mode = "similar" | "stretch";

const recommendationsTool = {
  type: "function",
  function: {
    name: "render_recommendations",
    description:
      "Return a list of book recommendations for a reader, based on the DNA of books they already love.",
    parameters: {
      type: "object",
      properties: {
        mode: { type: "string", enum: ["similar", "stretch"] },
        rationale: {
          type: "string",
          description:
            "One short editorial sentence describing the throughline of these picks, written in the voice of a literary editor.",
        },
        recommendations: {
          type: "array",
          minItems: 6,
          maxItems: 10,
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              author: { type: "string" },
              one_liner: {
                type: "string",
                description: "One sharp editorial sentence on why this fits the reader.",
              },
              tags: {
                type: "array",
                items: { type: "string" },
                description: "2-4 short thematic tags (e.g. 'fragmented memory', 'Southern Gothic').",
              },
              echoes: {
                type: "array",
                items: { type: "string" },
                description:
                  "Up to 3 titles from the user's shelf that this pick resonates with or deliberately diverges from.",
              },
            },
            required: ["title", "author", "one_liner", "tags", "echoes"],
            // additionalProperties: false — omitted: Gemini OpenAI-compat endpoint rejects this field with 400
          },
        },
      },
      required: ["mode", "rationale", "recommendations"],
      // additionalProperties: false — omitted: Gemini OpenAI-compat endpoint rejects this field with 400
    },
  },
};

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function shelfSignature(
  books: { cache_key: string }[],
  liked: string[] = [],
  disliked: string[] = [],
  blockedAuthors: string[] = [],
  blockedTags: string[] = [],
): Promise<string> {
  // Reader signal is part of the cache key — changing it should produce fresh picks on next force.
  const sortedBooks = [...books].map((b) => b.cache_key.trim().toLowerCase()).sort();
  const norm = (xs: string[]) => [...new Set(xs.map((x) => (x || "").toLowerCase().trim()).filter(Boolean))].sort();
  const parts = [
    sortedBooks.join("|"),
    "L:" + norm(liked).join(","),
    "D:" + norm(disliked).join(","),
    "BA:" + norm(blockedAuthors).join(","),
    "BT:" + norm(blockedTags).join(","),
  ];
  return sha256Hex(parts.join("::"));
}


async function hashIp(ip: string): Promise<string> {
  const salt = Deno.env.get("GEMINI_API_KEY") || "fallback-salt";
  return sha256Hex(`${salt}::${ip}`);
}

// ---------- In-flight deduplication ----------
// Maps dedupKey (user_id|shelf_signature|mode) -> Promise that resolves
// when the Gemini call for that exact combination completes. Fifth
// instance of this pattern in this codebase -- see analyze-novel
// (2026-07-02), dna-consensus (2026-07-19), recommend-by-dna
// (2026-07-20), and takeaways (2026-10-05, same pass as this file).
// In-process/per-isolate only -- same accepted limitation as the others.
const inFlight = new Map<string, Promise<void>>();

Deno.serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Sign in required" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Parse body first so we can read the user-supplied Gemini key (BYOK).
    let body: any;
    try {
      body = await readJsonBodyBounded(req, MAX_BODY_BYTES);
    } catch (e) {
      if (e instanceof PayloadTooLargeError) {
        return new Response(JSON.stringify({ error: e.message }), {
          status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      body = {};
    }

    // Keep-warm ping: return immediately before touching DB or Gemini.
    if (body?.is_warmup) return new Response("ok", { status: 200, headers: corsHeaders });

    const mode: Mode = body?.mode === "stretch" ? "stretch" : "similar";
    const force: boolean = !!body?.force;
    // Cap both array length AND per-item length: these strings (book titles,
    // author names, tags) get embedded directly into the Gemini prompt, so
    // an array of 100 megabyte-sized strings would still be a single-request
    // cost/DoS vector even with the count cap alone.
    const capStrings = (arr: unknown, maxItems: number, maxLen: number): string[] =>
      Array.isArray(arr)
        ? arr.slice(0, maxItems).map((s) => String(s).slice(0, maxLen))
        : [];
    const liked: string[] = capStrings(body?.liked, 100, 300);
    const disliked: string[] = capStrings(body?.disliked, 100, 300);
    const blockedAuthors: string[] = capStrings(body?.blocked_authors, 100, 200);
    const blockedTags: string[] = capStrings(body?.blocked_tags, 100, 100);

    // BYOK: prefer the user's own Gemini key; fall back to the shared server key.
    const lovableKey = (typeof body?.gemini_key === "string" && body.gemini_key.trim())
      ? body.gemini_key.trim()
      : Deno.env.get("GEMINI_API_KEY");
    // Whether lovableKey above is the shared server key or a BYOK key —
    // threaded through so the shared circuit breaker/daily budget guard
    // never block or get tripped by a reader's own personal key.
    const isServerKey = !(typeof body?.gemini_key === "string" && body.gemini_key.trim());

    if (!lovableKey) {
      return new Response(JSON.stringify({ error: "NovelViz can't make recommendations right now. Please try again later." }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify the user
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: "Invalid session" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;

    // Service-role client for cache + cross-table reads
    const admin = createClient(supabaseUrl, serviceKey);

    // Pull the user's shelf
    const shelfRes = await withTimeoutOrSentinel(
      admin
        .from("shelf_books")
        .select("cache_key, title, author")
        .eq("user_id", userId),
    );
    if (shelfRes === DB_TIMED_OUT) {
      // Distinct from "shelf genuinely empty" below — a retryable 503, not a
      // 400 telling the user to add a book that won't fix a DB stall.
      return new Response(JSON.stringify({ error: "Temporary server error." }), {
        status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: shelfBooks, error: shelfErr } = shelfRes as { data: any[] | null; error: any };

    if (shelfErr) throw shelfErr;
    if (!shelfBooks || shelfBooks.length === 0) {
      return new Response(
        JSON.stringify({ error: "Add at least one book to your shelf first." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Pull persisted feedback rows so we can resolve rec_keys back to title/author for the prompt
    const { data: feedbackRows } = await withTimeout(
      admin
        .from("recommendation_feedback")
        .select("rec_key, title, author, signal")
        .eq("user_id", userId),
      { data: [], error: null } as any,
    );

    // Pull the user's own DNA overrides for shelf books.
    // axis_overrides stores effective scores { [axisId]: number }.
    const { data: overrideRows } = await withTimeout(
      admin
        .from("book_overrides")
        .select("cache_key, axis_overrides")
        .eq("user_id", userId)
        .in("cache_key", shelfBooks.map((b) => b.cache_key)),
      { data: [], error: null } as any,
    );

    const overrideByKey = new Map<string, Record<string, number>>();
    for (const row of overrideRows ?? []) {
      if (row.axis_overrides && typeof row.axis_overrides === "object") {
        overrideByKey.set(row.cache_key, row.axis_overrides as Record<string, number>);
      }
    }

    const fbByKey = new Map<string, { title: string; author: string; signal: number }>();
    for (const r of feedbackRows ?? []) fbByKey.set(r.rec_key, r);

    // Stable string of all user DNA overrides, included in the signature so
    // the recommendation cache invalidates whenever the user edits any axis.
    const overridesDigest = JSON.stringify(
      [...overrideByKey.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, Object.entries(v).sort(([a], [b]) => a.localeCompare(b))]),
    );

    const signature = await shelfSignature(
      shelfBooks,
      liked,
      disliked,
      blockedAuthors,
      [...blockedTags, overridesDigest],
    );

    // Opening the page: the latest saved picks, whatever the shelf looks like
    // now. Every path out of this block returns, so it can never reach Gemini.
    if (!force) {
      const savedRes = await withTimeoutOrSentinel(
        admin
          .from("shelf_recommendations")
          .select("id, recommendations, source_titles, created_at, shelf_signature")
          .eq("user_id", userId)
          .eq("mode", mode)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      );
      if (savedRes === DB_TIMED_OUT || (savedRes as any).error) {
        // Not "no picks yet": that would invite the reader to pay for new ones.
        return new Response(JSON.stringify({ error: "Couldn't load your picks. Please try again." }), {
          status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const cached = (savedRes as { data: any }).data;

      if (cached) {
        // bump last_accessed_at, fire-and-forget
        admin
          .from("shelf_recommendations")
          .update({ last_accessed_at: new Date().toISOString() })
          .eq("id", cached.id)
          .then(() => {});
        return new Response(
          JSON.stringify({
            cached: true,
            stale: cached.shelf_signature !== signature,
            mode,
            payload: withoutShelved(cached.recommendations, shelfBooks),
            source_titles: cached.source_titles,
            generated_at: cached.created_at,
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      return new Response(
        JSON.stringify({ cached: false, mode, payload: null, generated_at: null }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // ---------- Dedup: coalesce concurrent requests for the same (user, shelf, mode) ----------
    // The cache above is keyed on (user_id, shelf_signature, mode), so two
    // tabs/devices for the same reader -- or a double-click on "Regenerate"
    // (force=true skips the cache read above entirely) -- can each start an
    // independent, Gemini-billing copy of the exact same generation. Same
    // bug class analyze-novel (2026-07-02), dna-consensus (2026-07-19), and
    // recommend-by-dna (2026-07-20) already guard against; fixed here and in
    // takeaways (2026-10-05 daily backend audit) in the same pass, closing
    // the last two of this app's five Gemini-calling functions.
    const dedupKey = `${userId}|${signature}|${mode}`;
    if (inFlight.has(dedupKey)) {
      await inFlight.get(dedupKey);
      const { data: freshRec } = await withTimeout(
        admin
          .from("shelf_recommendations")
          .select("recommendations, source_titles, created_at")
          .eq("user_id", userId)
          .eq("shelf_signature", signature)
          .eq("mode", mode)
          .maybeSingle(),
        { data: null, error: null } as any,
      );
      if (freshRec?.recommendations) {
        console.log(JSON.stringify({ fn: "recommend-anti-shelf", outcome: "dedup_hit", mode }));
        return new Response(
          JSON.stringify({
            cached: true,
            mode,
            payload: freshRec.recommendations,
            source_titles: freshRec.source_titles,
            generated_at: freshRec.created_at,
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      // The in-flight call didn't leave a usable result (e.g. Gemini failed
      // with nothing to fall back on) -- fall through and generate
      // independently, same as every other instance of this pattern.
    }

    // Register this request as the in-flight owner for this exact
    // (user, shelf, mode) combination -- released in the `finally` below,
    // which wraps the rate-limit gate through the final response, so every
    // exit path (success, AI error, or an unexpected throw caught by the
    // outer handler) still releases the slot.
    let resolveInFlight!: () => void;
    inFlight.set(dedupKey, new Promise<void>((res) => { resolveInFlight = res; }));

    try {

    // Rate limit: 20 generations / hour / IP, AND 20/hour plus DAILY_LIMIT per
    // day per authenticated user ID. IP-only limiting lets a signed-in user bypass the cap by
    // cycling IPs/VPNs while staying logged into the same account. hashIp()
    // is a generic salted-SHA256 helper (name predates this use) — reused
    // here to hash the user's UUID into its own counter bucket under a
    // distinct route key.
    const ip = getClientIp(req);
    const ipHash = await hashIp(ip);
    const userIdHash = await hashIp(userId);
    try {
      // Atomic check-and-record per bucket (rate_limit_hit) — closes the
      // parallel-burst race that let one client exceed 20/h of Gemini calls.
      const [ipHit, userHit] = await Promise.all([
        raceRateLimitHit(admin.rpc("rate_limit_hit", {
          p_ip_hash: ipHash, p_route: ROUTE, p_is_prefetch: false, p_hour_limit: 20,
        })),
        raceRateLimitHit(admin.rpc("rate_limit_hit", {
          p_ip_hash: userIdHash, p_route: `${ROUTE}:user`, p_is_prefetch: false, p_hour_limit: 20,
          // A reader on their own key spends their own quota.
          ...(isServerKey ? { p_day_limit: DAILY_LIMIT } : {}),
        })),
      ]);
      if ((ipHit && !ipHit.allowed) || (userHit && !userHit.allowed)) {
        return new Response(
          JSON.stringify({
            error: userHit?.reason === "day"
              ? "That's all the new picks for today. You can ask again tomorrow."
              : "That's a lot of new picks in an hour. Please try again a little later.",
          }),
          {
            status: 429,
            headers: {
              ...corsHeaders, "Content-Type": "application/json",
              "Retry-After": userHit?.reason === "day" ? "86400" : "3600",
            },
          },
        );
      }
    } catch {
      // fail open
    }

    // Pull cached DNAs for shelf books (best-effort; some may be missing)
    const cacheKeys = shelfBooks.map((b) => b.cache_key);
    const { data: dnas } = await withTimeout(
      admin
        .from("novel_analyses")
        .select("cache_key, title, author, analysis")
        .in("cache_key", cacheKeys),
      { data: [], error: null } as any,
    );

    const dnaByKey = new Map<string, any>();
    (dnas || []).forEach((d: any) => dnaByKey.set(d.cache_key, d));

    // Build a compact DNA digest for the prompt (cap to keep tokens reasonable).
    // For each book we now include the 12-axis DNA profile, applying the user's
    // own overrides so recommendations respond to their reading fingerprint.
    const digest = shelfBooks.slice(0, 12).map((b) => {
      const d = dnaByKey.get(b.cache_key);
      const a: any = d?.analysis;
      const themes = a?.summary?.slice(0, 200) || "—";
      const userOverrides: Record<string, number> = overrideByKey.get(b.cache_key) ?? {};

      // Merge user overrides into the base DNA axes.
      const baseAxes: Array<{ id: string; score: number }> = Array.isArray(a?.dna?.axes)
        ? a.dna.axes
        : [];
      const effectiveAxes = baseAxes.map((ax: { id: string; score: number }) => ({
        id: ax.id,
        score: typeof userOverrides[ax.id] === "number" ? userOverrides[ax.id] : ax.score,
      }));

      const dnaStr =
        effectiveAxes.length > 0
          ? effectiveAxes.map((ax) => `${ax.id}:${Math.round(ax.score)}`).join(" · ")
          : "—";

      const hasOverrides = Object.keys(userOverrides).length > 0;

      return {
        title: b.title,
        author: b.author || "Unknown",
        summary: themes,
        dna: dnaStr,
        userAdjusted: hasOverrides,
      };
    });

    const sourceList = digest.map((d) => `${d.title}${d.author ? " — " + d.author : ""}`);

    const modeBrief =
      mode === "similar"
        ? "Recommend books that resonate deeply with the structural and thematic DNA of the shelf — same emotional register, comparable narrative architecture, kindred preoccupations. The reader should feel: 'These belong with my collection.'"
        : "Recommend STRETCH picks that intentionally diverge from the shelf's DNA — different lane structures, different cultural traditions, different relational geometries — while still being books a thoughtful reader of the above would find genuinely rewarding. The reader should feel: 'I would never have picked this myself, but it's exactly what I needed.'";

    const systemPrompt = `You are the literary editor of a discerning indie magazine. You recommend books — fiction and non-fiction alike — with editorial precision. Never generic bestsellers, never pandering. Each pick must feel hand-chosen.

Rules:
- NEVER recommend books that are already on the reader's shelf.
- Match the shelf's centre of gravity: if it leans non-fiction, recommend mostly non-fiction; if fiction, mostly fiction; if mixed, mix accordingly.
- Real, verifiable books and authors only. No fabrications.
- Be specific in your one-liners — name the actual texture of the book, not vague praise.`;

    // Resolve liked / disliked rec_keys back to readable "Title — Author" lines
    const resolveSignal = (keys: string[]) =>
      keys
        .map((k) => fbByKey.get(k))
        .filter(Boolean)
        .map((r) => `${r!.title}${r!.author ? " — " + r!.author : ""}`)
        .slice(0, 20);
    const likedTitles = resolveSignal(liked);
    const dislikedTitles = resolveSignal(disliked);

    const signalSection =
      likedTitles.length || dislikedTitles.length || blockedAuthors.length || blockedTags.length
        ? `

READER SIGNAL (use this to refine — do NOT recommend any book by a blocked author or carrying a blocked tag):
${likedTitles.length ? "LIKED past picks (lean toward this register): " + likedTitles.join("; ") : ""}
${dislikedTitles.length ? "DISLIKED past picks (steer away from this register): " + dislikedTitles.join("; ") : ""}
${blockedAuthors.length ? "BLOCKED authors (never recommend): " + blockedAuthors.join("; ") : ""}
${blockedTags.length ? "BLOCKED tags (avoid these vibes): " + blockedTags.join("; ") : ""}`
        : "";

    const userPrompt = `READER'S SHELF (${digest.length} books):

${digest
  .map(
    (d, i) =>
      `${i + 1}. ${d.title} — ${d.author}${d.userAdjusted ? " ★ reader-adjusted DNA" : ""}
   DNA (0=low, 100=high): ${d.dna}
   Notes: ${d.summary}`,
  )
  .join("\n\n")}
${signalSection}

TASK: ${modeBrief}

Use the DNA profiles above as the primary signal for matching. Books marked ★ have reader-adjusted DNA — weight those axes more heavily as they reflect the reader's actual perception, not just the text's surface properties.

Return 6–10 recommendations via the render_recommendations tool. For each pick, fill 'echoes' with the 1–3 shelf titles it most directly relates to (similar mode) or contrasts against (stretch mode).

${DISCOVERY_GUARDRAIL_PROMPT}`;

    // Call Gemini
    const aiRes = await geminiFetchWithFallback(admin, lovableKey, {
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      tools: [recommendationsTool],
      tool_choice: { type: "function", function: { name: "render_recommendations" } },
    }, undefined, isServerKey);

    if (aiRes.status === 429 || aiRes.status === 503) {
      // Reason first — a depleted-billing 429 and a genuine capacity 429 both
      // land here, but only one of them is fixed by "try again shortly".
      // See _shared/gemini.ts's classifyGeminiFailure/describeGeminiFailure.
      const reason = aiRes.headers.get(GEMINI_FAILURE_REASON_HEADER) ?? undefined;
      const text = await aiRes.text().catch(() => "");
      console.error("AI gateway error", aiRes.status, reason, text);
      return new Response(
        JSON.stringify({ error: describeGeminiFailure(reason) ?? "AI is rate-limited. Try again shortly.", reason }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    if (aiRes.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!aiRes.ok) {
      const text = await aiRes.text();
      const reason = aiRes.headers.get(GEMINI_FAILURE_REASON_HEADER) ?? undefined;
      console.error("AI gateway error", aiRes.status, reason, text);
      return new Response(JSON.stringify({ error: describeGeminiFailure(reason) ?? "AI request failed", reason }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiJson = await aiRes.json();
    const toolCall = aiJson?.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall?.function?.arguments) {
      return new Response(JSON.stringify({ error: "AI returned no recommendations" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let parsed: any;
    try {
      parsed = JSON.parse(toolCall.function.arguments);
    } catch {
      return new Response(JSON.stringify({ error: "Malformed AI output" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Filter out shelf overlap, blocked authors, and blocked tags
    const shelfTitles = new Set(
      shelfBooks.map((b) => `${b.title.trim().toLowerCase()}|${(b.author || "").trim().toLowerCase()}`),
    );
    const blockedAuthorSet = new Set(blockedAuthors.map((a) => a.toLowerCase().trim()));
    const blockedTagSet = new Set(blockedTags.map((t) => t.toLowerCase().trim()));
    if (Array.isArray(parsed.recommendations)) {
      parsed.recommendations = parsed.recommendations.filter((r: any) => {
        const k = `${(r.title || "").trim().toLowerCase()}|${(r.author || "").trim().toLowerCase()}`;
        if (!r.title || shelfTitles.has(k)) return false;
        if (blockedAuthorSet.has((r.author || "").toLowerCase().trim())) return false;
        const tags: string[] = Array.isArray(r.tags) ? r.tags : [];
        if (tags.some((t) => blockedTagSet.has((t || "").toLowerCase().trim()))) return false;
        return true;
      });
      // 2026-11-18: discovery guardrails. Never suggest a blocked book.
      parsed.recommendations = await filterBlocked(admin, parsed.recommendations);
    }

    // Upsert cache
    const { error: upsertErr } = await withTimeout(
      admin
        .from("shelf_recommendations")
        .upsert(
          {
            user_id: userId,
            shelf_signature: signature,
            mode,
            recommendations: parsed,
            source_titles: sourceList,
            model: MODEL,
            last_accessed_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
          },
          { onConflict: "user_id,shelf_signature,mode" },
        ),
      { error: new Error("shelf_recommendations upsert timed out") } as any,
    );
    if (upsertErr) console.error("Cache upsert failed", upsertErr);

    return new Response(
      JSON.stringify({
        cached: false,
        mode,
        payload: parsed,
        source_titles: sourceList,
        generated_at: new Date().toISOString(),
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );

    } finally {
      resolveInFlight();
      inFlight.delete(dedupKey);
    }
  } catch (err) {
    console.error("recommend-anti-shelf fatal", err);
    return new Response(JSON.stringify({ error: "Unexpected server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
