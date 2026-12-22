import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { HomeLibrary, type LibraryBook } from "@/components/HomeLibrary";
import { glyphSource } from "@/lib/dna-glyph";

const IDS = [
  "interiority", "plot_density", "time_linearity", "scale", "realism", "tonal_register",
  "prose_density", "moral_ambiguity", "character_vs_plot", "political_charge",
  "formal_experimentation", "ending_openness",
];
const axes = (scores: number[]) => scores.map((score, i) => ({ id: IDS[i], score }));
const mk = (title: string, scores: number[], rating: number | null = 9): LibraryBook => ({
  cacheKey: title.toLowerCase(),
  slug: title.toLowerCase().replace(/\s+/g, "-"),
  title,
  author: "Someone",
  rating,
  fiction: true,
  glyph: glyphSource(title, "fiction", axes(scores)),
});

const BOOKS = [
  mk("Stoner", [92, 20, 50, 25, 100, 15, 65, 75, 95, 35, 10, 15]),
  mk("Beloved", [80, 45, 25, 40, 40, 15, 85, 85, 85, 90, 75, 65], 10),
  mk("Blindness", [15, 70, 95, 75, 40, 5, 85, 70, 40, 90, 70, 50], null),
];

function view(over: Partial<React.ComponentProps<typeof HomeLibrary>> = {}) {
  const onOpen = vi.fn();
  render(
    <MemoryRouter>
      <HomeLibrary
        name="Stefano"
        search={<form aria-label="search" />}
        continueBook={{ title: "The Remains of the Day", author: "Kazuo Ishiguro", startedAt: null, slug: "the-remains-of-the-day", glyph: glyphSource("The Remains of the Day", "fiction", axes([85, 30, 40, 30, 95, 40, 70, 60, 80, 40, 30, 60])) }}
        shelf={{ total: 5, reading: 1, finished: 3 }}
        finishedThisYear={3}
        notesCount={2}
        recommendation={null}
        books={BOOKS}
        onOpen={onOpen}
        {...over}
      />
    </MemoryRouter>,
  );
  return onOpen;
}

describe("<HomeLibrary>", () => {
  it("greets the reader by name and shows the book in hand", () => {
    view();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/^(Still up|Good (morning|afternoon|evening)), Stefano\.$/);
    // the title appears on the plate and on the card
    expect(screen.getAllByText("The Remains of the Day").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("button", { name: "Open the book" })).toBeTruthy();
  });

  it("shows the last note on the book in hand, and a way to write the next one", () => {
    const onWrite = vi.fn();
    const book = { title: "Pride and Prejudice", author: "Jane Austen", startedAt: null, slug: "pride-and-prejudice", glyph: null, place: 40, lastNote: { text: "Why so quickly?", about: "George Wickham" } };
    const onOpen = view({ continueBook: book, onWrite });
    expect(screen.getByText("You are at 40%")).toBeTruthy();
    expect(screen.getByText("Your last note, about George Wickham")).toBeTruthy();
    expect(screen.getByText("Why so quickly?")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Write a note" }));
    expect(onWrite).toHaveBeenCalledWith(book);
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Open the book" }));
    expect(onOpen).toHaveBeenCalledWith(book);
  });

  it("doesn't guess a place, or offer a note on a book without a page", () => {
    view({ onWrite: vi.fn(), continueBook: { title: "Emma", author: "Jane Austen", startedAt: null, slug: null, glyph: null } });
    expect(screen.queryByText(/You are at/)).toBeNull();
    expect(screen.queryByRole("button", { name: "Write a note" })).toBeNull();
  });

  it("draws the reading shape once there are three fiction books, naming the nearest", () => {
    view();
    expect(screen.getByRole("img", { name: /Your reading shape, the average of 3 finished books/ })).toBeTruthy();
    expect(screen.getByText(/The book closest to your average is/)).toBeTruthy();
  });

  it("says so honestly with fewer than three books instead of faking a shape", () => {
    view({ books: BOOKS.slice(0, 2) });
    expect(screen.getByText("Your shape appears after three books.")).toBeTruthy();
    expect(screen.getByRole("img", { name: /appears here once you have finished/ })).toBeTruthy();
  });

  it("puts finished books on the 3D shelf and opens the centred one by slug", () => {
    const onOpen = view();
    // newest finished first: Stoner is in the middle of the shelf
    expect(screen.getByText("Finished · rated 9/10")).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "Stoner" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Open book page" }));
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ title: "Stoner", slug: "stoner" }));
  });

  it("moves along the shelf with the arrow buttons", async () => {
    view();
    fireEvent.click(screen.getByRole("button", { name: "Next book" }));
    expect(await screen.findByRole("heading", { level: 3, name: "Beloved" }, { timeout: 2000 })).toBeTruthy();
  });

  it("offers recently finished, author and shape arrangements", () => {
    view();
    const group = screen.getByRole("group", { name: "Arrange by" });
    expect(group.textContent).toContain("Recently finished");
    expect(group.textContent).toContain("Author");
    expect(group.textContent).toContain("Shape");
  });

  it("handles a brand-new reader: nothing in progress, nothing finished", () => {
    view({ continueBook: null, books: [], shelf: { total: 0, reading: 0, finished: 0 }, finishedThisYear: 0, notesCount: 0 });
    expect(screen.getByText("Nothing in progress yet.")).toBeTruthy();
    expect(screen.getByText(/lands here, drawn as its own shape/)).toBeTruthy();
  });

  it("works without a name", () => {
    view({ name: null });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/\.$/);
    expect(screen.getByRole("heading", { level: 1 }).textContent).not.toContain(",");
  });

  it("leaves takeaways out while that feature is closed", () => {
    view({ notesCount: null });
    expect(screen.queryByText("takeaways to finish")).toBeNull();
    expect(screen.getByText("reading now")).toBeTruthy();
  });
});
