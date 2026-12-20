// Regression tests for rate-limit.ts's raceRateLimitCount — the fail-open
// timeout wrapper around the count_recent_events RPC used by all 7
// rate-limited edge functions. Added 2026-09-16 daily backend audit. This
// helper only exists because a *hang* (not an error) in that RPC once added
// its full unbounded delay to every request on the hot path (see the
// module's own top-of-file comment) — the exact failure mode a mocked-slow
// promise here can reproduce deterministically, without needing a real
// flaky DB to trigger it.
//
// Run: deno test supabase/functions/_shared/
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  _resetRateLimitWarmth,
  COLD_TIMEOUT_MS,
  raceRateLimitCount,
  raceRateLimitHit,
  WARM_TIMEOUT_MS,
} from "./rate-limit.ts";

Deno.test("raceRateLimitCount - returns the count on a fast, successful RPC", async () => {
  const rpc = Promise.resolve({ data: 3, error: null });
  assertEquals(await raceRateLimitCount(rpc, 800), 3);
});

Deno.test("raceRateLimitCount - returns 0 correctly (falsy-but-valid count)", async () => {
  // Regression guard: a naive `data || null` fallback anywhere in a caller
  // would misread a real "0 requests so far" as "check failed."
  const rpc = Promise.resolve({ data: 0, error: null });
  assertEquals(await raceRateLimitCount(rpc, 800), 0);
});

Deno.test("raceRateLimitCount - fails open (null) on an RPC error", async () => {
  const rpc = Promise.resolve({ data: null, error: { message: "connection reset" } });
  assertEquals(await raceRateLimitCount(rpc, 800), null);
});

Deno.test("raceRateLimitCount - fails open (null) when the RPC hangs past the timeout", async () => {
  // Simulated slow RPC. Its timer is ref'd (keeps the event loop alive while
  // the helper's unref'd timeout fires) and cleared after, so the leak
  // detector stays happy. A never-settling promise with no ref'd timer makes
  // Deno abort with "event loop has already resolved".
  let slowTimer: ReturnType<typeof setTimeout> | undefined;
  const hangingRpc = new Promise<{ data: number | null; error: unknown }>((resolve) => {
    slowTimer = setTimeout(() => resolve({ data: 7, error: null }), 5000);
  });
  const start = performance.now();
  const result = await raceRateLimitCount(hangingRpc, 50);
  const elapsed = performance.now() - start;
  clearTimeout(slowTimer);
  assertEquals(result, null);
  // The whole point of this helper: the caller gets an answer at ~timeoutMs,
  // not at ~5000ms. Generous upper bound to avoid CI flakiness.
  if (elapsed > 2000) {
    throw new Error(`raceRateLimitCount took ${elapsed}ms — timeout race did not win`);
  }
});

Deno.test("raceRateLimitCount - fails open (null) if the RPC promise itself rejects", async () => {
  const rejecting = Promise.reject(new Error("network error"));
  assertEquals(await raceRateLimitCount(rejecting, 800), null);
});

// 2026-12-12: cold-isolate budget. A cold isolate's first RPC (fresh
// PostgREST connection) gets COLD_TIMEOUT_MS instead of failing open at 800 ms.
function slowRpc(ms: number, data = 4) {
  let t: ReturnType<typeof setTimeout> | undefined;
  const p = new Promise<{ data: number | null; error: unknown }>((resolve) => {
    t = setTimeout(() => resolve({ data, error: null }), ms);
  });
  return { p, cancel: () => clearTimeout(t) };
}

Deno.test("raceRateLimitCount - cold isolate waits past the warm budget for the first RPC", async () => {
  _resetRateLimitWarmth();
  // Slower than the warm budget, well inside the cold one.
  const { p, cancel } = slowRpc(WARM_TIMEOUT_MS + 300);
  const result = await raceRateLimitCount(p);
  cancel();
  assertEquals(result, 4);
});

Deno.test("raceRateLimitCount - once warm, the 800 ms budget applies again", async () => {
  _resetRateLimitWarmth();
  assertEquals(await raceRateLimitCount(Promise.resolve({ data: 1, error: null })), 1);
  const { p, cancel } = slowRpc(WARM_TIMEOUT_MS + 300);
  const start = performance.now();
  const result = await raceRateLimitCount(p);
  const elapsed = performance.now() - start;
  cancel();
  assertEquals(result, null);
  if (elapsed > COLD_TIMEOUT_MS - 200) {
    throw new Error(`warm isolate used the cold budget (${elapsed}ms)`);
  }
});

Deno.test("raceRateLimitCount - an RPC error still warms the isolate", async () => {
  _resetRateLimitWarmth();
  assertEquals(
    await raceRateLimitCount(Promise.resolve({ data: null, error: { message: "boom" } })),
    null,
  );
  const { p, cancel } = slowRpc(WARM_TIMEOUT_MS + 300);
  const result = await raceRateLimitCount(p);
  cancel();
  assertEquals(result, null);
});

Deno.test("raceRateLimitCount - cold isolate still fails open on a real hang", async () => {
  _resetRateLimitWarmth();
  const { p, cancel } = slowRpc(COLD_TIMEOUT_MS + 2000);
  const start = performance.now();
  const result = await raceRateLimitCount(p);
  const elapsed = performance.now() - start;
  cancel();
  assertEquals(result, null);
  if (elapsed > COLD_TIMEOUT_MS + 1000) {
    throw new Error(`cold budget not enforced (${elapsed}ms)`);
  }
});

Deno.test("raceRateLimitHit - returns allowed payload", async () => {
  const rpc = Promise.resolve({ data: { allowed: true, reason: null, hour: 1, day: 1 }, error: null });
  assertEquals(await raceRateLimitHit(rpc, 800), { allowed: true, reason: null, hour: 1, day: 1 });
});

Deno.test("raceRateLimitHit - returns denied payload with reason", async () => {
  const rpc = Promise.resolve({ data: { allowed: false, reason: "day", hour: 4, day: 100 }, error: null });
  assertEquals(await raceRateLimitHit(rpc, 800), { allowed: false, reason: "day", hour: 4, day: 100 });
});

Deno.test("raceRateLimitHit - fails open on RPC error and on malformed payload", async () => {
  assertEquals(await raceRateLimitHit(Promise.resolve({ data: null, error: { message: "x" } }), 800), null);
  assertEquals(await raceRateLimitHit(Promise.resolve({ data: { hour: 1 }, error: null }), 800), null);
});

Deno.test("raceRateLimitHit - fails open when the RPC hangs past the timeout", async () => {
  let t: ReturnType<typeof setTimeout> | undefined;
  const slow = new Promise<{ data: unknown; error: unknown }>((r) => {
    t = setTimeout(() => r({ data: { allowed: false, reason: "hour", hour: 99, day: null }, error: null }), 200);
  });
  assertEquals(await raceRateLimitHit(slow, 20), null);
  await slow;
  if (t !== undefined) clearTimeout(t);
});
