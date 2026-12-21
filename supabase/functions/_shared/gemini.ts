// Shared Gemini fetch-with-fallback + circuit breaker, used by all 5 AI edge
// functions (analyze-novel, takeaways, recommend-anti-shelf, recommend-by-dna,
// dna-consensus).
//
// Consolidated 2026-07-04. Previously each function carried its own
// hand-copied version of this block (~80 lines). That drift is exactly how
// the 2026-07-01 "retry on transient failure" improvement landed only in
// analyze-novel's frontend and never propagated to the other four — one of
// the reasons users still saw "AI is rate-limited" bursts elsewhere. Two
// behavioral changes over the old per-function versions:
//
// 1. The circuit breaker is now backed by a Postgres table
//    (gemini_model_circuit, via the gemini_circuit_* RPCs) instead of a
//    per-isolate in-memory Map. Supabase runs multiple concurrent isolates,
//    so the old in-memory version meant every isolate had to independently
//    "discover" an overloaded model and eat its own 2 failures before
//    learning to skip it. Now the moment ANY concurrent request trips the
//    circuit, every other one benefits immediately.
// 2. If a full pass through the fallback chain is exhausted (every model
//    429/503/timed out), retry the whole pass once more after a short delay
//    — production logs show most Gemini overload bursts resolve within a
//    few seconds. Bounded by RETRY_BUDGET_MS so a pathological all-hang first
//    pass (up to ~90s) naturally skips the second pass rather than risking
//    Supabase's ~150s wall-clock function limit.

import type { SupabaseClient } from "jsr:@supabase/supabase-js@2";

// 2026-11-17: moved to Gemini 4 Hydrogen (released 2026-11-12; $1.50/M in, $7.50/M out per
// Google's launch post, i.e. the same price as 3.6-flash). gemini-3.6-flash stays as the first
// fallback: same price, proven in prod, and it covers any model-ID or capacity problem.
export const MODEL = "gemini-4-hydrogen";
export const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";

// Fallback chain — rebuilt 2026-08-05, every member now a STABLE (GA) model.
// The previous chain ([gemini-3-flash-preview, gemini-2.5-flash,
// gemini-2.5-flash-lite]) had rotted out underneath us:
//   - The primary never left preview status. Preview models get
//     capacity-deprioritized (observed live 2026-08-05 ~03:57 UTC: TCP-stall
//     timeouts on the preview primary plus 503 "high demand" on 2.5-flash-lite
//     produced a user-facing hard-ceiling failure) and Google retires them
//     without a sunset window (gemini-3-pro-preview is already gone).
//   - Both 2.5 fallbacks are flagged "deprecated, will be shut down soon" on
//     the official models page.
// gemini-3.5-flash stays deliberately EXCLUDED, as it has been since
// 2026-07-05 (the ~$0.30/~€1 cost incidents) — its $9/M output is the most
// expensive of the family. Note gemini-3.6-flash is actually CHEAPER per
// output token ($7.50/M) at the same $1.50/M input, and per-call cost is
// bounded anyway by MAX_OUTPUT_TOKENS + the daily budget guard below.
export const MODEL_FALLBACKS = [MODEL, "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

// Per-1M-token pricing (USD), standard tier, as of 2026-08-05 — used to
// estimate real $ cost per call for the daily spend guard below. Update
// if Google changes pricing. Legacy models are kept so BYOK callers or a
// not-yet-redeployed function recording spend against an old model still
// log a real cost instead of $0.
const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  "gemini-4-hydrogen": { input: 1.50, output: 7.50 },
  "gemini-3.6-flash": { input: 1.50, output: 7.50 },
  "gemini-3.5-flash": { input: 1.50, output: 9.00 },
  "gemini-3.5-flash-lite": { input: 0.30, output: 2.50 },
  "gemini-3.1-flash-lite": { input: 0.25, output: 1.50 },
  // Legacy (previous chain, pre-2026-08-05):
  "gemini-3-flash-preview": { input: 0.50, output: 3.00 },
  "gemini-2.5-flash": { input: 0.30, output: 2.50 },
  "gemini-2.5-flash-lite": { input: 0.10, output: 0.40 },
};

export function estimateCostUsd(model: string, promptTokens: number, completionTokens: number): number {
  const pricing = MODEL_PRICING[model];
  if (!pricing) return 0; // unknown model — don't block on a pricing gap, just log $0
  return (promptTokens / 1_000_000) * pricing.input + (completionTokens / 1_000_000) * pricing.output;
}

// ---------- Failure classification ----------
//
// Added 2026-07-25. Every caller of geminiFetchWithFallback used to build
// its user-facing error message from response.status alone, which collapses
// several structurally distinct failures — a depleted-billing 429, a
// genuine Gemini capacity 429, "every circuit is already open", the 45s
// hard time ceiling, a per-model TCP stall — into one guess. Concretely
// this meant a Google Cloud billing outage (real incident, 2026-07-25:
// "Your prepayment credits are depleted") showed users "The AI service is
// overloaded right now" for ~2.5 days straight, which is both wrong and
// non-actionable (nothing about "wait a minute" helps when the fix is
// "someone needs to top up the API key").
//
// Rather than reshape the Response body — several callers pass the raw
// Gemini error body straight through to the client, or don't parse it at
// all, so mutating it risks breaking that passthrough — the reason is
// carried as a response header. Every Response this module returns or
// synthesizes sets it, so callers can build an honest message with
// `response.headers.get(GEMINI_FAILURE_REASON_HEADER)` instead of
// re-guessing from the status code.
export const GEMINI_FAILURE_REASON_HEADER = "X-Gemini-Failure-Reason";

export type GeminiFailureReason =
  | "quota_exhausted"   // billing/prepay credits or API quota genuinely out — NOT transient
  | "daily_budget"      // our own DAILY_BUDGET_USD guard tripped
  | "all_circuits_open" // every fallback model's circuit was already open
  | "hard_ceiling"      // MAX_TOTAL_MS exceeded
  | "timeout"           // a model TCP-stalled past GEMINI_TIMEOUT_MS
  | "capacity"          // genuine transient Gemini 429/503
  | "model_unavailable" // model ID unknown/retired (404) — that ONE model, not the account
  | "auth_error"        // API key rejected (invalid/revoked/wrong key type) — NOT transient
  | "client_error";     // hard 4xx unrelated to quota (bad request, etc.)

// Matches Google's own wording for a depleted prepaid/billing balance
// ("Your prepayment credits are depleted...RESOURCE_EXHAUSTED") as well as
// the more general "quota exceeded" phrasing Gemini uses for hard quota
// limits — both are permanent-until-someone-acts, unlike a capacity 429.
const QUOTA_EXHAUSTION_PATTERN = /RESOURCE_EXHAUSTED|prepayment credits|quota.*exceed/i;

// Added 2026-09-04, ahead of Google's Sept-2026 "Standard" Gemini API key
// deprecation (all Standard keys stop authenticating sometime this month —
// see novelviz-gemini-standard-key-deprecation memory). Matches Google's own
// wording for a rejected/invalid/wrong-type key across both the native and
// OpenAI-compat error shapes: "API key not valid", "API_KEY_INVALID",
// "UNAUTHENTICATED", and PERMISSION_DENIED responses that mention the key
// itself. Without this, a rejected server key would misclassify as the
// generic "client_error" bucket — same bucket as a genuinely malformed
// request — which (a) gives users a confusing "bad request" style message
// for something that is entirely our fault, and (b) gives whoever is
// debugging no fast way to grep logs for "the key died" vs. "a request was
// malformed". A 401 is unambiguous on its own; a 403 needs the pattern match
// since Gemini also returns 403 for a handful of unrelated permission cases.
const AUTH_ERROR_PATTERN = /API_KEY_INVALID|UNAUTHENTICATED|API key not valid|API key expired|invalid.{0,20}api.{0,5}key|api.{0,5}key.{0,20}invalid/i;

export function classifyGeminiFailure(status: number, body: string): GeminiFailureReason {
  if (status === 429 && QUOTA_EXHAUSTION_PATTERN.test(body)) return "quota_exhausted";
  if (status === 401 || (status === 403 && AUTH_ERROR_PATTERN.test(body))) return "auth_error";
  if (status === 429 || status >= 500) return "capacity";
  // Gemini answers 404 NOT_FOUND for a model ID it no longer (or never)
  // serves. Distinguished from other hard 4xxs because the correct reaction
  // is opposite: a bad *request* would fail identically on every model
  // (abort the chain), a retired *model* is exactly what the fallback chain
  // exists to route around (skip it, keep going). Added 2026-08-05 while
  // replacing a chain whose every member was preview/deprecated — this is
  // what lets the app survive Google's NEXT model sunset without a
  // same-day emergency redeploy.
  if (status === 404) return "model_unavailable";
  return "client_error";
}

// Shared, honest user-facing copy for the reasons that are ambiguous-by-
// status (multiple distinct causes render as the same 429/503). Returns
// null for "capacity"/"client_error"/undefined so each of the 5 AI edge
// functions keeps its own existing status-based fallback wording for those
// — this only centralizes the cases that were previously being actively
// mislabeled, to avoid the 4 call sites drifting out of sync with each
// other (see the top-of-file note on why this file is consolidated at all).
export function describeGeminiFailure(reason: string | undefined): string | null {
  switch (reason as GeminiFailureReason | undefined) {
    case "quota_exhausted":
      return "NovelViz has reached its limit for new maps for now. We've been notified. Books already mapped still open, so please try again later.";
    case "auth_error":
      return "NovelViz can't reach its AI right now. We've been notified. Books already mapped still open, so please try again later.";
    case "daily_budget":
      return "NovelViz has reached today's limit for new maps. Books already mapped still open, so please try again tomorrow.";
    case "all_circuits_open":
    case "hard_ceiling":
      return "The AI service is temporarily unavailable after repeated errors. Please try again in a minute.";
    default:
      return null;
  }
}

// Shared usage-logging + spend-recording, extracted so callers OUTSIDE
// geminiFetchWithFallback (analyze-novel's callPreview/preamble bypass calls
// — see their own file for why they bypass the fallback machinery) can still
// feed the same gemini_daily_spend total. Those two calls were previously
// invisible to the daily budget circuit breaker entirely: real spend from
// them happened but was never recorded, so the "hard $/day ceiling" wasn't
// actually a ceiling on total spend, just on the structured-analysis portion
// of it. Fire-and-forget by design (never block the caller's response on this).
export async function recordGeminiSpend(
  admin: SupabaseClient,
  model: string,
  usage: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } | undefined,
): Promise<void> {
  if (!usage) return;
  console.log(JSON.stringify({
    fn: "geminiUsage",
    model,
    prompt_tokens: usage.prompt_tokens,
    completion_tokens: usage.completion_tokens,
    total_tokens: usage.total_tokens,
  }));
  const cost = estimateCostUsd(model, usage.prompt_tokens ?? 0, usage.completion_tokens ?? 0);
  if (cost > 0) {
    // timeout-guard-ignore: recordGeminiSpend itself is always invoked
    // fire-and-forget (every call site does `recordGeminiSpend(...).catch(()
    // => {})`, never awaited -- see the 3 call sites in analyze-novel/index.ts
    // and this file's own attemptFallbackPass). A hang on this RPC can't
    // block any response; it only leaves a dangling promise in an isolate
    // that's already on its way to returning.
    const { error } = await admin.rpc("gemini_record_spend", { p_cost: cost });
    if (error) console.warn(JSON.stringify({ spend: "record_error", error: error.message }));
  }
}

// ---------- Circuit breaker tuning ----------
const CIRCUIT_OPEN_MS = 30_000;
const CIRCUIT_TRIP_AFTER = 2;
// Max wait for Gemini to return the first byte of its HTTP response. Protects
// against TCP-stall hangs where the socket is accepted but no response bytes
// arrive — the circuit breaker alone can't handle this since it only fires on
// HTTP-level errors, not network-level timeouts.
const GEMINI_TIMEOUT_MS = 30_000;
const RETRY_BACKOFF_MS = 1_500;
const RETRY_BUDGET_MS = 45_000;

// 2026-12-04 (daily backend audit): deadline-aware attempts. Every attempt
// used to get a flat GEMINI_TIMEOUT_MS (30s) even when the call's own
// maxTotalMs ceiling was a few seconds away, and when the ceiling fired the
// in-flight fetch kept running in the background. Live trace 2026-12-02
// 22:31-22:32 UTC (BYOK, analyze-novel retry with maxTotalMs=40s): hydrogen
// timeout -> 3.6-flash timeout -> 3.6-flash started again with ~14s left ->
// hard_ceiling_exceeded. Now each attempt's timeout is clipped to the time
// left, an attempt is not started at all when less than MIN_ATTEMPT_MS
// remains (a Gemini structured call can't finish in that window, so starting
// one only burns the user's tokens and pins the worker), and the hard
// ceiling aborts whatever is still in flight.
const MIN_ATTEMPT_MS = 5_000;

/** Fetch signal for one attempt: its own timeout plus the call-wide ceiling. */
function attemptSignal(timeoutMs: number, ceiling?: AbortSignal): AbortSignal {
  const own = AbortSignal.timeout(timeoutMs);
  if (!ceiling || typeof AbortSignal.any !== "function") return own;
  return AbortSignal.any([own, ceiling]);
}

// Hard DEFAULT ceiling on the ENTIRE geminiFetchWithFallback call (both
// passes, all models) — callers can override per call via the maxTotalMs
// parameter. RETRY_BUDGET_MS above only gates whether a retry pass is
// allowed to *start* — it does not bound how long that pass itself can run,
// so without this, two passes x 3 models x GEMINI_TIMEOUT_MS could take up
// to ~180s for a single call. This Promise.race guarantees a deterministic
// return within the ceiling regardless of what's still in flight underneath.
//
// Raised 45s → 90s on 2026-08-05: the old value was mathematically
// incoherent with the chain it guarded. A single hung model already eats
// GEMINI_TIMEOUT_MS (30s) of the budget, so hung-primary + slow-secondary
// meant a guaranteed user-facing hard_ceiling failure at 45s even when the
// third model was healthy and could have answered in 3s — observed live
// 2026-08-05 ~03:57 UTC (the failure that triggered this rebuild). 90s
// covers one full worst-case pass (3 × 30s), so the ceiling now only fires
// on genuinely pathological states instead of routinely amputating the
// fallback chain's whole reason to exist. Supabase's ~150s wall clock
// (confirmed live once: a 146s request killed with a 546) stays safe:
// analyze-novel, the only caller that can invoke this twice per request,
// passes maxTotalMs=40_000 for its rare inadequate-result retry
// (90 + 40 + non-AI overhead < 150).
const MAX_TOTAL_MS = 90_000;

// Hard per-call output/thinking cap — tuned 2026-07-05 as a follow-up to the
// original $0.30/€1 cost-incident fix. Real production data from that fix's
// live verification showed a full analysis used only ~3000 output tokens —
// well under the old 8000 cap — so the previous "low"/8000 combo wasn't
// actually buying us truncation-avoidance; it was mostly just capping
// thinking depth tighter than necessary. reasoning_effort:"low" holds the
// thinking budget to ~1K tokens, which is BELOW Gemini's own default of
// "medium" (~8K tokens) and well below some models' own default of "high"
// (e.g. gemini-3-flash-preview) — plausibly making complex/dense book
// analysis shallower than it should be. Since the daily spend circuit
// breaker below is now a proven, independent hard backstop (verified live),
// we can afford to prioritize analysis quality/completeness here instead of
// maximum per-call stinginess:
//   - REASONING_EFFORT: "medium" restores Gemini's own default thinking
//     depth (real reasoning room for complex books), while still being an
//     EXPLICIT cap rather than relying on whatever a given model's silent
//     default happens to be (defaults vary by model).
//   - MAX_OUTPUT_TOKENS: 12000 gives headroom so a "medium" thinking pass
//     plus a full rich completion doesn't risk truncating the JSON
//     mid-schema, while still being a small fraction of the model's actual
//     65k max.
// New worst-case ceiling: 12000/1e6 * output-price-of-whatever-model-is-active
// (e.g. $3.00/M for gemini-3-flash-preview => $0.036/call worst case).
const MAX_OUTPUT_TOKENS = 12000;
const REASONING_EFFORT = "medium";

// Hard daily $ ceiling, independent of the per-call cap above — a second,
// separate line of defense in case the per-call cap has a gap we haven't
// found. Conservative default for this MVP/testing phase; raise via the
// DAILY_GEMINI_BUDGET_USD env secret once real usage data justifies it.
const DAILY_BUDGET_USD = Number(Deno.env.get("DAILY_GEMINI_BUDGET_USD") ?? "5.00");

// Local DB-RPC timeout guard for this file's circuit-breaker/budget checks
// -- same fail-open shape as this codebase's other per-file `withTimeout`
// helpers (not shared by design). Added 2026-09-25: this module backs every
// AI edge function's Gemini call (analyze-novel, takeaways,
// recommend-anti-shelf, recommend-by-dna, dna-consensus via
// attemptFallbackPass/geminiFetchWithFallback), and its 4 awaited circuit-
// breaker/budget RPCs had only rejection handling (try/catch or .catch()),
// never a ceiling on a hang -- an RPC that never settles blocks the entire
// fallback chain for every caller, the same bug class fixed elsewhere on
// 2026-09-19/09-23/09-24, just with far higher blast radius here since this
// file is shared by 5 functions instead of 1. Caught by the new
// scripts/check-timeout-guards.ts CI check.
const DB_RPC_TIMEOUT_MS = 3000;
async function withTimeout<T>(promise: PromiseLike<T>, fallback: T, timeoutMs = DB_RPC_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(promise),
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), timeoutMs);
        // @ts-ignore -- Deno's setTimeout return type isn't a Node Timer
        if (timer?.unref) timer.unref();
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function circuitIsOpen(admin: SupabaseClient, model: string): Promise<boolean> {
  try {
    const { data, error } = await withTimeout(
      admin.rpc("gemini_circuit_check", { p_model: model }),
      { data: null, error: { message: `circuit check timed out after ${DB_RPC_TIMEOUT_MS}ms` } } as any,
    );
    if (error) {
      console.warn(JSON.stringify({ circuit: "check_error_fail_open", model, error: error.message }));
      return false;
    }
    return !!data;
  } catch (e) {
    console.warn(JSON.stringify({ circuit: "check_exception_fail_open", model, error: String(e) }));
    return false;
  }
}

// p_status/p_error are optional — added 2026-07-11 so the circuit table
// itself records WHY a model failed (last HTTP status + truncated error
// body), not just that it failed. Previously that info only existed in a
// console.error inside attemptFallbackPass, which get_logs doesn't
// reliably surface days later — three separate daily-audit sessions
// (2026-07-08 x2, 2026-07-11) hit the same dead end trying to tell whether
// an elevated fails count on a rarely-used fallback tier meant a real
// per-model problem or just a shared Gemini capacity blip. Now a direct
// read of gemini_model_circuit answers that in one query, no log-diving
// required.
async function circuitRecordFail(admin: SupabaseClient, model: string, status?: number, errorBody?: string): Promise<void> {
  try {
    const { error } = await withTimeout(
      admin.rpc("gemini_circuit_record_fail", {
        p_model: model,
        p_trip_after: CIRCUIT_TRIP_AFTER,
        p_open_ms: CIRCUIT_OPEN_MS,
        p_status: status ?? null,
        p_error: errorBody ?? null,
      }),
      { error: { message: `circuit record_fail timed out after ${DB_RPC_TIMEOUT_MS}ms` } } as any,
    );
    if (error) console.warn(JSON.stringify({ circuit: "record_fail_error", model, error: error.message }));
  } catch (e) {
    console.warn(JSON.stringify({ circuit: "record_fail_exception", model, error: String(e) }));
  }
}

async function circuitRecordSuccess(admin: SupabaseClient, model: string): Promise<void> {
  try {
    const { error } = await withTimeout(
      admin.rpc("gemini_circuit_record_success", { p_model: model }),
      { error: { message: `circuit record_success timed out after ${DB_RPC_TIMEOUT_MS}ms` } } as any,
    );
    if (error) console.warn(JSON.stringify({ circuit: "record_success_error", model, error: error.message }));
  } catch (e) {
    console.warn(JSON.stringify({ circuit: "record_success_exception", model, error: String(e) }));
  }
}

// Companion to circuitRecordFail/circuitRecordSuccess above, but tracking an
// ACCOUNT-level fact instead of a per-model one. Added 2026-09-29 (daily
// backend audit) -- see this migration's header comment
// (20260929120000_gemini_account_level_alert.sql) for the full writeup.
// Short version: attemptFallbackPass deliberately `return`s right after the
// FIRST model for quota_exhausted/auth_error (trying the other two would
// just be guaranteed-failing round trips on an account-wide failure), which
// means those other two models never get a gemini_model_circuit row during
// exactly these two failure modes. health/index.ts's "are all fallback
// models' circuits open" signal can therefore never fire for the one
// incident class it most needs to -- this is the same failure shape as the
// documented 2026-07-25 billing outage, which ran undetected by any
// automated signal for ~2.5 days for exactly this reason. This table is a
// dedicated, accurate signal for health to read directly; it is never
// consulted by attemptFallbackPass's own circuitIsOpen skip-check, so
// (unlike force-opening every model's circuit would) it can't block a real
// recovery retry on the next request.
async function accountAlertRecord(
  admin: SupabaseClient,
  reason: "quota_exhausted" | "auth_error",
  status?: number,
  errorBody?: string,
): Promise<void> {
  try {
    const { error } = await withTimeout(
      admin.rpc("gemini_account_alert_record", {
        p_reason: reason,
        p_status: status ?? null,
        p_error: errorBody ?? null,
      }),
      { error: { message: `account alert record timed out after ${DB_RPC_TIMEOUT_MS}ms` } } as any,
    );
    if (error) console.warn(JSON.stringify({ circuit: "account_alert_record_error", reason, error: error.message }));
  } catch (e) {
    console.warn(JSON.stringify({ circuit: "account_alert_record_exception", reason, error: String(e) }));
  }
}

// Cleared the moment ANY server-key call succeeds, on ANY model -- one
// working call proves the account itself is fine. Deliberately
// fire-and-forget from every call site (like recordGeminiSpend elsewhere in
// this file): clearing a table that's already empty the overwhelming
// majority of the time is pure bookkeeping and must never add a DB
// round-trip to the hot successful-response path (the same latency concern
// the 2026-09-29 daily-viz-feat commit right above this one just spent its
// whole change parallelizing two OTHER RPCs to avoid).
async function accountAlertClear(admin: SupabaseClient): Promise<void> {
  try {
    const { error } = await withTimeout(
      admin.rpc("gemini_account_alert_clear", {}),
      { error: { message: `account alert clear timed out after ${DB_RPC_TIMEOUT_MS}ms` } } as any,
    );
    if (error) console.warn(JSON.stringify({ circuit: "account_alert_clear_error", error: error.message }));
  } catch (e) {
    console.warn(JSON.stringify({ circuit: "account_alert_clear_exception", error: String(e) }));
  }
}

// 2026-12-02 (daily backend audit): per-isolate account cooldown.
// quota_exhausted and auth_error are ACCOUNT-level, non-transient failures
// (see accountAlertRecord above). During the 2026-11-30 monthly-spend-cap
// outage (11:52 UTC -> month rollover) every server-key request still paid
// 2 DB reads + 1 guaranteed-429 Gemini round trip + 2 awaited DB writes
// before failing. Once one call in this isolate sees either failure, further
// server-key calls fail fast with the same status/reason/body for
// ACCOUNT_COOLDOWN_MS, with zero network or DB I/O. Expiry is time-based,
// never success-based: after the cooldown one request probes Gemini again,
// so recovery (cap raised, month rolls over, key rotated) costs at most one
// cooldown window per warm isolate. BYOK calls are never affected, and the
// shared account alert / circuit rows are still written by the probing
// request, so /health keeps reporting the incident.
const ACCOUNT_COOLDOWN_MS = Number(Deno.env.get("GEMINI_ACCOUNT_COOLDOWN_MS") ?? "60000");
let accountCooldown:
  | { reason: "quota_exhausted" | "auth_error"; status: number; body: string; until: number }
  | null = null;

function setAccountCooldown(reason: "quota_exhausted" | "auth_error", status: number, body: string): void {
  if (!(ACCOUNT_COOLDOWN_MS > 0)) return;
  accountCooldown = { reason, status, body, until: Date.now() + ACCOUNT_COOLDOWN_MS };
}

function activeAccountCooldown(): Response | null {
  const c = accountCooldown;
  if (!c) return null;
  if (Date.now() >= c.until) {
    accountCooldown = null;
    return null;
  }
  console.log(JSON.stringify({ circuit: "account_cooldown_short_circuit", reason: c.reason, remaining_ms: c.until - Date.now() }));
  return new Response(c.body || JSON.stringify({ error: `Gemini account unavailable (${c.reason})` }), {
    status: c.status,
    headers: { "Content-Type": "application/json", [GEMINI_FAILURE_REASON_HEADER]: c.reason },
  });
}

/** Test-only: clear the per-isolate account cooldown between test cases. */
export function _resetGeminiAccountCooldownForTests(): void {
  accountCooldown = null;
}

async function attemptFallbackPass(
  admin: SupabaseClient,
  apiKey: string,
  payload: Record<string, unknown>,
  fallbackChain: string[],
  isServerKey: boolean,
  // 2026-09-29 (daily-viz-feat): optional pre-started circuit-check promise
  // for fallbackChain[0], letting the caller fire it concurrently with the
  // daily-budget RPC instead of only starting it after that RPC resolves.
  // Consumed only for the loop's first iteration; every other model still
  // calls circuitIsOpen the normal way. Omitting it preserves the exact
  // prior behavior (geminiFetchWithFallback's retry pass does this).
  firstModelCircuitCheck?: Promise<boolean>,
  // Absolute epoch-ms deadline for this whole geminiFetchWithFallback call
  // and the signal its hard ceiling aborts. Both optional so a direct caller
  // keeps the old flat-timeout behavior.
  deadline: number = Number.POSITIVE_INFINITY,
  ceilingSignal?: AbortSignal,
  // Shared across both passes of one call: how many fetches were started.
  // The first fetch of a call always runs (clipped to the time left); only
  // LATER attempts are skipped under MIN_ATTEMPT_MS.
  started: { n: number } = { n: 0 },
): Promise<Response | null> {
  let last: Response | null = null;
  for (let i = 0; i < fallbackChain.length; i++) {
    const model = fallbackChain[i];
    if (ceilingSignal?.aborted) return last;
    const remainingMs = deadline - Date.now();
    if (started.n > 0 && remainingMs < MIN_ATTEMPT_MS) {
      console.warn(JSON.stringify({ circuit: "deadline_skip", model, remaining_ms: Math.max(0, Math.round(remainingMs)), isServerKey }));
      const deadlineReason: GeminiFailureReason = "hard_ceiling";
      return new Response(
        JSON.stringify({ error: "Gemini fallback chain exceeded its time budget — please try again." }),
        { status: 503, headers: { "Content-Type": "application/json", [GEMINI_FAILURE_REASON_HEADER]: deadlineReason } },
      );
    }
    const attemptTimeoutMs = Math.max(1, Math.min(GEMINI_TIMEOUT_MS, Math.floor(remainingMs)));
    started.n++;
    // A clipped attempt timing out says "our budget ran out", not "this model
    // is unhealthy" -- it must not trip the shared server circuit.
    const clipped = attemptTimeoutMs < GEMINI_TIMEOUT_MS;
    // The shared circuit table tracks the SERVER key's per-model health. A
    // BYOK caller's key belongs to a completely independent Google Cloud
    // project/quota — checking it against the server's circuit means a
    // server-side billing outage (see 2026-07-25/26/27) silently skips BYOK
    // attempts too, breaking the app's own recommended workaround for that
    // exact incident. So only consult/mutate the circuit for server-key calls.
    const circuitOpen = isServerKey
      ? (i === 0 && firstModelCircuitCheck ? await firstModelCircuitCheck : await circuitIsOpen(admin, model))
      : false;
    if (circuitOpen) {
      console.log(JSON.stringify({ circuit: "skipped", model }));
      continue;
    }
    let r: Response;
    try {
      r = await fetch(GEMINI_BASE, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ max_tokens: MAX_OUTPUT_TOKENS, reasoning_effort: REASONING_EFFORT, ...payload, model }),
        signal: attemptSignal(attemptTimeoutMs, ceilingSignal),
      });
    } catch (e) {
      // The hard ceiling already answered the caller and aborted us: stop
      // quietly, without blaming this model in the shared circuit.
      if (ceilingSignal?.aborted) {
        console.warn(JSON.stringify({ circuit: "aborted_by_ceiling", model, isServerKey }));
        return last;
      }
      // Network stall or timeout — treat like a transient 503, trip circuit, try next model.
      // error-leak-ignore: `name` here is e.name/String(e) (a short class-ish
      // tag like "TimeoutError", never a full message), and it only ever
      // reaches console.warn and circuitRecordFail's internal DB write
      // below -- the actual client-facing Response two lines down uses the
      // fixed string `${model} timed out`, not `name`.
      const name = e instanceof Error ? e.name : String(e);
      console.warn(JSON.stringify({ circuit: "timeout", model, error: name, isServerKey, timeout_ms: attemptTimeoutMs, clipped }));
      if (isServerKey && !clipped) await circuitRecordFail(admin, model, undefined, `timeout: ${name}`);
      const timeoutReason: GeminiFailureReason = "timeout";
      last = new Response(JSON.stringify({ error: `${model} timed out` }), {
        status: 503,
        headers: { "Content-Type": "application/json", [GEMINI_FAILURE_REASON_HEADER]: timeoutReason },
      });
      continue;
    }
    if (r.ok) {
      if (isServerKey) {
        await circuitRecordSuccess(admin, model);
        // Best-effort token/cost visibility — clone so the real caller's body
        // stream is completely untouched. Gemini's OpenAI-compat endpoint
        // returns a `usage` block on every successful response; logging it
        // here covers all 5 functions in one place instead of nowhere, which
        // is what made a $0.23 single-analysis bill impossible to diagnose.
        // Only recorded for server-key calls — a BYOK user's usage is billed
        // to their own Google account, not ours, so it must not count toward
        // our own gemini_daily_spend/DAILY_BUDGET_USD ceiling.
        accountCooldown = null;
        accountAlertClear(admin).catch(() => {});
        try {
          const usage = (await r.clone().json())?.usage;
          recordGeminiSpend(admin, model, usage).catch(() => {});
        } catch {
          // Logging only — never let a parse issue affect the real response.
        }
      }
      return r;
    }
    // Log ALL errors — critical for diagnosing what Gemini is actually returning.
    const errBody = await r.clone().text().catch(() => "");
    const reason = classifyGeminiFailure(r.status, errBody);
    console.error(JSON.stringify({ fn: "geminiFetch", model, status: r.status, reason, body: errBody.slice(0, 400), isServerKey }));
    await r.body?.cancel().catch(() => {});
    last = new Response(errBody || JSON.stringify({ error: `${model} returned ${r.status}` }), {
      status: r.status,
      headers: { "Content-Type": "application/json", [GEMINI_FAILURE_REASON_HEADER]: reason },
    });
    if (reason === "quota_exhausted") {
      // Billing/quota is a property of the API key's project, not of any one
      // model — all models in the chain share it, so they'd fail identically.
      // Record the failure (so the circuit table shows why) but stop here
      // instead of burning the rest of the fallback chain on guaranteed
      // failures. This is the single biggest win from this classification:
      // a billing outage used to cost 3 doomed calls per pass here alone.
      // A BYOK key hitting its OWN quota exhaustion still shouldn't trip the
      // SHARED server circuit (that would incorrectly punish server-key
      // users for an unrelated user's personal billing problem) — but it's
      // still correct to stop the chain early for that one BYOK request,
      // since all 3 models share the same BYOK project quota too.
      if (isServerKey) {
        setAccountCooldown("quota_exhausted", r.status, errBody);
        await circuitRecordFail(admin, model, r.status, errBody);
        await accountAlertRecord(admin, "quota_exhausted", r.status, errBody);
      }
      return last;
    }
    if (reason === "auth_error") {
      // The key itself is rejected — every model in the chain shares one key,
      // so trying model 2/3 would just be 2 more guaranteed-failing round
      // trips (same waste this classification already avoids for
      // quota_exhausted). Distinctive "ALERT" tag on top of the normal error
      // log so this is grep-able/alertable separately from a routine
      // malformed-request 4xx — see the type's doc comment for why this
      // exists now (Sept-2026 Standard-key deprecation).
      console.error(JSON.stringify({ fn: "geminiFetch", alert: "GEMINI_AUTH_ERROR", detail: "server API key rejected — likely invalid/revoked/wrong key type, needs a human to rotate it in Supabase secrets", model, status: r.status, isServerKey }));
      if (isServerKey) {
        setAccountCooldown("auth_error", r.status, errBody);
        await circuitRecordFail(admin, model, r.status, errBody);
        await accountAlertRecord(admin, "auth_error", r.status, errBody);
      }
      return last;
    }
    if (reason === "model_unavailable") {
      // Retired/unknown model — skip to the next model instead of aborting
      // the whole chain the way other hard 4xxs (correctly) do. Trip the
      // circuit too: after CIRCUIT_TRIP_AFTER repeats the dead model stops
      // costing a doomed round trip on every request, and if Google ever
      // brings the ID back, the circuit's normal expiry re-admits it.
      if (isServerKey) await circuitRecordFail(admin, model, r.status, errBody);
      continue;
    }
    if (r.status === 429 || r.status >= 500) {
      // Transient — trip circuit (if threshold reached) and try the next model.
      if (isServerKey) await circuitRecordFail(admin, model, r.status, errBody);
    } else {
      // Hard 4xx client error — not transient, don't trip the circuit, don't
      // bother trying other models (a bad request will fail on all of them).
      return last;
    }
  }
  return last;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Calls Gemini with model fallback + a shared, DB-backed circuit breaker.
 * If every model in the fallback chain fails transiently (429/503/timeout),
 * retries the whole pass once more after a short delay, bounded by
 * RETRY_BUDGET_MS so this can never meaningfully risk the edge function's
 * wall-clock limit.
 *
 * The whole call is additionally wrapped in a hard MAX_TOTAL_MS ceiling via
 * Promise.race: RETRY_BUDGET_MS only gates whether a second pass is allowed
 * to *start*, it doesn't bound how long that pass takes once started, so
 * without this outer ceiling two passes x 3 models x GEMINI_TIMEOUT_MS could
 * take up to ~180s — well past Supabase's ~150s function limit. If the
 * ceiling is hit, this returns a clean 503 while the underlying fetch(es)
 * keep running in the background and still record circuit-breaker outcomes
 * normally; we're only bounding how long the FUNCTION takes to respond.
 *
 * Accepts an optional custom fallbackChain (used by analyze-novel's
 * inadequate-result retry to avoid re-paying for the expensive primary model
 * on a second attempt).
 *
 * Every request also carries a hard MAX_OUTPUT_TOKENS / REASONING_EFFORT cap
 * (see constants above) — this bounds worst-case per-call output/thinking
 * cost, which was previously unbounded and caused two real cost incidents
 * (~$0.30 and ~€1 in a single call) on gemini-3.5-flash. Before any attempt
 * is made, a daily budget pre-flight check (gemini_daily_budget_exceeded RPC)
 * short-circuits with a clean 503 if today's cumulative estimated spend has
 * already hit DAILY_BUDGET_USD — an independent second line of defense. On
 * every successful call, estimated cost is recorded via the
 * gemini_record_spend RPC (fire-and-forget, not on the hot path).
 *
 * `isServerKey` (default true) tells this function whether `apiKey` is the
 * app's own shared server key or a user-supplied BYOK key. When false, the
 * shared DB-backed circuit breaker, the daily $ budget gate, and spend
 * recording are all bypassed entirely — a BYOK key draws on a totally
 * independent Google Cloud project/quota, so it must neither be blocked by
 * the server key's circuit/budget state, nor be allowed to trip either of
 * those on behalf of unrelated server-key users. Found + fixed 2026-07-28:
 * during the ongoing server-key quota outage (since 2026-07-22), BYOK
 * requests — the app's own advertised workaround for exactly this incident —
 * were being silently skipped by the open server circuit and/or blocked by
 * the daily-budget guard, even though a working personal key would have
 * succeeded fine. Every existing call site defaults to true (unchanged
 * behavior) unless it explicitly resolves a user-supplied key.
 */
export async function geminiFetchWithFallback(
  admin: SupabaseClient,
  apiKey: string,
  payload: Record<string, unknown>,
  fallbackChain: string[] = MODEL_FALLBACKS,
  isServerKey: boolean = true,
  maxTotalMs: number = MAX_TOTAL_MS,
): Promise<Response> {
  // Account cooldown (see ACCOUNT_COOLDOWN_MS): answer before any DB or
  // network I/O and before arming the hard-ceiling timer. Server key only.
  if (isServerKey) {
    const cooled = activeAccountCooldown();
    if (cooled) return cooled;
  }

  const deadline = Date.now() + maxTotalMs;
  const ceiling = new AbortController();
  const started = { n: 0 };

  const work = (async (): Promise<Response> => {
    // 2026-09-29 (daily-viz-feat): fire the first fallback model's circuit
    // check concurrently with the daily-budget RPC below, instead of only
    // starting it after the budget check resolves. Both RPCs are
    // independent read-only checks (budget = today's cumulative estimated
    // spend, circuit = one model's own failure state) and neither depends
    // on the other's result, so awaiting them one after another added one
    // full, avoidable DB round-trip (roughly 20-50ms) to every non-cached
    // Gemini call across all 5 AI functions this file backs (analyze-novel,
    // takeaways, recommend-anti-shelf, recommend-by-dna, dna-consensus) --
    // including analyze-novel, the last hop of the search-bar-to-
    // visualization path this task exists to keep fast. Safe even when the
    // result goes unused (budget already exceeded, so attemptFallbackPass
    // never runs this pass): gemini_circuit_check is read-only with no side
    // effects, and circuitIsOpen already fails open on its own timeout/
    // error exactly as before -- this only changes when the RPC starts, not
    // its failure handling.
    const firstModel = fallbackChain[0];
    const firstModelCircuitCheck = isServerKey && firstModel ? circuitIsOpen(admin, firstModel) : undefined;

    // 2026-09-19 (daily backend audit): wrapped in Promise.resolve() before
    // .then/.catch — `admin.rpc(...)` is only a PromiseLike (implements
    // `.then`, not a real Promise), so chaining `.catch()` straight off it
    // doesn't type-check. This was a real, previously-uncaught `deno check`
    // error (found running `deno check`/`deno test` against this repo's
    // edge functions for what looks like the first time — tsc --noEmit only
    // ever covered tsconfig.app.json's `"include": ["src"]`, never
    // supabase/functions/). Harmless at runtime (the .catch still ran; V8
    // doesn't enforce TS's structural types), but worth fixing rather than
    // leaving a function this cost-sensitive (the daily Gemini spend guard)
    // outside type-check coverage.
    const budgetExceeded = isServerKey && await withTimeout(
      Promise.resolve(
        admin.rpc("gemini_daily_budget_exceeded", { p_budget: DAILY_BUDGET_USD }),
      ),
      { data: null, error: { message: `budget check timed out after ${DB_RPC_TIMEOUT_MS}ms` } } as any,
    )
      .then(({ data, error }) => {
        if (error) {
          console.warn(JSON.stringify({ spend: "budget_check_error_fail_open", error: error.message }));
          return false; // fail open — don't block real users on a DB hiccup
        }
        return !!data;
      })
      .catch((e) => {
        console.warn(JSON.stringify({ spend: "budget_check_exception_fail_open", error: String(e) }));
        return false;
      });

    if (budgetExceeded) {
      console.error(JSON.stringify({ spend: "daily_budget_exceeded", budget: DAILY_BUDGET_USD }));
      const dailyBudgetReason: GeminiFailureReason = "daily_budget";
      return new Response(
        JSON.stringify({ error: "NovelViz has reached today's limit for new maps. Books already mapped still open, so please try again tomorrow." }),
        { status: 503, headers: { "Content-Type": "application/json", [GEMINI_FAILURE_REASON_HEADER]: dailyBudgetReason } },
      );
    }

    const start = Date.now();
    const first = await attemptFallbackPass(admin, apiKey, payload, fallbackChain, isServerKey, firstModelCircuitCheck, deadline, ceiling.signal, started);
    const firstReason = first?.headers.get(GEMINI_FAILURE_REASON_HEADER);

    // Don't retry a quota-exhaustion failure — the whole point of that
    // classification is that it's not transient, so a second pass after a
    // 1.5s backoff would just be another guaranteed-failing round trip.
    const exhausted = !first || ((first.status === 429 || first.status === 503) && firstReason !== "quota_exhausted");
    // ...and don't start a retry pass that the deadline can't fit: it would
    // only sleep RETRY_BACKOFF_MS and then deadline_skip anyway.
    const retryFits = deadline - Date.now() >= RETRY_BACKOFF_MS + MIN_ATTEMPT_MS;
    if (exhausted && retryFits && !ceiling.signal.aborted && Date.now() - start < RETRY_BUDGET_MS) {
      console.log(JSON.stringify({ circuit: "retry_after_exhaustion", elapsed_ms: Date.now() - start }));
      await sleep(RETRY_BACKOFF_MS);
      const second = await attemptFallbackPass(admin, apiKey, payload, fallbackChain, isServerKey, undefined, deadline, ceiling.signal, started);
      if (second) return second;
    }

    if (first) return first;

    // Every model's circuit was already open — no fetch was even attempted.
    console.error(JSON.stringify({ fn: "geminiFetch", error: "all_circuits_open" }));
    const allOpenReason: GeminiFailureReason = "all_circuits_open";
    return new Response(
      JSON.stringify({ error: "All model circuits are open — try again shortly." }),
      { status: 503, headers: { "Content-Type": "application/json", [GEMINI_FAILURE_REASON_HEADER]: allOpenReason } },
    );
  })();

  // 2026-12-01 (daily backend audit): the ceiling timer MUST be cleared once
  // `work` settles. It used to be left pending, which is NOT harmless in
  // production: a pending timer keeps the edge worker alive, so every
  // request that finished early (success OR a fast quota_exhausted 429)
  // pinned its worker for the full maxTotalMs, then logged a FALSE
  // "hard_ceiling_exceeded" and was reaped by the platform as 546
  // WORKER_LIMIT. Seen 2026-11-30 17:30:32 -> 17:32:01 -> 17:32:59 (546,
  // 131,759 ms) and 11:59:53 -> 12:01:23 -> 12:02:21 (546, 122,007 ms).
  let ceilingTimer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<Response>((resolve) => {
    ceilingTimer = setTimeout(() => {
      console.error(JSON.stringify({ fn: "geminiFetch", error: "hard_ceiling_exceeded", max_total_ms: maxTotalMs }));
      // Abort whatever attempt is still in flight (2026-12-04): it used to
      // keep running after we'd already answered, spending tokens (a BYOK
      // user's own) on a result nobody would read and keeping the worker
      // alive. Only on the ceiling path -- after a success the caller is
      // still reading the body, which this signal also governs.
      ceiling.abort();
      const hardCeilingReason: GeminiFailureReason = "hard_ceiling";
      resolve(new Response(
        JSON.stringify({ error: "Gemini fallback chain exceeded its time budget — please try again." }),
        { status: 503, headers: { "Content-Type": "application/json", [GEMINI_FAILURE_REASON_HEADER]: hardCeilingReason } },
      ));
    }, maxTotalMs);
  });

  try {
    return await Promise.race([work, timeout]);
  } finally {
    // When the ceiling wins, the timer callback has already aborted the
    // in-flight attempt; `work` then settles on its own without touching
    // the circuit for that attempt.
    if (ceilingTimer !== undefined) clearTimeout(ceilingTimer);
  }
}
