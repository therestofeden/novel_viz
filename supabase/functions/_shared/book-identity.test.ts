import { assertEquals } from "jsr:@std/assert@1";
import { isPlaceholderName, resolveIdentity } from "./book-identity.ts";

const ASKED = "Sotto lo stesso cielo. Giappone, Taiwan e Corea, i rivali di Pechino che stanno facendo grande l'Asia";

Deno.test("an 'Unknown' title falls back to what the reader asked for", () => {
  assertEquals(resolveIdentity({ title: "Unknown", author: "Unknown" }, { title: ASKED, author: "" }), { title: ASKED, author: "Unknown" });
  assertEquals(resolveIdentity({}, { title: ASKED, author: "Giulia Pompili" }), { title: ASKED, author: "Giulia Pompili" });
});

Deno.test("two unrecognised books never share an identity", () => {
  const a = resolveIdentity({ title: "Unknown", author: "Unknown" }, { title: "Book A" });
  const b = resolveIdentity({ title: "Unknown", author: "Unknown" }, { title: "Book B" });
  assertEquals(a.title === b.title, false);
});

Deno.test("real names pass through, including titles that contain the word", () => {
  assertEquals(resolveIdentity({ title: "The Road to Reality", author: "Roger Penrose" }, { title: "penrose the road to reality" }), { title: "The Road to Reality", author: "Roger Penrose" });
  for (const t of ["The Unknown Soldier", "Unknown Pleasures", "None of This Is True", "Nada", "Untitled Love Story"]) assertEquals(isPlaceholderName(t), false, t);
  for (const t of ["unknown", " Unknown. ", "(Unknown)", "N/A", "Unknown author", "Not confirmed", "", null]) assertEquals(isPlaceholderName(t), true, String(t));
});
