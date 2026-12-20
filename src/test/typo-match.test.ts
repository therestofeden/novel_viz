import { describe, expect, it } from "vitest";
import { isLikelyTypoOf, levenshtein } from "@/lib/typo-match";

describe("isLikelyTypoOf", () => {
  it("catches small misspellings of the suggested title", () => {
    expect(isLikelyTypoOf("Pride and Prejudise", "Pride and Prejudice")).toBe(true);
    expect(isLikelyTypoOf("the grate gatsby", "The Great Gatsby")).toBe(true);
    expect(isLikelyTypoOf("Crime and Punishmnet by Dostoevsky", "Crime and Punishment")).toBe(true);
    expect(isLikelyTypoOf("Cent'anni di solitudine", "Cent’anni di solitudine")).toBe(false); // same after normalising
  });
  it("leaves different books alone", () => {
    expect(isLikelyTypoOf("Dune Messiah", "Dune")).toBe(false);
    expect(isLikelyTypoOf("Emma", "Gemma")).toBe(false);
    expect(isLikelyTypoOf("Pride and Prejudice", "Pride and Prejudice")).toBe(false);
    expect(isLikelyTypoOf("Tirza", "Tirza")).toBe(false);
  });
  it("levenshtein basics", () => {
    expect(levenshtein("kitten", "sitting")).toBe(3);
    expect(levenshtein("", "abc")).toBe(3);
  });
});
