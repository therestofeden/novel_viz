import { beforeEach, describe, expect, it } from "vitest";
import { readableParam, showBookUrl } from "@/lib/book-url";

const TITLE = "Sotto lo stesso cielo. Giappone, Taiwan e Corea, i rivali di Pechino che stanno facendo grande l'Asia";

describe("book addresses", () => {
  beforeEach(() => window.history.replaceState(null, "", "/"));
  it("has no %20 or %2C and reads back exactly", () => {
    expect(readableParam(TITLE)).not.toContain("%");
    for (const t of [TITLE, "C++ & C#: 100% più?", "Perché / no \"x\"", "單車失竊記", "a+b=c"]) {
      expect(new URLSearchParams(`?book=${readableParam(t)}`).get("book")).toBe(t);
      expect(new URL(`https://x.y/?book=${readableParam(t)}`).searchParams.get("book")).toBe(t);
    }
  });
  it("shows the book's own address, and ignores anything that isn't a slug", () => {
    showBookUrl("sotto-lo-stesso-cielo");
    expect(window.location.pathname).toBe("/book/sotto-lo-stesso-cielo");
    showBookUrl("../evil");
    expect(window.location.pathname).toBe("/book/sotto-lo-stesso-cielo");
  });
});
