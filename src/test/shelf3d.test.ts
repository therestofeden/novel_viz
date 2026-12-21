import { describe, expect, it } from "vitest";

import { bookInk, glyphSource } from "@/lib/dna-glyph";
import { arrangeBooks, authorSortKey, openness, shelfDims, shelfLayout, shapeDistance, spineSize, titledGlyph, type Shelf3DBook } from "@/lib/shelf3d";

const FIC = [
  "interiority", "plot_density", "time_linearity", "scale", "realism", "tonal_register",
  "prose_density", "moral_ambiguity", "character_vs_plot", "political_charge",
  "formal_experimentation", "ending_openness",
];
const NF = [
  "accessibility", "idea_density", "structure", "scope", "evidence_rigor", "tone",
  "prose_density", "certainty", "theory_vs_case", "political_charge", "structural_innovation", "actionability",
];
const book = (title: string, author: string, recency: number, scores?: number[], nf = false): Shelf3DBook => ({
  key: title,
  title,
  author,
  status: "finished",
  rating: null,
  recency,
  glyph: scores ? glyphSource(title, nf ? "nonfiction" : "fiction", scores.map((score, i) => ({ id: (nf ? NF : FIC)[i], score }))) : null,
});

const stoner = book("Stoner", "John Williams", 1, [92, 20, 50, 25, 100, 15, 65, 75, 95, 35, 10, 15]);
const remains = book("The Remains of the Day", "Kazuo Ishiguro", 2, [85, 30, 40, 30, 95, 40, 70, 60, 80, 40, 30, 60]);
const odyssey = book("The Odyssey", "Homer", 3, [35, 85, 20, 95, 25, 40, 75, 60, 40, 50, 70, 20]);
const lotr = book("The Lord of the Rings", "J.R.R. Tolkien", 4, [60, 80, 85, 90, 10, 40, 55, 20, 50, 50, 20, 20]);
const prince = book("The Prince", "Niccolò Machiavelli", 5, [78, 82, 85, 58, 42, 28, 60, 90, 55, 95, 45, 88], true);
const bare = book("Unanalysed", "Ann Author", 6);
const ALL = [stoner, remains, odyssey, lotr, prince, bare];
const titles = (bs: Shelf3DBook[]) => bs.map((b) => b.title);

describe("arrangeBooks", () => {
  it("recent: newest first", () => {
    expect(titles(arrangeBooks(ALL, "recent"))).toEqual([
      "Unanalysed", "The Prince", "The Lord of the Rings", "The Odyssey", "The Remains of the Day", "Stoner",
    ]);
  });

  it("author: by surname, accents ignored", () => {
    expect(titles(arrangeBooks(ALL, "author"))).toEqual([
      "Unanalysed", "The Odyssey", "The Remains of the Day", "The Prince", "The Lord of the Rings", "Stoner",
    ]);
    expect(authorSortKey("Kazuo Ishiguro")).toBe("ishiguro");
    expect(authorSortKey("Sargent, Stachurski")).toBe("sargent");
  });

  it("shape: similar DNA stands together, fiction then non-fiction, unanalysed last", () => {
    const out = titles(arrangeBooks(ALL, "shape"));
    expect(out.slice(-2)).toEqual(["The Prince", "Unanalysed"]);
    const fic = out.slice(0, 4);
    // the two quiet realist novels sit side by side, as do the two epics
    expect(Math.abs(fic.indexOf("Stoner") - fic.indexOf("The Remains of the Day"))).toBe(1);
    expect(Math.abs(fic.indexOf("The Odyssey") - fic.indexOf("The Lord of the Rings"))).toBe(1);
  });

  it("never drops or duplicates a book", () => {
    for (const m of ["recent", "author", "shape"] as const) {
      expect(new Set(titles(arrangeBooks(ALL, m))).size).toBe(ALL.length);
    }
  });
});

describe("geometry", () => {
  const dims = shelfDims(1024);

  it("shapeDistance needs six shared axes", () => {
    expect(shapeDistance([10, 10, 10, 10, 10, 10, null, null, null, null, null, null], Array(12).fill(20))).toBe(100);
    expect(shapeDistance([10, null, null, null, null, null, null, null, null, null, null, null], Array(12).fill(20))).toBe(Infinity);
  });

  it("spine sizes are stable and inside the bounds", () => {
    const a = spineSize("Middlemarch", dims);
    expect(spineSize("Middlemarch", dims)).toEqual(a);
    expect(a.w).toBeGreaterThanOrEqual(dims.wMin);
    expect(a.w).toBeLessThanOrEqual(dims.wMax);
    expect(a.h).toBeLessThanOrEqual(dims.H);
  });

  it("the centred book is fully open and sits at 0; neighbours sit apart", () => {
    const widths = [40, 40, 40, 40, 40];
    const { centers, open } = shelfLayout(widths, 2, dims);
    expect(open).toEqual([0, 0, 1, 0, 0]);
    expect(centers[2]).toBeCloseTo(0);
    // the open book takes D + margins, so its neighbours clear its cover
    expect(centers[3] - centers[2]).toBeCloseTo(dims.D / 2 + dims.margin + dims.gap + 20);
    expect(centers[1]).toBeCloseTo(-centers[3]);
  });

  it("is continuous between two books", () => {
    const widths = [36, 52, 44];
    const a = shelfLayout(widths, 0.999, dims).centers;
    const b = shelfLayout(widths, 1, dims).centers;
    a.forEach((c, i) => expect(Math.abs(c - b[i])).toBeLessThan(1));
    expect(openness(1, 0.5)).toBeCloseTo(0.5);
    expect(openness(1, 0.5, true)).toBe(1);
  });
});

describe("titledGlyph", () => {
  // /shelf builds its glyphs from DNA rows that carry no title.
  const untitled = glyphSource("", "fiction", [{ id: "tonal_register", score: 20 }]);
  it("gives each book the colour of its own title, the same one the home shelf uses", () => {
    const names = ["Stoner", "Beloved", "The Trial", "Middlemarch", "Hunger", "The Plague", "Oblomov", "Voss"];
    const inks = names.map((t) => bookInk(titledGlyph(untitled, t)!).ink);
    expect(new Set(inks).size).toBeGreaterThan(3);
    names.forEach((t, i) => expect(inks[i]).toBe(bookInk(glyphSource(t, "fiction", [{ id: "tonal_register", score: 20 }])).ink));
  });
  it("leaves the shared glyph alone and passes nothing through as null", () => {
    titledGlyph(untitled, "Stoner");
    expect(untitled.title).toBe("");
    expect(titledGlyph(undefined, "Stoner")).toBeNull();
  });
});
