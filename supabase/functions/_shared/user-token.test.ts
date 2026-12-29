// Run: deno test supabase/functions/_shared/
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { userTokenCandidate } from "./user-token.ts";

const b64url = (o: unknown) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const jwt = (claims: unknown) => `${b64url({ alg: "none" })}.${b64url(claims)}.c2ln`;

Deno.test("userTokenCandidate - keeps a signed-in user's token", () => {
  const t = jwt({ role: "authenticated", sub: "11111111-2222-3333-4444-555555555555" });
  assertEquals(userTokenCandidate(`Bearer ${t}`), t);
  assertEquals(userTokenCandidate(`bearer ${t}`), t);
});

Deno.test("userTokenCandidate - keeps user tokens whatever their length or characters", () => {
  // Every base64 padding case, plus names that produce - and _ in base64url.
  for (const name of ["", "a", "ab", "abc", "Zoë ÿÿÿ", "読者?>~"]) {
    const t = jwt({ sub: "u1", user_metadata: { name } });
    assertEquals(userTokenCandidate(`Bearer ${t}`), t);
  }
});

Deno.test("userTokenCandidate - drops the project's public keys", () => {
  assertEquals(userTokenCandidate(`Bearer ${jwt({ role: "anon", ref: "x" })}`), null);
  assertEquals(userTokenCandidate("Bearer sb_publishable_example"), null);
});

Deno.test("userTokenCandidate - drops missing or malformed values without throwing", () => {
  for (const v of [null, undefined, "", "Bearer ", "Bearer a.b.c", "Bearer a.%%%.c", `Bearer ${jwt(null)}`, `Bearer ${jwt({ sub: 5 })}`]) {
    assertEquals(userTokenCandidate(v), null);
  }
});
