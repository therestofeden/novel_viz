// Cases found by replaying 183 reader searches on 2026-12-28.
import { describe, expect, it } from "vitest";
import { indexBook, isIsbn, mergeSuggestions, searchLocal } from "@/lib/local-search";

const idx = [
  ["M Train", "Patti Smith"], ["The Body in the Library", "Agatha Christie"], ["The Midnight Library", "Matt Haig"],
  ["The Tale of Genji", "Murasaki Shikibu"], ["The Handmaid's Tale", "Margaret Atwood"], ["L'amica geniale", "Elena Ferrante"],
  ["Love in the Time of Cholera", "Gabriel García Márquez"], ["Blood, Bones and Butter", "Gabrielle Hamilton"],
].map(([title, author], i) => indexBook({ title, author, popularity: 100 - i }));
const first = (q: string) => searchLocal(idx, q)[0]?.title;

describe("the instant list", () => {
  it("doesn't match an author's name on a single letter", () => expect(searchLocal(idx, "michela murgia")).toEqual([]));
  it("puts a typo of the title above a title that shares small words", () => {
    expect(first("the midnigt library")).toBe("The Midnight Library");
    expect(first("the handmaids tale")).toBe("The Handmaid's Tale");
  });
  it("reads a phone's curly apostrophe", () => expect(first("l’amica geniale")).toBe("L'amica geniale"));
  it("still finds half-remembered titles", () => expect(first("love at the time")).toBe("Love in the Time of Cholera"));
});

describe("merging with the catalogue", () => {
  const b = (title: string, author: string) => ({ title, author });
  it("puts the exact title first even when only the catalogue has it", () => {
    expect(mergeSuggestions("butter", [b("Blood, Bones and Butter", "Gabrielle Hamilton")], [b("Butter", "Asako Yuzuki")])[0].author).toBe("Asako Yuzuki");
  });
  it("ignores commas when deciding what is exact, so our own book stays first", () => {
    const r = mergeSuggestions("tomorrow and tomorrow and tomorrow", [b("Tomorrow, and Tomorrow, and Tomorrow", "Gabrielle Zevin")], [b("Tomorrow and tomorrow and tomorrow", "Aldous Huxley")]);
    expect(r.map((x) => x.author)).toEqual(["Gabrielle Zevin", "Aldous Huxley"]);
  });
});

it("recognises a pasted ISBN and nothing else", () => {
  for (const q of ["9788804738879", "978-0-7352-1129-2", "080442957X"]) expect(isIsbn(q)).toBe(true);
  for (const q of ["1984", "2666", "11/22/63", "1Q84"]) expect(isIsbn(q)).toBe(false);
});
