// Shared timeout-safe wrapper for the count_recent_events rate-limit RPC.
//
// Added 2026-08-07 (daily backend audit). search-books had this exact RPC
// bounded against a hang as of v55 (2026-08-06, see project memory
// novelviz-infra) after live logs showed a slow/hung count_recent_events
// call (DB load spike, lock contention) adding its full, unbounded delay to
// every request. That fix was never propagated to the other 6 functions
// that call the identical RPC against the identical table — analyze-novel,
// takeaways, recommend-anti-shelf, recommend-by-dna, dna-consensus, and
// popular-books all still called it with a bare `await`, several of them
// on the hot path BEFORE the actual expensive work (a Gemini call or a DB
// scan) even starts. A hang here isn't caught by the existing try/catch
// wrappers either — those only fail open on an RPC *error*, not a stall.
//
// Extracted into one shared helper instead of copy-pasting the fix 6 more
// times slightly differently each time. Fails OPEN on both RPC error and
// timeout (returns null, which every call site already treats as "under
// limit" via `typeof count === "number"`) — a false negative here just
// means a very rare skipped rate-limit check, never a false 429 for a real
// user.
//
// 2026-12-12 (daily_backend): cold-isolate budget. The first RPC an edge
// isolate makes opens a fresh connection to PostgREST (DNS + TLS + pool
// checkout), which after an idle period routinely takes longer than the warm
// 800 ms budget. With traffic this low almost every burst starts cold, so the
// rate limit was skipped on exactly the request an abuser controls: the
// first one after a quiet spell. Until this isolate has completed one RPC,
// the budget is COLD_TIMEOUT_MS; after that it drops back to the warm 800 ms.
// The warm path is unchanged. A timeout now logs one structured warning, so
// fail-open events show up in function logs instead of passing silently.
export const WARM_TIMEOUT_MS = 800;
export const COLD_TIMEOUT_MS = 2000;
let isolateWarm = false;

/** Test hook: put the module back in its cold, freshly-booted state. */
export function _resetRateLimitWarmth(): void {
  isolateWarm = false;
}

export async function raceRateLimitCount(
  rpcPromise: PromiseLike<{ data: number | null; error: unknown }>,
  timeoutMs?: number,
): Promise<number | null> {
  const budget = timeoutMs ?? (isolateWarm ? WARM_TIMEOUT_MS : COLD_TIMEOUT_MS);
  const countPromise = Promise.resolve(rpcPromise).then(({ data, error }) => {
    // Any round trip that reached PostgREST, error or not, means the
    // connection is open.
    isolateWarm = true;
    if (error) throw error;
    return data;
  });
  // 2026-11-14 (daily_backend): clear the timeout once the race settles. It
  // was never cleared on the fast path, so every rate-limited request left an
  // orphaned timer alive for up to timeoutMs (same bug class fixed in
  // search-books on 2026-08-19), and Deno's test leak detector failed all 5
  // raceRateLimitCount tests in CI.
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      countPromise,
      new Promise<null>((resolve) => {
        timer = setTimeout(() => {
          console.warn(JSON.stringify({
            event: "rate_limit_fail_open",
            reason: "timeout",
            budget_ms: budget,
            cold: !isolateWarm,
          }));
          resolve(null);
        }, budget);
        // @ts-ignore — Deno's setTimeout return type isn't a Node Timer
        if (timer?.unref) timer.unref();
      }),
    ]);
  } catch {
    return null;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

// 2026-12-20 (daily_backend): atomic check-and-record.
//
// count_recent_events + a separate fire-and-forget INSERT is a check-then-act
// race: a parallel burst from one client all reads the same count before any
// insert lands, so the limit never trips. The rate_limit_hit RPC takes a
// per-(route, ip_hash) advisory lock, counts, and records the event only if
// allowed, in one transaction and one round trip. Same fail-open contract as
// raceRateLimitCount: on RPC error or timeout this returns null and the
// caller lets the request through.
export type RateLimitHit = {
  allowed: boolean;
  reason: "hour" | "day" | null;
  hour: number;
  day: number | null;
};

export async function raceRateLimitHit(
  rpcPromise: PromiseLike<{ data: unknown; error: unknown }>,
  timeoutMs?: number,
): Promise<RateLimitHit | null> {
  const budget = timeoutMs ?? (isolateWarm ? WARM_TIMEOUT_MS : COLD_TIMEOUT_MS);
  const hitPromise = Promise.resolve(rpcPromise).then(({ data, error }) => {
    isolateWarm = true;
    if (error) throw error;
    const d = data as Partial<RateLimitHit> | null;
    if (!d || typeof d.allowed !== "boolean") throw new Error("bad rate_limit_hit payload");
    return {
      allowed: d.allowed,
      reason: d.reason ?? null,
      hour: typeof d.hour === "number" ? d.hour : 0,
      day: typeof d.day === "number" ? d.day : null,
    } as RateLimitHit;
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      hitPromise,
      new Promise<null>((resolve) => {
        timer = setTimeout(() => {
          console.warn(JSON.stringify({
            event: "rate_limit_fail_open",
            reason: "timeout",
            budget_ms: budget,
            cold: !isolateWarm,
            rpc: "rate_limit_hit",
          }));
          resolve(null);
        }, budget);
        // @ts-ignore — Deno's setTimeout return type isn't a Node Timer
        if (timer?.unref) timer.unref();
      }),
    ]);
  } catch (e) {
    console.warn(JSON.stringify({ event: "rate_limit_fail_open", reason: "error", rpc: "rate_limit_hit", msg: String((e as Error)?.message ?? e).slice(0, 200) }));
    return null;
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
