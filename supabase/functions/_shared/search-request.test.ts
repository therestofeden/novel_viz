import { assertEquals, assertRejects } from "jsr:@std/assert@1";
import { PayloadTooLargeError } from "./body-limit.ts";
import { errorForLog, readSearchInput } from "./search-request.ts";

const URL_ = "https://x.supabase.co/functions/v1/search-books?forceFunctionRegion=eu-west-1";
const post = (body: string) => new Request(URL_, { method: "POST", body });

Deno.test("POST: query and limit come from the body, sent as text/plain", async () => {
  const req = post(JSON.stringify({ q: "  Cent'anni di solitudine & più? ", limit: 8 }));
  assertEquals(req.headers.get("content-type"), "text/plain;charset=UTF-8");
  assertEquals(await readSearchInput(req), { q: "Cent'anni di solitudine & più?", limit: 8 });
});

Deno.test("GET: old tabs and keep-warm still work", async () => {
  assertEquals(await readSearchInput(new Request(`${URL_}&q=dune&limit=8`)), { q: "dune", limit: 8 });
  assertEquals(await readSearchInput(new Request(`${URL_}&q=`)), { q: "", limit: 6 });
});

Deno.test("limit is kept within 1..10 for both methods", async () => {
  for (const [given, want] of [["abc", 6], [99, 10], [0, 1], [3.7, 3], [null, 6]] as const) {
    assertEquals((await readSearchInput(post(JSON.stringify({ q: "dune", limit: given })))).limit, want);
  }
  assertEquals((await readSearchInput(new Request(`${URL_}&q=dune&limit=abc`))).limit, 6);
});

Deno.test("a body that is not a search is an empty search, never a crash", async () => {
  for (const b of ["null", "[]", "5", "{}", '{"q":{"a":1}}', '{"q":["dune"]}']) {
    assertEquals((await readSearchInput(post(b))).q, "");
  }
});

Deno.test("malformed and oversized bodies are rejected", async () => {
  await assertRejects(() => readSearchInput(post("{")), SyntaxError);
  await assertRejects(() => readSearchInput(post("")), SyntaxError);
  await assertRejects(() => readSearchInput(post(JSON.stringify({ q: "a".repeat(5000) }))), PayloadTooLargeError);
});

Deno.test("the longest allowed query fits, even fully escaped", async () => {
  const q = "é".repeat(200);
  const body = `{"q":"${"\\u00e9".repeat(200)}","limit":8}`;
  assertEquals((await readSearchInput(post(body))).q, q);
});

Deno.test("errorForLog drops the query string but keeps host and reason", () => {
  const e = new TypeError("error sending request for url (https://openlibrary.org/search.json?q=secret+book&limit=8): timed out");
  const out = errorForLog(e);
  assertEquals(out.includes("secret"), false);
  assertEquals(out, "TypeError: error sending request for url (https://openlibrary.org/search.json?[redacted]): timed out");
  assertEquals(errorForLog(new Error("upstream 503")), "Error: upstream 503");
});
