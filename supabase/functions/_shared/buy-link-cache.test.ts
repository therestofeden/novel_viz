import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { buyLinkCacheHeaders, isPinnedCountry } from "./buy-link-cache.ts";

Deno.test("pinned country is publicly cacheable, varies only on Origin", () => {
  const h = buyLinkCacheHeaders(true);
  assertEquals(h["Cache-Control"], "public, max-age=86400");
  assertEquals(h["Vary"], "Origin");
});

Deno.test("geo-detected country is private and varies on every geo header", () => {
  const h = buyLinkCacheHeaders(false);
  assertEquals(h["Cache-Control"].startsWith("private"), true);
  for (const k of ["Origin", "CF-IPCountry", "X-Vercel-IP-Country", "X-Country-Code", "Accept-Language"]) {
    assertEquals(h["Vary"].includes(k), true, k);
  }
});

Deno.test("isPinnedCountry accepts only two letters", () => {
  assertEquals(isPinnedCountry("it"), true);
  assertEquals(isPinnedCountry("GB"), true);
  assertEquals(isPinnedCountry(null), false);
  assertEquals(isPinnedCountry(""), false);
  assertEquals(isPinnedCountry("1A"), false);
  assertEquals(isPinnedCountry("ITA"), false);
});
