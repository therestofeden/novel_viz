import { describe, expect, it } from "vitest";
import { functionUrl, FUNCTION_REGION, pinnedFunction } from "@/lib/functions-url";

describe("functionUrl", () => {
  it("pins to the DB region by default", () => {
    expect(FUNCTION_REGION).toBe("eu-west-1");
    const u = new URL(functionUrl("popular-books"));
    expect(u.pathname).toBe("/functions/v1/popular-books");
    expect(u.searchParams.get("forceFunctionRegion")).toBe("eu-west-1");
  });
  it("encodes query params round-trip", () => {
    const q = "Cent'anni di solitudine & more?";
    const u = new URL(functionUrl("resolve-buy-link", { q, limit: 8 }));
    expect(u.searchParams.get("q")).toBe(q);
    expect(u.searchParams.get("limit")).toBe("8");
    expect(u.searchParams.get("forceFunctionRegion")).toBe("eu-west-1");
  });
});

describe("pinnedFunction", () => {
  it("survives supabase-js URL construction with the region param", () => {
    const u = new URL(`https://x.supabase.co/functions/v1/${pinnedFunction("membership")}`);
    expect(u.pathname).toBe("/functions/v1/membership");
    expect(u.searchParams.get("forceFunctionRegion")).toBe("eu-west-1");
  });
});
