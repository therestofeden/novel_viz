import { assertEquals } from "jsr:@std/assert@1";
import { betaHidden, betaHiddenResponse } from "./beta-features.ts";

const db = (r: { data: unknown; error?: unknown }) => ({ rpc: () => Promise.resolve({ error: null, ...r }) });

Deno.test("a listed feature is hidden and others stay open", async () => {
  assertEquals(await betaHidden(db({ data: ["takeaways"] }), "takeaways", "u"), true);
  assertEquals(await betaHidden(db({ data: ["takeaways"] }), "refine", "u"), false);
  assertEquals(await betaHidden(db({ data: [] }), "takeaways", "admin"), false);
});

Deno.test("a failed, odd or slow check is unknown, never open", async () => {
  assertEquals(await betaHidden(db({ data: null, error: { message: "x" } }), "refine", null), null);
  assertEquals(await betaHidden(db({ data: null }), "refine", null), null);
  assertEquals(await betaHidden({ rpc: () => { throw new Error("x"); } }, "refine", null), null);
  assertEquals(await betaHidden({ rpc: () => new Promise(() => {}) }, "refine", null, 10), null);
});

Deno.test("refusals keep the CORS headers", async () => {
  const r = betaHiddenResponse(true, { "Access-Control-Allow-Origin": "https://x" });
  assertEquals([r.status, r.headers.get("access-control-allow-origin"), (await r.json()).code], [403, "https://x", "beta_hidden"]);
  assertEquals(betaHiddenResponse(null, {}).status, 503);
});
