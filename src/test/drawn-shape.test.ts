import { describe, expect, it } from "vitest";

import {
  type Answers, QUALITIES, QUESTIONS, averageOf, booksNear, countAnswers, findMatches, nextQuestion,
  placeOf, saidScores, scoreAt, sentenceFor, sentenceForBooks, sentenceForDrawing, tasteFrom, whatTheyFinish,
} from "@/lib/drawn-shape";
import { SHAPE_BOOKS } from "@/lib/shape-books";
import { DNA_AXIS_IDS } from "@/lib/novel-types";

const book = (title: string) => {
  const b = SHAPE_BOOKS.find((x) => x.title === title);
  if (!b) throw new Error(`${title} is not on the list`);
  return b;
};
const tone = DNA_AXIS_IDS.indexOf("tonal_register");
const titles = (m: Array<{ book: { title: string } }>) => m.map((x) => x.book.title);

describe("the books behind the shape", () => {
  it("are real, whole and listed once", () => {
    expect(SHAPE_BOOKS.length).toBeGreaterThan(100);
    expect(new Set(SHAPE_BOOKS.map((b) => b.slug)).size).toBe(SHAPE_BOOKS.length);
    for (const b of SHAPE_BOOKS) {
      expect(b.slug, b.title).toMatch(/^[a-z0-9-]+$/);
      expect(b.author, b.title).not.toBe("");
      expect(b.scores).toHaveLength(12);
      expect(b.scores.every((s) => s >= 0 && s <= 100)).toBe(true);
    }
  });
});

describe("the twelve qualities", () => {
  it("are the twelve on the glyph, in the same order, five of them asked", () => {
    expect(QUALITIES.map((q) => q.id)).toEqual([...DNA_AXIS_IDS]);
    expect(QUESTIONS).toEqual(["tonal_register", "character_vs_plot", "realism", "scale", "time_linearity"]);
  });

  it("the slider moves through the books, not the raw scores", () => {
    const sorted = SHAPE_BOOKS.map((b) => b.scores[tone]).sort((a, b) => a - b);
    expect(scoreAt(tone, 0)).toBe(sorted[0]);
    expect(scoreAt(tone, 100)).toBe(sorted[sorted.length - 1]);
    // half the books are darker than the middle of the slider
    const darker = sorted.filter((s) => s < scoreAt(tone, 50)).length / sorted.length;
    expect(darker).toBeGreaterThan(0.35);
    expect(darker).toBeLessThan(0.6);
    expect(placeOf(tone, 0)).toBeLessThan(5);
    expect(placeOf(tone, 100)).toBeGreaterThan(95);
  });

  it("names well-known books near the slider, but none for the ending (it would give it away)", () => {
    expect(titles(booksNear("tonal_register", 0).map((b) => ({ book: b })))).toContain("Nineteen Eighty-Four");
    expect(titles(booksNear("tonal_register", 100).map((b) => ({ book: b })))).toContain("Pride and Prejudice");
    expect(booksNear("ending_openness", 50)).toEqual([]);
    for (const q of QUALITIES) {
      if (q.id === "ending_openness") continue;
      for (const at of [0, 25, 50, 75, 100]) expect(booksNear(q.id, at).length, `${q.id} at ${at}`).toBeGreaterThan(0);
    }
  });
});

describe("going through the questions", () => {
  it("asks the five in order, then stops", () => {
    expect(nextQuestion("tonal_register", {})).toBe("character_vs_plot");
    expect(nextQuestion("time_linearity", {})).toBeNull();
  });

  it("after a side trip to another quality, goes back to the first one not answered", () => {
    expect(nextQuestion("prose_density", { tonal_register: 90 })).toBe("character_vs_plot");
    const all: Answers = Object.fromEntries(QUESTIONS.map((id) => [id, 50]));
    expect(nextQuestion("prose_density", all)).toBeNull();
  });
});

describe("the sentence", () => {
  it("says back what they set", () => {
    expect(sentenceFor({ tonal_register: 90, character_vs_plot: 80, realism: 85, scale: 20, time_linearity: 85 })).toBe(
      "You like light, small, realistic books that put people first and run straight through.",
    );
    expect(sentenceFor({ realism: 5 })).toBe("You like strange books.");
  });

  it("doesn't make up a taste from answers in the middle, or from none", () => {
    expect(sentenceFor({ tonal_register: 50, scale: 60 })).toBe("You like a bit of everything.");
    expect(sentenceFor({})).toBe("You like a bit of everything.");
  });

  it("answers about the other seven don't end up in it", () => {
    expect(sentenceFor({ prose_density: 95, political_charge: 2 })).toBe("You like a bit of everything.");
  });

  it("puts loved books into words only where they are plainly alike", () => {
    const of = (...t: string[]) => sentenceForBooks(averageOf(t.map((x) => ({ scores: book(x).scores })))!);
    expect(of("Pride and Prejudice", "Emma", "Sense and Sensibility")).toMatch(/^You like light, small/);
    expect(of("The Hobbit", "Frankenstein", "The Great Gatsby")).toBe("Your books are nothing alike.");
  });
});

describe("the taste we suggest from", () => {
  const dark = { tonal_register: 5 } satisfies Answers;

  it("is what they said, while there are no books", () => {
    const t = tasteFrom(dark, []);
    expect(t[tone]).toBe(saidScores(dark)[tone]);
    expect(t.filter((x) => x !== null)).toHaveLength(1);
  });

  it("moves to what they read, one book at a time, and never drops the answers", () => {
    const light = { scores: book("Emma").scores };
    const at = (n: number) => tasteFrom(dark, Array.from({ length: n }, () => light))[tone]!;
    const said = saidScores(dark)[tone]!;
    expect(at(1)).toBeGreaterThan(said);
    expect(at(3)).toBeGreaterThan(at(1));
    expect(at(20)).toBeGreaterThan(at(3));
    expect(at(20)).toBeLessThan(book("Emma").scores[tone]);
    // the eleven qualities they said nothing about come from the books alone
    expect(tasteFrom(dark, [light])[0]).toBe(book("Emma").scores[0]);
  });

  it("listens more to books they rated higher", () => {
    const books = (emma: number, bleak: number) => [
      { scores: book("Emma").scores, rating: emma },
      { scores: book("Nineteen Eighty-Four").scores, rating: bleak },
    ];
    expect(tasteFrom({}, books(10, 5))[tone]!).toBeGreaterThan(tasteFrom({}, books(5, 10))[tone]!);
  });

  it("ignores books with hardly any DNA", () => {
    const empty = { scores: Array.from({ length: 12 }, () => null) };
    expect(tasteFrom(dark, [empty])).toEqual(tasteFrom(dark, []));
    expect(averageOf([empty])).toBeNull();
  });
});

describe("the suggestions", () => {
  const taste = saidScores({ tonal_register: 90, character_vs_plot: 80, realism: 85, scale: 20, time_linearity: 85 });

  it("are three books by three writers, each saying what it is close on", () => {
    const m = findMatches(taste);
    expect(m).toHaveLength(3);
    expect(new Set(m.map((x) => x.book.author)).size).toBe(3);
    for (const x of m) expect(x.why).toMatch(/^Closest on [a-z ]+ and [a-z ]+$/);
  });

  it("leave out books they already have, whatever the spelling", () => {
    const first = findMatches(taste)[0].book.title;
    expect(titles(findMatches(taste, [first.toUpperCase()]))).not.toContain(first);
    expect(titles(findMatches(book("The Hobbit").scores, ["Hobbit"]))).not.toContain("The Hobbit");
  });

  it("find the book itself when the taste is exactly that book", () => {
    expect(titles(findMatches(book("Stoner").scores))[0]).toBe("Stoner");
  });

  it("are none when there is nothing to go by", () => {
    expect(findMatches(saidScores({}))).toEqual([]);
  });
});

describe("what they said against what they finish", () => {
  const avg = (...t: string[]) => averageOf(t.map((x) => ({ scores: book(x).scores })))!;
  const DARK = ["Nineteen Eighty-Four", "Never Let Me Go", "The Bell Jar"];

  it("points out the widest gap", () => {
    expect(whatTheyFinish({ tonal_register: 84 }, avg(...DARK))).toBe("You said you like light books. You keep finishing dark ones.");
  });

  it("says when they match", () => {
    expect(whatTheyFinish({ tonal_register: 10 }, avg(...DARK))).toBe("You said you like dark books, and that is what you finish.");
  });

  it("says nothing when their answers or their books are in the middle", () => {
    expect(whatTheyFinish({ tonal_register: 50 }, avg(...DARK))).toBeNull();
    expect(whatTheyFinish({}, avg(...DARK))).toBeNull();
    expect(whatTheyFinish({ tonal_register: 84 }, avg("Pride and Prejudice", "Nineteen Eighty-Four"))).toBeNull();
  });

  it("while drawing: the answers, the loved books, or the gap between the two", () => {
    const loved = DARK.map((t) => ({ scores: book(t).scores }));
    expect(sentenceForDrawing({ tonal_register: 84 }, [])).toBe("You like light books.");
    expect(sentenceForDrawing({ tonal_register: 84 }, loved)).toBe("You said you like light books. The ones you loved are dark.");
    expect(sentenceForDrawing({ tonal_register: 10 }, loved)).toBe("You like dark books.");
    expect(sentenceForDrawing({}, loved)).toBe(sentenceForBooks(averageOf(loved)!));
    expect(sentenceForDrawing({ tonal_register: 50 }, loved)).toBe(sentenceForBooks(averageOf(loved)!));
  });

  it("counts only the qualities they set", () => {
    expect(countAnswers({ tonal_register: 5, scale: 50 })).toBe(2);
  });
});
