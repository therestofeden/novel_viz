import { assertEquals, assertStringIncludes } from "jsr:@std/assert@1";
import { needsEditionTitles, olSearchUrl, plainQuery, simplerQuery, tooShortForCatalogue } from "./ol-query.ts";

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

Deno.test("characters the catalogue reads as operators never reach it", () => {
  assertEquals(plainQuery("Marco Balzano - Resto qui"), "Marco Balzano Resto qui");
  assertEquals(plainQuery("Chip War: The Fight for the World\u2019s Most Critical Technology"), "Chip War The Fight for the World's Most Critical Technology");
  assertEquals(plainQuery("Do Androids Dream of Electric Sheep?"), "Do Androids Dream of Electric Sheep");
  assertEquals(plainQuery("978-0-7352-1129-2"), "978-0-7352-1129-2");
  assertEquals(plainQuery("單車失竊記"), "單車失竊記");
});

Deno.test("one simpler search when the exact words find nothing", () => {
  assertEquals(simplerQuery("resto qui di marco balzano"), "resto qui marco balzano");
  assertEquals(simplerQuery("fourth wing by rebecca yarros"), "fourth wing rebecca yarros");
  assertEquals(simplerQuery("armi, acciaio e malattie. breve storia degli ultimi tredicimila anni"), "armi, acciaio e malattie");
  assertEquals(simplerQuery("Outlive: The Science and Art of Longevity"), "Outlive");
  assertEquals(simplerQuery("battle royale"), null);
});

Deno.test("titles under three characters are not sent", () => {
  for (const q of ["v.", "it", "Q", "三体"]) assertEquals(tooShortForCatalogue(q), true, q);
  for (const q of ["dune", "1q84", "單車失竊記", "4 3 2 1"]) assertEquals(tooShortForCatalogue(q), false, q);
});

Deno.test("a pasted subtitle doesn't trigger the slow editions request", () => {
  assertEquals(needsEditionTitles("Chip War: The Fight for the World's Most Critical Technology", [{ title: "Chip War" }]), false);
});
