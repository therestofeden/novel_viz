import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }),
  membership: { loading: false, paywall: false, isMember: false, openMembership: vi.fn() },
}));
vi.mock("sonner", () => ({ toast: m.toast }));
vi.mock("@/lib/track", () => ({ track: vi.fn() }));
vi.mock("@/hooks/useAuth", () => { const v = { user: { id: "u1" }, loading: false }; return { useAuth: () => v }; });
vi.mock("@/hooks/useMembership", () => ({ useMembership: () => m.membership }));
vi.mock("@/integrations/supabase/client", async () => (await import("./fake-db")).client);

import { ShelfChip } from "@/components/ShelfChip";
import { BookWords } from "@/components/notes/BookWords";
import { resetReaderNotes } from "@/lib/reader-notes";
import { loadNoteSummaries } from "@/lib/note-summaries";
import type { NovelAnalysis } from "@/lib/novel-types";
import { db } from "./fake-db";

const KEY = "v3|pride and prejudice|jane austen|";
const BOOK = { bookType: "fiction", title: "Pride and Prejudice", author: "Jane Austen", characters: [], events: [], relationships: [] } as unknown as NovelAnalysis;
const shelf = () => db.tables.shelf_books[0];
const chip = async () => {
  render(<MemoryRouter><ShelfChip analysis={BOOK} cacheKey={KEY} /></MemoryRouter>);
  await act(async () => {});
};
const markRead = async () => {
  fireEvent.click(screen.getByRole("radio", { name: "Read" }));
  return screen.findByRole("dialog");
};

describe("finishing a book", () => {
  beforeEach(() => {
    vi.clearAllMocks(); resetReaderNotes(); db.reset();
    Object.assign(m.membership, { paywall: false });
    db.tables.shelves = [{ id: "shelf", user_id: "u1", is_default: true }];
    db.tables.shelf_books = [{ id: "b1", user_id: "u1", shelf_id: "shelf", cache_key: KEY, title: "Pride and Prejudice", author: "Jane Austen", status: "reading", rating: null, started_at: "2026-12-01", finished_at: null, note: null }];
    db.tables.reader_notes = [
      { id: "n1", user_id: "u1", cache_key: KEY, kind: "note", note: "Money first.", place: 12, about: null, created_at: "2026-12-01" },
      { id: "n2", user_id: "u1", cache_key: KEY, kind: "note", note: "Why so quickly?", place: 36, about: "George Wickham", created_at: "2026-12-02" },
      { id: "n3", user_id: "u1", cache_key: KEY, kind: "note", note: "The letter.", place: 61, about: "Fitzwilliam Darcy", created_at: "2026-12-03" },
    ];
  });

  it("asks for a rating and one line, and shows what they wrote", async () => {
    await chip();
    const d = await markRead();
    expect(d).toHaveAccessibleName("You finished Pride and Prejudice");
    expect(within(d).queryByText("Money first.")).toBeNull();
    fireEvent.click(within(d).getByRole("button", { name: "See all 3" }));
    expect(d.textContent).toMatch(/12%.*Money first\..*36%.*George Wickham.*Why so quickly\?.*61%/);
    fireEvent.click(within(d).getByRole("button", { name: "9" }));
    await waitFor(() => expect(shelf()).toMatchObject({ status: "finished", rating: 9 }));
    fireEvent.change(within(d).getByLabelText("One line to remember it by"), { target: { value: "First impressions, corrected." } });
    fireEvent.click(within(d).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(db.tables.reader_notes.find((r) => r.kind === "line")).toMatchObject({ note: "First impressions, corrected.", cache_key: KEY });
    expect(m.toast.success).toHaveBeenCalledWith("Saved to your library");
  });

  it("can be closed without writing anything", async () => {
    await chip();
    const d = await markRead();
    fireEvent.click(within(d).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(shelf()).toMatchObject({ status: "finished", rating: null });
    expect(db.tables.reader_notes.some((r) => r.kind === "line")).toBe(false);
  });

  it("says 'read', not 'finished', for a book added as already read", async () => {
    db.tables.shelf_books = [];
    await chip();
    expect(await markRead()).toHaveAccessibleName("You've read Pride and Prejudice");
  });

  it("doesn't open when the status couldn't be saved, or for other statuses", async () => {
    await chip();
    fireEvent.click(screen.getByRole("radio", { name: "Want to read" }));
    await act(async () => {});
    expect(screen.queryByRole("dialog")).toBeNull();
    db.refuse = { message: "offline" };
    fireEvent.click(screen.getByRole("radio", { name: "Read" }));
    await waitFor(() => expect(m.toast.error).toHaveBeenCalled());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps the line on screen when it can't be saved", async () => {
    await chip();
    const d = await markRead();
    fireEvent.change(within(d).getByLabelText("One line to remember it by"), { target: { value: "Keep me." } });
    db.refuse = { message: "offline" };
    fireEvent.click(within(d).getByRole("button", { name: "Save" }));
    await waitFor(() => expect(m.toast.error).toHaveBeenCalled());
    expect(within(d).getByLabelText("One line to remember it by")).toHaveValue("Keep me.");
  });
});

describe("what the library shows under a book", () => {
  const base = { notes: 6, lastNote: "He never says he was sad.", lastAbout: "Stevens", lastPlace: 80, furthest: 80, line: "He describes his whole life." };

  it("the line once the book is finished, the latest note until then", () => {
    const { rerender } = render(<BookWords summary={base} finished />);
    expect(screen.getByText("He describes his whole life.")).toBeInTheDocument();
    expect(screen.queryByText("He never says he was sad.")).toBeNull();
    expect(screen.getByText("6 notes")).toBeInTheDocument();
    rerender(<BookWords summary={base} finished={false} />);
    expect(screen.getByText("He never says he was sad.")).toBeInTheDocument();
    expect(screen.queryByText("He describes his whole life.")).toBeNull();
    rerender(<BookWords summary={{ ...base, line: null }} finished />);
    expect(screen.getByText("He never says he was sad.")).toBeInTheDocument();
  });

  it("doesn't say 'no notes' under the line itself", () => {
    render(<BookWords summary={{ ...base, notes: 0, lastNote: null, lastAbout: null }} finished />);
    expect(screen.queryByText("No notes yet")).toBeNull();
  });

  it("says there are none, and offers a line for a finished book", () => {
    const add = vi.fn();
    render(<BookWords summary={undefined} finished onAddLine={add} />);
    expect(screen.getByText("No notes yet")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add one line to remember it by" }));
    expect(add).toHaveBeenCalled();
  });

  it("reads every book's summary at once, and says null when it can't", async () => {
    db.reset();
    db.rpcs.my_note_summaries = [{ cache_key: KEY, notes: 2, last_note: "a", last_about: null, last_place: 36, last_at: "2026-12-02", furthest: 61, line: null }];
    expect((await loadNoteSummaries())?.get(KEY)).toEqual({ notes: 2, lastNote: "a", lastAbout: null, lastPlace: 36, furthest: 61, line: null });
    db.refuse = { message: "offline" };
    expect(await loadNoteSummaries()).toBeNull();
  });
});
