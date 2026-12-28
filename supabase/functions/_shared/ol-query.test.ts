import { assertEquals, assertStringIncludes } from "jsr:@std/assert@1";
import { needsEditionTitles, olSearchUrl } from "./ol-query.ts";

Deno.test("the first request is light: no editions, 10 rows, query encoded", () => {
  const u = olSearchUrl("q", "l'arte & la guerra");
  assertEquals(u.includes("editions"), false);
  assertStringIncludes(u, "limit=10");
  assertStringIncludes(u, "q=l'arte%20%26%20la%20guerra");
  assertStringIncludes(olSearchUrl("q", "x", true), "editions.title");
});

Deno.test("editions are asked for only when the match was on a translated title", () => {
  assertEquals(needsEditionTitles("before the coffee gets cold", [{ title: "コーヒーが冷めないうちに", author_name: ["川口俊和"] }]), true);
  assertEquals(needsEditionTitles("cent'anni di solitudine", [{ title: "Cien años de soledad", author_name: ["Gabriel García Márquez"] }]), true);
  assertEquals(needsEditionTitles("battle royale", [{ title: "Battle royale" }, { title: "Fortnite Battle Royale hacks" }]), false);
  assertEquals(needsEditionTitles("garcia marquez", [{ title: "Cien años de soledad", author_name: ["Gabriel García Márquez"] }]), false);
  assertEquals(needsEditionTitles("la bicicletta ruba", [{ title: "La bicicletta rubata" }]), false);
  assertEquals(needsEditionTitles("nothing", []), false);
});
