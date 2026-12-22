import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));
vi.mock("sonner", () => ({ toast: m.toast }));
vi.mock("@/lib/track", () => ({ track: vi.fn() }));
vi.mock("@/integrations/supabase/client", async () => (await import("./fake-db")).client);

import { ReadingPanel } from "@/components/ReadingPanel";
import { SHAPE_BOOKS } from "@/lib/shape-books";
import { readShapeDraft, saveShapeDraft } from "@/lib/shape-store";
import { db } from "./fake-db";

type Props = React.ComponentProps<typeof ReadingPanel>;
const read = (...titles: string[]) => titles.map((t) => ({ title: t, rating: null, scores: SHAPE_BOOKS.find((b) => b.title === t)!.scores }));
const DARK = ["Nineteen Eighty-Four", "Never Let Me Go", "The Bell Jar"];
const LIGHT = { tonal_register: 84, scale: 24 };

function panel(over: Partial<Props> = {}) {
  const books = over.books ?? [];
  return render(<MemoryRouter><ReadingPanel userId="u1" answers={LIGHT} books={books} haveTitles={books.map((b) => b.title)} {...over} /></MemoryRouter>);
}
const suggested = () => screen.queryAllByRole("link").map((a) => a.textContent ?? "");
const has = (t: string | RegExp) => screen.queryByText(t) !== null;
const tap = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => { vi.clearAllMocks(); db.reset(); localStorage.clear(); });

describe("the reading shape, once a reader has said what they like", () => {
  it("no book finished: the dotted line alone, and books to start with", () => {
    panel();
    expect(has("You like light, small books.")).toBe(true);
    expect(has(/Finish three novels and what you read fills it in/)).toBe(true);
    expect(suggested()).toHaveLength(3);
    // nothing to choose between yet
    expect(screen.queryByRole("group", { name: "Suggest books by" })).toBeNull();
    expect(has("What you finished")).toBe(false);
  });

  it("one or two books: starts to fill, and doesn't draw conclusions", () => {
    panel({ books: read("Nineteen Eighty-Four") });
    expect(has("One book in. Three make a shape.")).toBe(true);
    expect(has("What you told us")).toBe(true);
    expect(has("What you finished")).toBe(true);
    expect(has(/You keep finishing/)).toBe(false);
  });

  it("three books: says where the two differ", () => {
    panel({ books: read(...DARK) });
    expect(has("You said you like light books. You keep finishing dark ones.")).toBe(true);
    expect(has(/^Long on/)).toBe(true);
  });

  it("suggests by what they read, or by what they said, and never a book they have", () => {
    panel({ books: read(...DARK) });
    const byRead = suggested();
    expect(screen.getByRole("button", { name: "By what I read" }).getAttribute("aria-pressed")).toBe("true");
    tap("By what I said");
    expect(suggested()).toHaveLength(3);
    expect(suggested()).not.toEqual(byRead);
    for (const t of DARK) expect([...byRead, ...suggested()].join()).not.toContain(t);
  });

  it("counts a wanted book as one they have", () => {
    const { unmount } = panel();
    const first = SHAPE_BOOKS.find((b) => suggested()[0].startsWith(b.title))!.title;
    unmount();
    panel({ haveTitles: [first] });
    expect(suggested().some((t) => t.startsWith(first))).toBe(false);
  });
});

describe("a reader who never drew a shape", () => {
  it("keeps the panel they had, with a way to draw one", () => {
    panel({ answers: null });
    expect(has("Your shape appears after three books.")).toBe(true);
    expect(suggested()).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Draw it now" })).toBeTruthy();
  });

  it("with three books gets suggestions from those", () => {
    panel({ answers: null, books: read(...DARK) });
    expect(suggested()).toHaveLength(3);
    expect(has("What you told us")).toBe(false);
    expect(screen.getByRole("button", { name: "Draw what you like" })).toBeTruthy();
  });

  it("isn't offered to draw when we couldn't read the account", () => {
    panel({ answers: undefined, books: read(...DARK) });
    expect(screen.queryByRole("button", { name: /Draw/ })).toBeNull();
    expect(suggested()).toHaveLength(3);
  });

  it("picks up what they drew in this browser before", () => {
    saveShapeDraft({ answers: { tonal_register: 5 }, loved: [], done: true });
    panel({ answers: null });
    tap("Draw it now");
    expect(screen.getByRole("heading", { name: "You like dark books." })).toBeTruthy();
  });
});

describe("changing it", () => {
  it("saves to the account and goes back to the shape", async () => {
    panel({ books: read(...DARK) });
    tap("Change what you said");
    const slider = screen.getByRole("slider") as HTMLInputElement;
    expect(slider.value).toBe("84");
    fireEvent.change(slider, { target: { value: "10" } });
    for (let i = 0; i < 5; i++) fireEvent.click(screen.getByRole("button", { name: /^(Next|No preference|See my shape)$/ }));
    // they have a library: no need to ask for books
    expect(screen.queryByRole("button", { name: /three books/ })).toBeNull();
    await act(async () => { tap("Save my shape"); await new Promise((ok) => setTimeout(ok, 0)); });
    expect(db.tables.reader_shapes).toEqual([expect.objectContaining({ user_id: "u1", answers: { tonal_register: 10, scale: 24 } })]);
    expect(m.toast.success).toHaveBeenCalledWith("Your shape is saved.");
    expect(screen.queryByRole("slider")).toBeNull();
    // drawing while signed in leaves nothing in this browser
    expect(readShapeDraft()).toBeNull();
  });

  it("can be left without saving", () => {
    panel();
    tap("Change what you said");
    tap("Cancel");
    expect(screen.queryByRole("slider")).toBeNull();
    expect(db.writes).toEqual([]);
  });
});
