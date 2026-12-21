import { assertEquals } from "jsr:@std/assert@1";
import { withoutShelved } from "./saved-picks.ts";

const picks = { rationale: "x", recommendations: [
  { title: "Crime and Punishment", author: "Fyodor Dostoevsky" },
  { title: "Le città invisibili", author: "Italo Calvino" },
  { title: "Dune", author: "Frank Herbert" },
] };
const titles = (p: typeof picks) => p.recommendations.map((r) => r.title);

Deno.test("drops picks the reader has shelved since, across accents and translator notes", () => {
  const out = withoutShelved(picks, [
    { title: "Crime and Punishment", author: "Fyodor Dostoevsky (Trans. Michael R. Katz)" },
    { title: "Le Citta Invisibili", author: "Italo Calvino" },
  ]);
  assertEquals(titles(out), ["Dune"]);
  assertEquals(out.rationale, "x");
  assertEquals(picks.recommendations.length, 3);
});

Deno.test("keeps a different book that shares a title", () => {
  assertEquals(titles(withoutShelved(picks, [{ title: "Dune", author: "Someone Else" }])).length, 3);
});

Deno.test("passes through an empty shelf and a payload without picks", () => {
  assertEquals(withoutShelved(picks, []).recommendations.length, 3);
  assertEquals(withoutShelved(null, [{ title: "Dune", author: "" }]), null);
});
